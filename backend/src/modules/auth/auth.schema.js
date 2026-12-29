const Joi = require('joi');

// Expresión regular para: min 8, max 20, mayúscula, minúscula, número, carácter especial
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;
const email = Joi.string().email().messages({
  'string.email': 'El correo electrónico no es válido.'
});
const password = Joi.string().regex(passwordRegex).messages({
  'string.pattern.base': 'La contraseña debe tener entre 8 y 20 caracteres, una mayúscula, una minúscula, un número y un carácter especial.'
});
const role = Joi.string().valid('emprendedor', 'productor', 'empresa').insensitive().required().messages({
  'any.only': 'El rol debe ser emprendedor, productor o empresa.',
  'string.empty': 'El rol es obligatorio.'
});
const passwordConfirmation = Joi.any().valid(Joi.ref('password')).required().messages({
  'any.only': 'Las contraseñas deben coincidir.',
  'any.required': 'Verifica tu contraseña.'
});

const commonFields = {
  role,
  email: email.required().messages({ 'any.required': 'El correo electrónico es obligatorio.' }),
  password: password.required().messages({ 'any.required': 'La contraseña es obligatoria.' }),
  passwordConfirmation,
  phone: Joi.string().min(7).max(20).allow('', null),
  sector: Joi.string().max(255).allow('', null)
};

const registerSchema = Joi.object({
  ...commonFields,
  name: Joi.string().min(3).max(255),
  username: Joi.string().min(3).max(255),
  businessIdea: Joi.string().min(10).max(500).allow('', null),
  offerings: Joi.string().min(10).max(500).allow('', null),
  organizationName: Joi.string().min(3).max(150),
  nit: Joi.string().min(3).max(50),
  description: Joi.string().min(10).max(1000).allow('', null),
  contact: Joi.string().min(3).max(255).allow('', null),
  roleId: Joi.number().integer().allow(null)
})
  .when(Joi.object({ role: Joi.valid('emprendedor') }).unknown(), {
    then: Joi.object({
      name: Joi.required().messages({ 'any.required': 'El nombre completo es obligatorio para emprendedor.' }),
      username: Joi.required().messages({ 'any.required': 'El nombre de usuario es obligatorio para emprendedor.' }),
      phone: Joi.required().messages({ 'any.required': 'El número de celular es obligatorio para emprendedor.' }),
      businessIdea: Joi.required().messages({ 'any.required': 'Describe tu idea de negocio es obligatorio para emprendedor.' })
    })
  })
  .when(Joi.object({ role: Joi.valid('productor') }).unknown(), {
    then: Joi.object({
      name: Joi.required().messages({ 'any.required': 'El nombre completo es obligatorio para productor.' }),
      username: Joi.required().messages({ 'any.required': 'El nombre de usuario es obligatorio para productor.' }),
      phone: Joi.required().messages({ 'any.required': 'El número de celular es obligatorio para productor.' }),
      offerings: Joi.required().messages({ 'any.required': 'Que ofreces es obligatorio para productor.' })
    })
  })
  .when(Joi.object({ role: Joi.valid('empresa') }).unknown(), {
    then: Joi.object({
      organizationName: Joi.required().messages({ 'any.required': 'El nombre de la empresa o negocio es obligatorio para empresa.' }),
      nit: Joi.required().messages({ 'any.required': 'El NIT es obligatorio para empresa.' }),
      contact: Joi.required().messages({ 'any.required': 'El contacto es obligatorio para empresa.' }),
      description: Joi.required().messages({ 'any.required': 'La descripción de la empresa es obligatoria para empresa.' })
    })
  });

const loginSchema = Joi.object({
  email: email.required(),
  password: Joi.string().required(),
  role: Joi.string().valid('emprendedor', 'productor', 'empresa', 'admin').insensitive().messages({
    'any.only': 'El rol debe ser emprendedor, productor, empresa o admin.'
  })
});
// Schema para solicitar la recuperación
const recoverySchema = Joi.object({
  email: email.required(),
});
const resetPasswordSchema = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'El token de recuperación es obligatorio.',
    'string.empty': 'El token de recuperación es obligatorio.'
  }),
  password: password.required().messages({
    'any.required': 'La nueva contraseña es obligatoria.'
  }),
  passwordConfirmation: Joi.any().valid(Joi.ref('password')).messages({
    'any.only': 'Las contraseñas deben coincidir.'
  })
});
const verifyEmailSchema = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'El token de verificación es obligatorio.',
    'string.empty': 'El token de verificación es obligatorio.'
  })
});
const resendVerificationSchema = Joi.object({
  email: email.required().messages({
    'any.required': 'El correo electrónico es obligatorio.'
  })
});

module.exports = {
  registerSchema,
  loginSchema,
  recoverySchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema
};

