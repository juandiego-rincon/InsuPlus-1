const express = require('express');
const router = express.Router();

const {
  createPublication, getPublications, getPublication,
  getPublicationsByUser, searchPublications,
  updatePublication, deletePublication
} = require('./publications.controller');

const validatorHandler = require('../../middlewares/validator.handler');
const {
  createPublicationSchema, updatePublicationSchema, getPublicationSchema,
  getUserPublicationsSchema, searchPublicationsSchema
} = require('./publications.schema');

// GET /api/v1/posts
router.get('/', getPublications);

// GET /api/v1/posts/search -> DEBE IR ANTES DE /:id
router.get('/search',
  validatorHandler(searchPublicationsSchema, 'query'),
  searchPublications
);

// GET /api/v1/posts/user/:userId
router.get('/user/:userId',
  validatorHandler(getUserPublicationsSchema, 'params'),
  getPublicationsByUser
);

// GET /api/v1/posts/:id
router.get('/:id',
  validatorHandler(getPublicationSchema, 'params'),
  getPublication
);

// POST /api/v1/posts
router.post('/',
  validatorHandler(createPublicationSchema, 'body'),
  createPublication
);

// PATCH /api/v1/posts/:id
router.patch('/:id',
  validatorHandler(getPublicationSchema, 'params'),
  validatorHandler(updatePublicationSchema, 'body'),
  updatePublication
);

// DELETE /api/v1/posts/:id
router.delete('/:id',
  validatorHandler(getPublicationSchema, 'params'),
  deletePublication
);

module.exports = router;
