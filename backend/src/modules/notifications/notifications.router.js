const express = require('express');
const router = express.Router();

const {
  getMyNotifications,
  markAsRead,
  markAllAsRead
} = require('./notifications.controller');

const validatorHandler = require('../../middlewares/validator.handler');
const { getNotificationSchema } = require('./notifications.schema');

// GET /api/v1/notifications
router.get('/',
  // passport.authenticate('jwt', {session: false}), -> Proteger con JWT
  getMyNotifications
);

// PATCH /api/v1/notifications/read-all -> DEBE IR ANTES QUE EL PARÁMETRO DINÁMICO /:id
router.patch('/read-all',
  // passport.authenticate('jwt', {session: false}),
  markAllAsRead
);

// PATCH /api/v1/notifications/:id/read
router.patch('/:id/read',
  // passport.authenticate('jwt', {session: false}),
  validatorHandler(getNotificationSchema, 'params'),
  markAsRead
);

module.exports = router;
