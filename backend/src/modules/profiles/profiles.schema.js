const Joi = require('joi');

const id = Joi.number().integer();
const name = Joi.string().min(3).max(100);
const phone = Joi.string().min(7).max(15);
const description = Joi.string().max(500);
const address = Joi.string().max(255);
const userId = Joi.number().integer();

const createProfileSchema = Joi.object({
  name: name.required(),
  phone: phone,
  description: description,
  address: address,
  userId: userId.required()
});

const updateProfileSchema = Joi.object({
  name: name,
  phone: phone,
  description: description,
  address: address
});

const getProfileSchema = Joi.object({
  id: id.required(),
});

const getProfileByUserSchema = Joi.object({
  userId: userId.required(),
});

module.exports = {
  createProfileSchema,
  updateProfileSchema,
  getProfileSchema,
  getProfileByUserSchema
};
