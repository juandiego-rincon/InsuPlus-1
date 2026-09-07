const Joi = require('joi');

const id = Joi.number().integer();

const getNotificationSchema = Joi.object({
  id: id.required(),
});

module.exports = { getNotificationSchema };
