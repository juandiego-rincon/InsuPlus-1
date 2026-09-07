const express = require('express');
const router = express.Router();

const {
  createOrganization,
  getOrganizations,
  getOrganization,
  updateOrganization
} = require('./organizations.controller');

const validatorHandler = require('../../middlewares/validator.handler');
const {
  createOrganizationSchema,
  updateOrganizationSchema,
  getOrganizationSchema,
  queryOrganizationSchema
} = require('./organizations.schema');

// Crear organización
router.post('/',
  validatorHandler(createOrganizationSchema, 'body'),
  createOrganization
);

// Obtener todas las organizaciones (con soporte para filtros)
router.get('/',
  validatorHandler(queryOrganizationSchema, 'query'),
  getOrganizations
);

// Obtener una organización por ID
router.get('/:id',
  validatorHandler(getOrganizationSchema, 'params'),
  getOrganization
);

// Actualizar organización
router.patch('/:id',
  validatorHandler(getOrganizationSchema, 'params'),
  validatorHandler(updateOrganizationSchema, 'body'),
  updateOrganization
);

module.exports = router;
