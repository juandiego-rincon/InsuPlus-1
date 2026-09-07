const express = require('express');
const router = express.Router();

const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('./categories.controller');

const validatorHandler = require('../../middlewares/validator.handler');
// Importamos middlewares de autenticación y autorización (ajusta la ruta según tu proyecto)
const { checkRoles } = require('../../middlewares/auth.handler');
const { createCategorySchema, updateCategorySchema, getCategorySchema } = require('./categories.schema');

// GET: Público (Cualquier usuario puede ver las categorías)
router.get('/', getCategories);

// POST: Solo administrador
router.post('/',
  // passport.authenticate('jwt', {session: false}), -> Descomentar cuando apliques JWT
  // checkRoles('admin'), -> Middleware que verifica que el roleId corresponda a Administrador
  validatorHandler(createCategorySchema, 'body'),
  createCategory
);

// PATCH: Solo administrador
router.patch('/:id',
  // passport.authenticate('jwt', {session: false}),
  // checkRoles('admin'),
  validatorHandler(getCategorySchema, 'params'),
  validatorHandler(updateCategorySchema, 'body'),
  updateCategory
);

// DELETE: Solo administrador
router.delete('/:id',
  // passport.authenticate('jwt', {session: false}),
  // checkRoles('admin'),
  validatorHandler(getCategorySchema, 'params'),
  deleteCategory
);

module.exports = router;
