const Joi = require('joi');

const id = Joi.number().integer();
const publicationId = Joi.number().integer();
const senderId = Joi.number().integer(); // Temporalmente por body hasta que uses JWT
const message = Joi.string().min(10).max(500);
const status = Joi.string().valid('PENDING', 'CONTACTED', 'REJECTED');

const createInterestSchema = Joi.object({
  publicationId: publicationId.required(),
  senderId: senderId.required(), // En el futuro, esto se extraerá del token (req.user)
  message: message.required()
});

const updateStatusSchema = Joi.object({
  status: status.required()
});

const getInterestSchema = Joi.object({
  id: id.required(),
});

module.exports = {
  createInterestSchema,
  updateStatusSchema,
  getInterestSchema
};
