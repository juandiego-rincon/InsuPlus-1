const Joi = require('joi');

const id = Joi.number().integer();
const publicationId = Joi.number().integer();
// userId lo extraeremos del token, por lo que no es estrictamente necesario en el body de Joi,
// pero lo agregamos por si temporalmente lo pasas por el body mientras configuras JWT.
const userId = Joi.number().integer();

const createFavoriteSchema = Joi.object({
  publicationId: publicationId.required(),
  userId: userId.required()
});

const getFavoriteSchema = Joi.object({
  id: id.required(),
});

module.exports = { createFavoriteSchema, getFavoriteSchema };
