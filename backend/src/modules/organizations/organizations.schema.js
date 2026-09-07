const Joi = require('joi');

const id = Joi.number().integer();
const organizationName = Joi.string().min(3).max(150);
const nit = Joi.string().alphanum().min(8).max(15);
const sector = Joi.string().min(3).max(50);
const description = Joi.string();
const contactEmail = Joi.string().email();
const contact = Joi.string().min(3).max(255);
const userId = Joi.number().integer();

const createOrganizationSchema = Joi.object({
  organizationName: organizationName.required(),
  nit: nit,
  sector: sector,
  description: description,
  contactEmail: contactEmail.required(),
  contact: contact.required(),
  userId: userId.required()
});

const updateOrganizationSchema = Joi.object({
  organizationName: organizationName,
  nit: nit,
  sector: sector,
  description: description,
  contactEmail: contactEmail,
  contact: contact
});

const getOrganizationSchema = Joi.object({
  id: id.required(),
});

// Esquema para validar los query params en la búsqueda
const queryOrganizationSchema = Joi.object({
  sector: sector
});

module.exports = {
  createOrganizationSchema,
  updateOrganizationSchema,
  getOrganizationSchema,
  queryOrganizationSchema
};
