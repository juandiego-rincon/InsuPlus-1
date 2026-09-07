const express = require('express');
// mergeParams es crucial aquí si este router se anida bajo el router de posts
const router = express.Router({ mergeParams: true });

const {
  addImageToPost,
  getImagesByPost,
  deleteImage
} = require('./images.controller');

const validatorHandler = require('../../middlewares/validator.handler');
const {
  createImageSchema,
  getImagesByPostSchema,
  deleteImageSchema
} = require('./images.schema');

// POST /api/v1/posts/:postId/images
router.post('/:postId/images',
  validatorHandler(getImagesByPostSchema, 'params'),
  validatorHandler(createImageSchema, 'body'),
  addImageToPost
);

// GET /api/v1/posts/:postId/images
router.get('/:postId/images',
  validatorHandler(getImagesByPostSchema, 'params'),
  getImagesByPost
);

// DELETE /api/v1/posts/images/:imageId
// Ojo con esta ruta, no recibe postId sino imageId
router.delete('/images/:imageId',
  validatorHandler(deleteImageSchema, 'params'),
  deleteImage
);

module.exports = router;
