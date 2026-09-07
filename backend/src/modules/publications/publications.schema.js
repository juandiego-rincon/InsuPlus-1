const Joi = require('joi');

const id = Joi.number().integer();
const title = Joi.string().min(5).max(100);
const description = Joi.string().min(10);
const type = Joi.string().valid('PRODUCTO', 'SERVICIO', 'NECESIDAD');
const municipality = Joi.string();
const price = Joi.number().positive();
const userId = Joi.number().integer();
const categoryId = Joi.number().integer();

// Parámetros de búsqueda
const q = Joi.string();
const categoryName = Joi.string();

const createPublicationSchema = Joi.object({
  title: title.required(),
  description: description.required(),
  type: type.required(),
  municipality: municipality.required(),
  price: price,
  userId: userId.required(),
  categoryId: categoryId.required()
});

const updatePublicationSchema = Joi.object({
  title: title,
  description: description,
  type: type,
  municipality: municipality,
  price: price,
  categoryId: categoryId
});

const getPublicationSchema = Joi.object({
  id: id.required(),
});

const getUserPublicationsSchema = Joi.object({
  userId: userId.required(),
});

// Esquema para la ruta /search
const searchPublicationsSchema = Joi.object({
  q: q,
  category: categoryName,
  type: type,
  municipality: municipality
});

module.exports = {
  createPublicationSchema,
  updatePublicationSchema,
  getPublicationSchema,
  getUserPublicationsSchema,
  searchPublicationsSchema
};
