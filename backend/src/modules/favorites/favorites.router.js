const express = require('express');
const router = express.Router();

const {
  addFavorite,
  getMyFavorites,
  removeFavorite
} = require('./favorites.controller');

const validatorHandler = require('../../middlewares/validator.handler');
const { createFavoriteSchema, getFavoriteSchema } = require('./favorites.schema');

// GET /api/v1/favorites -> Trae los favoritos del usuario logueado
router.get('/',
  // passport.authenticate('jwt', {session: false}), -> Descomentar al usar JWT
  getMyFavorites
);

// POST /api/v1/favorites -> Agregar un favorito
router.post('/',
  // passport.authenticate('jwt', {session: false}),
  validatorHandler(createFavoriteSchema, 'body'),
  addFavorite
);

// DELETE /api/v1/favorites/:id -> Eliminar un favorito
router.delete('/:id',
  // passport.authenticate('jwt', {session: false}),
  validatorHandler(getFavoriteSchema, 'params'),
  removeFavorite
);

module.exports = router;
