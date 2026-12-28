const boom = require('@hapi/boom');
const sequelize = require('../../libs/sequelize');
const { models } = sequelize;
const { Op } = require('sequelize');
const crypto = require('crypto');

const { hashPassword, verifyPassword } = require('../../utils/bcrypt');
const { signToken } = require('../../utils/jwt');
const { sendPasswordRecoveryEmail } = require('../../utils/mailer');

const RECOVERY_EXPIRATION_MINUTES = 15;
const RECOVERY_GENERIC_MESSAGE =
  'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.';

const hashRecoveryToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const normalizeRole = (value) => {
  if (!value) return '';
  return String(value).trim().toLowerCase();
};

const registerUser = async (data) => {
  const {
    email,
    password,
    role,
    name,
    username,
    phone,
    description,
    address,
    businessIdea,
    offerings,
    organizationName,
    nit,
    contact,
    sector
  } = data;

  // Validar si el rol existe en el sistema con búsqueda insensible a mayúsculas.
  const foundRole = await models.Role.findOne({
    where: {
      role: {
        [Op.iLike]: role
      }
    }
  });
  if (!foundRole) {
    throw boom.notFound('Role not found');
  }
  // Buscar email
  const existingUser = await models.User.findOne({ where: { email } });
  if (existingUser) {
    throw boom.conflict('Email already exists');
  }

  // Encriptar contraseña (usando el utils)
  const hashedPassword = await hashPassword(password);

  const t = await sequelize.transaction();
  try {
  // Crear usuario
  const newUser = await models.User.create({
    email,
    password: hashedPassword,
    roles: foundRole.role,
    status: true // Por defecto, el usuario se crea activo
  }, { transaction: t });

  // Crear perfil automáticamente según el rol
  let profileData = {
    name,
    username: username || null,
    phone,
    address,
    userId: newUser.id
  };

  if (foundRole.role.toLowerCase() === 'emprendedor') {
    profileData.description = businessIdea;
  } else if (foundRole.role.toLowerCase() === 'productor') {
    profileData.description = offerings;
  } else if (foundRole.role.toLowerCase() === 'empresa') {
    profileData.name = organizationName;
    profileData.description = description;
    profileData.username = null;
  }

  const newProfile = await models.Profile.create(profileData, { transaction: t });

  if (foundRole.role.toLowerCase() === 'empresa') {
    await models.Organization.create({
      userId: newUser.id,
      organizationName: organizationName,
      nit,
      sector: sector || null,
      description,
      contactEmail: email,
      contact: contact || null
    }, { transaction: t });
  }

  const payload = {
    sub: newUser.id,
    role: foundRole.role,
    email: newUser.email
  };
  const token = signToken(payload);
  // SI TODO SALIÓ BIEN, GUARDAMOS DEFINITIVAMENTE EN LA DB
  await t.commit();

    return {
      message: "Usuario creado exitosamente",
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: foundRole.role
      }
    };

  } catch (error) {
    // SI ALGO FALLA EN CUALQUIERA DE LOS PASOS, SE DESHACE TODO AUTOMÁTICAMENTE
    await t.rollback();
    throw error; // Re-lanzamos el error para que lo capture el middleware global
  }
};
const loginUser = async ({ email, password, role }) => {
  const user = await models.User.findOne({
    where: { email },
    include: ['role']
  });

  if (!user) {
    throw boom.unauthorized('Correo o contraseña incorrectos');
  }

  const selectedRole = normalizeRole(role);
  const userRole = normalizeRole(user.role?.role);

  if (selectedRole && selectedRole !== userRole) {
    throw boom.unauthorized('El rol seleccionado no coincide con esta cuenta.');
  }

  const isMatch = await verifyPassword(password, user.password);
  if (!isMatch) {
    throw boom.unauthorized('Correo o contraseña incorrectos');
  }

  // Actualizar last_login
  await user.update({ last_login: new Date() });

  // Generar JWT
  const payload = {
    sub: user.id,
    role: user.role.role,
    email: user.email
  };
  const token = signToken(payload);
  return {
    token: token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role.role
    }
  };
};
const getUserProfile = async (userId) => {
  // Buscamos al usuario por su ID
  const user = await models.User.findByPk(userId, {
    attributes: ['id', 'email'], // MUY IMPORTANTE: No pedimos el campo password
    include: [
      { model: models.Role, as: 'role' },
      { model: models.Profile, as: 'profile' } // Traemos el perfil que creamos vacío en el registro
    ]
  });

  if (!user) {
    throw boom.notFound('User not found');
  }

  // Response: Retornamos la estructura JSON exacta que pide tu diagrama
  return {
    id: user.id,
    email: user.email,
    role: user.role.role, // Extraemos solo el nombre del rol
    profile: user.profile   // Todo el objeto del perfil
  };
};
const sendRecovery = async (email) => {
  // Buscar usuario
  const user = await models.User.findOne({ where: { email } });
  // Retornamos siempre el mismo mensaje para evitar enumeración de correos
  if (!user) {
    return {
      message: RECOVERY_GENERIC_MESSAGE
    };
  }
  // Generar token temporal y guardar únicamente su hash SHA-256 en BD
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashRecoveryToken(rawToken);
  // Calcular la fecha de expiración (15 minutos desde el momento actual)
  const expirationDate = new Date();
  expirationDate.setMinutes(expirationDate.getMinutes() + RECOVERY_EXPIRATION_MINUTES);
  // Guardar en base de datos
  await user.update({
    recovery_token: hashedToken,
    recovery_token_used: false, // Siempre en false cuando se crea uno nuevo
    recovery_token_expires_at: expirationDate
  });
  const profile = await models.Profile.findOne({
    where: { userId: user.id },
    attributes: ['name']
  });
  // Enviar email real con Nodemailer
  try {
    await sendPasswordRecoveryEmail({
      to: user.email,
      token: rawToken,
      name: profile?.name,
      expiresInMinutes: RECOVERY_EXPIRATION_MINUTES
    });
  } catch (error) {
    // Limpiar el token si el envío falla para no dejar tokens inutilizables
    await user.update({
      recovery_token: null,
      recovery_token_used: false,
      recovery_token_expires_at: null
    });
    console.error('Error enviando correo de recuperación:', error.message);
    throw boom.badGateway('No se pudo enviar el correo de recuperación. Intenta nuevamente más tarde.');
  }
  // Response
  return {
    message: RECOVERY_GENERIC_MESSAGE
  };
};
const resetPassword = async (token, newPassword) => {
  const hashedToken = hashRecoveryToken(token);
  // Buscar token hasheado en la base de datos
  const user = await models.User.findOne({ where: { recovery_token: hashedToken } });

  // Si no hay usuario con ese token, lanzamos error
  if (!user) {
    throw boom.unauthorized('Invalid or expired token');
  }

  // Verificar: used = false y expires_at > now()
  const now = new Date();
  if (
    user.recovery_token_used === true ||
    !user.recovery_token_expires_at ||
    user.recovery_token_expires_at < now
  ) {
    throw boom.unauthorized('Invalid or expired token');
  }

  // Hash nueva contraseña (usando nuestra función de utils)
  const hashedPassword = await hashPassword(newPassword);

  // Actualizar usuario y marcar token usado
  await user.update({
    password: hashedPassword,
    recovery_token_used: true,
    recovery_token: null,
    recovery_token_expires_at: null
  });

  // Response
  return {
    message: "Password updated"
  };
};

module.exports = { registerUser, loginUser, getUserProfile, sendRecovery, resetPassword };
