const Joi = require('joi');

const id = Joi.number().integer();
const email = Joi.string().email();
const password = Joi.string().min(8);
const roleId = Joi.number().integer();
const status = Joi.boolean();

const getUserSchema = Joi.object({
  id: id.required(),
});

const updateUserSchema = Joi.object({
  email: email,
  password: password,
  roleId: roleId
});

// Esquema específico para el endpoint de desactivación
const updateStatusSchema = Joi.object({
  status: status.required()
});

module.exports = { getUserSchema, updateUserSchema, updateStatusSchema };
