const express = require('express');
const authController = require('./auth.controller');
const validatorHandler = require('../../middlewares/validator.handler');
const { registerSchema, loginSchema, recoverySchema, resetPasswordSchema } = require('./auth.schema');
const passport = require('passport');
const { checkActiveUser, verifyRoles } = require('../../middlewares/auth.handler');

const router = express.Router();

// Flujo: POST /register -> Validar datos (Joi) -> Controlador
router.post('/register',
  validatorHandler(registerSchema, 'body'),
  authController.register
);
// Flujo: POST /login -> Validar datos -> Controlador
router.post('/login',
  validatorHandler(loginSchema, 'body'),
  authController.login
);
router.get('/me',
  passport.authenticate('jwt', { session: false }),
  authController.getMe
);
router.post('/recovery',
  validatorHandler(recoverySchema, 'body'),
  authController.recovery
);
router.post('/reset-password',
  validatorHandler(resetPasswordSchema, 'body'),
  authController.resetPassword
);
router.post('/logout',
  passport.authenticate('jwt', { session: false }),
  authController.logout
);

module.exports = router;

