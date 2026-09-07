const express = require('express');
const router = express.Router();

const { createProfile, getProfile, getProfileByUser, updateProfile } = require('./profiles.controller');

const validatorHandler = require('../../middlewares/validator.handler');
const {
  createProfileSchema,
  updateProfileSchema,
  getProfileSchema,
  getProfileByUserSchema
} = require('./profiles.schema');

// Crear perfil
router.post('/',
  validatorHandler(createProfileSchema, 'body'),
  createProfile
);

// Obtener perfil por ID de perfil
router.get('/:id',
  validatorHandler(getProfileSchema, 'params'),
  getProfile
);

// Obtener perfil por ID de usuario
router.get('/user/:userId',
  validatorHandler(getProfileByUserSchema, 'params'),
  getProfileByUser
);

// Actualizar perfil
router.patch('/:id',
  validatorHandler(getProfileSchema, 'params'),
  validatorHandler(updateProfileSchema, 'body'),
  updateProfile
);

module.exports = router;
