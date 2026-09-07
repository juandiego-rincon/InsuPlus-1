const express = require('express');
const router = express.Router();

const { getUser, updateUser, changeStatus, deleteUser } = require('./users.controller');
const validatorHandler = require('../../middlewares/validator.handler');
const { getUserSchema, updateUserSchema, updateStatusSchema } = require('./users.schema');

// Obtener usuario
router.get('/:id',
  validatorHandler(getUserSchema, 'params'),
  getUser
);

// Actualizar usuario
router.patch('/:id',
  validatorHandler(getUserSchema, 'params'),
  validatorHandler(updateUserSchema, 'body'),
  updateUser
);

// Desactivar usuario
router.patch('/:id/status',
  validatorHandler(getUserSchema, 'params'),
  validatorHandler(updateStatusSchema, 'body'),
  changeStatus
);

// Eliminar usuario
router.delete('/:id',
  validatorHandler(getUserSchema, 'params'),
  deleteUser
);

module.exports = router;
