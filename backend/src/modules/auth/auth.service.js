const boom = require('@hapi/boom');
const sequelize = require('../../libs/sequelize');
const { models } = sequelize;
const { Op } = require('sequelize');
const crypto = require('crypto');
const zlib = require('zlib');

const { config } = require('../../config/database');
const { hashPassword, verifyPassword } = require('../../utils/bcrypt');
const { signToken } = require('../../utils/jwt');
const { sendPasswordRecoveryEmail, sendEmailVerificationEmail } = require('../../utils/mailer');

const RECOVERY_EXPIRATION_MINUTES = 15;
const VERIFICATION_EXPIRATION_HOURS = 24;
const PENDING_REGISTRATION_VERSION = 1;
const PENDING_REGISTRATION_AAD = Buffer.from('insuplus:pending-registration:v1');
const MAX_PENDING_PAYLOAD_BYTES = 16 * 1024;
const LEGACY_TOKEN_REGEX = /^[a-f0-9]{64}$/i;
const RECOVERY_GENERIC_MESSAGE =
  'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.';
const RESEND_VERIFICATION_GENERIC_MESSAGE =
  'Si el correo está registrado y pendiente de verificación, recibirás un nuevo enlace.';

const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const getVerificationCipherKey = () => {
  if (!config.jwtSecret) {
    throw new Error('Falta la variable de entorno JWT_SECRET para firmar tokens de verificación.');
  }
  return crypto
    .createHmac('sha256', config.jwtSecret)
    .update('insuplus:pending-registration:v1')
    .digest();
};

const encryptPendingRegistration = (registrationData) => {
  const key = getVerificationCipherKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(PENDING_REGISTRATION_AAD);

  const payload = {
    v: PENDING_REGISTRATION_VERSION,
    purpose: 'email-verification',
    exp: Date.now() + VERIFICATION_EXPIRATION_HOURS * 60 * 60 * 1000,
    data: registrationData
  };

  const compressed = zlib.deflateRawSync(Buffer.from(JSON.stringify(payload), 'utf8'));
  const encrypted = Buffer.concat([cipher.update(compressed), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, encrypted]).toString('base64url');
};

const decryptPendingRegistration = (token) => {
  let parsed;
  try {
    const raw = Buffer.from(token, 'base64url');
    if (raw.length <= 28) {
      throw new Error('Token demasiado corto');
    }

    const iv = raw.subarray(0, 12);
    const authTag = raw.subarray(12, 28);
    const ciphertext = raw.subarray(28);

    const key = getVerificationCipherKey();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(PENDING_REGISTRATION_AAD);
    decipher.setAuthTag(authTag);

    const compressed = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    const inflated = zlib.inflateRawSync(compressed, { maxOutputLength: MAX_PENDING_PAYLOAD_BYTES });
    parsed = JSON.parse(inflated.toString('utf8'));
  } catch {
    throw boom.unauthorized(
      'El enlace de verificación es inválido o ha expirado. Como tu cuenta aún no ha sido creada, vuelve a registrarte.'
    );
  }

  if (
    parsed?.v !== PENDING_REGISTRATION_VERSION ||
    parsed?.purpose !== 'email-verification' ||
    !parsed?.data?.email ||
    !parsed?.data?.passwordHash ||
    !parsed?.data?.role ||
    typeof parsed?.exp !== 'number'
  ) {
    throw boom.unauthorized(
      'El enlace de verificación es inválido o ha expirado. Como tu cuenta aún no ha sido creada, vuelve a registrarte.'
    );
  }

  if (Date.now() > parsed.exp) {
    throw boom.unauthorized(
      'El enlace de verificación ha expirado. Como tu cuenta aún no ha sido creada, vuelve a registrarte para recibir un nuevo enlace.'
    );
  }

  return parsed.data;
};

const generateVerificationTokenData = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(rawToken);
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + VERIFICATION_EXPIRATION_HOURS);
  return { rawToken, hashedToken, expiresAt };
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
  // Validar correo disponible antes de enviar el enlace
  const existingUser = await models.User.findOne({ where: { email } });
  if (existingUser) {
    throw boom.conflict('Email already exists');
  }

  const isCompany = foundRole.role.toLowerCase() === 'empresa';
  if (isCompany && nit) {
    const existingOrg = await models.Organization.findOne({ where: { nit } });
    if (existingOrg) {
      throw boom.conflict('El NIT ya está registrado.');
    }
  }

  // Encriptar contraseña antes de incluirla en el token temporal (nunca en texto plano)
  const hashedPassword = await hashPassword(password);

  // Preparar datos del perfil según el rol (NO se persiste nada en BD hasta verificar el correo)
  let profileData = {
    name,
    username: username || null,
    phone: phone || null,
    description: null,
    address: address || null
  };

  if (foundRole.role.toLowerCase() === 'emprendedor') {
    profileData.description = businessIdea || null;
  } else if (foundRole.role.toLowerCase() === 'productor') {
    profileData.description = offerings || null;
  } else if (isCompany) {
    profileData.name = organizationName;
    profileData.description = description || null;
    profileData.username = null;
  }

  const verificationToken = encryptPendingRegistration({
    email,
    passwordHash: hashedPassword,
    role: foundRole.role,
    name: profileData.name,
    username: profileData.username,
    phone: profileData.phone,
    description: profileData.description,
    address: profileData.address,
    organizationName: isCompany ? organizationName : null,
    nit: isCompany ? nit || null : null,
    contact: isCompany ? contact || null : null,
    sector: isCompany ? sector || null : null
  });

  try {
    await sendEmailVerificationEmail({
      to: email,
      token: verificationToken,
      name: profileData.name,
      expiresInHours: VERIFICATION_EXPIRATION_HOURS
    });
  } catch (mailError) {
    console.error('Error enviando correo de verificación:', mailError.message);
    throw boom.badGateway('No se pudo enviar el correo de verificación. Intenta nuevamente más tarde.');
  }

  return {
    message:
      'Te enviamos un correo de verificación. Tu cuenta solo se creará en InsuPlus cuando confirmes tu correo desde el enlace enviado.',
    requiresVerification: true,
    pendingVerification: true,
    email
  };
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

  if (!user.is_email_verified) {
    throw boom.forbidden(
      'Debes verificar tu correo electrónico antes de iniciar sesión. Revisa tu bandeja de entrada o solicita un nuevo enlace.'
    );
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
      role: user.role.role,
      isEmailVerified: user.is_email_verified
    }
  };
};
const verifyEmail = async (token) => {
  // Compatibilidad con tokens antiguos (hash SHA-256 en BD)
  if (LEGACY_TOKEN_REGEX.test(token)) {
    const hashedToken = hashToken(token);
    const user = await models.User.findOne({ where: { verification_token: hashedToken } });

    if (!user) {
      throw boom.unauthorized('El enlace de verificación es inválido o ha expirado.');
    }

    const now = new Date();
    if (!user.verification_token_expires_at || user.verification_token_expires_at <= now) {
      throw boom.unauthorized('El enlace de verificación es inválido o ha expirado.');
    }

    await user.update({
      is_email_verified: true,
      verification_token: null,
      verification_token_expires_at: null
    });

    return {
      message: '¡Registro verificado exitosamente en InsuPlus! Ya puedes iniciar sesión.',
      created: false,
      user: {
        id: user.id,
        email: user.email,
        isEmailVerified: true
      }
    };
  }

  // Flujo actual: descifrar registro pendiente y crear usuario en BD solo al verificar
  const pending = decryptPendingRegistration(token);

  const foundRole = await models.Role.findOne({
    where: {
      role: {
        [Op.iLike]: pending.role
      }
    }
  });
  if (!foundRole) {
    throw boom.notFound('El rol asociado a este registro no existe.');
  }

  const existingUser = await models.User.findOne({ where: { email: pending.email } });
  if (existingUser) {
    throw boom.conflict(
      'Esta cuenta ya se encuentra registrada en InsuPlus. Si ya verificaste tu correo, puedes iniciar sesión.'
    );
  }

  const isCompany = foundRole.role.toLowerCase() === 'empresa';
  if (isCompany && pending.nit) {
    const existingOrg = await models.Organization.findOne({ where: { nit: pending.nit } });
    if (existingOrg) {
      throw boom.conflict('El NIT de esta empresa ya está registrado en InsuPlus.');
    }
  }

  const t = await sequelize.transaction();
  try {
    const newUser = await models.User.create({
      email: pending.email,
      password: pending.passwordHash,
      roles: foundRole.role,
      status: true,
      is_email_verified: true,
      verification_token: null,
      verification_token_expires_at: null
    }, { transaction: t });

    await models.Profile.create({
      name: pending.name,
      username: pending.username || null,
      phone: pending.phone || null,
      description: pending.description || null,
      address: pending.address || null,
      userId: newUser.id
    }, { transaction: t });

    if (isCompany) {
      await models.Organization.create({
        userId: newUser.id,
        organizationName: pending.organizationName || pending.name,
        nit: pending.nit || null,
        sector: pending.sector || null,
        description: pending.description || null,
        contactEmail: pending.email,
        contact: pending.contact || null
      }, { transaction: t });
    }

    await t.commit();

    return {
      message: '¡Registro exitoso en InsuPlus! Tu correo ha sido verificado y tu cuenta ya está activa.',
      created: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: foundRole.role,
        name: pending.name,
        isEmailVerified: true
      }
    };
  } catch (error) {
    await t.rollback();
    if (error.name === 'SequelizeUniqueConstraintError') {
      throw boom.conflict(
        'Esta cuenta ya se encuentra registrada en InsuPlus. Si ya verificaste tu correo, puedes iniciar sesión.'
      );
    }
    throw error;
  }
};
const resendVerification = async (email) => {
  const user = await models.User.findOne({ where: { email } });

  // Retornamos siempre el mismo mensaje para evitar enumeración de correos
  if (!user || user.is_email_verified) {
    return {
      message: RESEND_VERIFICATION_GENERIC_MESSAGE
    };
  }

  const { rawToken, hashedToken, expiresAt } = generateVerificationTokenData();
  await user.update({
    verification_token: hashedToken,
    verification_token_expires_at: expiresAt
  });

  const profile = await models.Profile.findOne({
    where: { userId: user.id },
    attributes: ['name']
  });

  try {
    await sendEmailVerificationEmail({
      to: user.email,
      token: rawToken,
      name: profile?.name,
      expiresInHours: VERIFICATION_EXPIRATION_HOURS
    });
  } catch (error) {
    await user.update({
      verification_token: null,
      verification_token_expires_at: null
    });
    console.error('Error reenviando correo de verificación:', error.message);
    throw boom.badGateway('No se pudo reenviar el correo de verificación. Intenta nuevamente más tarde.');
  }

  return {
    message: RESEND_VERIFICATION_GENERIC_MESSAGE
  };
};
const getUserProfile = async (userId) => {
  // Buscamos al usuario por su ID
  const user = await models.User.findByPk(userId, {
    attributes: ['id', 'email', 'is_email_verified'], // MUY IMPORTANTE: No pedimos el campo password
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
    isEmailVerified: user.is_email_verified,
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
  const hashedToken = hashToken(rawToken);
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
  const hashedToken = hashToken(token);
  // Buscar token hasheado en la base de datos
  const user = await models.User.findOne({ where: { recovery_token: hashedToken } });

  // Si no hay usuario con ese token, lanzamos error
  if (!user) {
    throw boom.unauthorized('El enlace para restablecer la contraseña es inválido o ha expirado.');
  }

  // Verificar: used = false y expires_at > now()
  const now = new Date();
  if (
    user.recovery_token_used === true ||
    !user.recovery_token_expires_at ||
    user.recovery_token_expires_at <= now
  ) {
    throw boom.unauthorized('El enlace para restablecer la contraseña es inválido o ha expirado.');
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
    message: 'Contraseña actualizada exitosamente. Ya puedes iniciar sesión.'
  };
};

module.exports = {
  registerUser,
  loginUser,
  verifyEmail,
  resendVerification,
  getUserProfile,
  sendRecovery,
  resetPassword
};
