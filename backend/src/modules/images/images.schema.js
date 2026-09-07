const Joi = require('joi');

const id = Joi.number().integer();
const postId = Joi.number().integer();
const url = Joi.string().uri(); // Valida que sea una URL estructurada

const createImageSchema = Joi.object({
  url: url.required()
});

const getImagesByPostSchema = Joi.object({
  postId: postId.required()
});

const deleteImageSchema = Joi.object({
  imageId: id.required()
});

module.exports = {
  createImageSchema,
  getImagesByPostSchema,
  deleteImageSchema
};
