const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('./auth.controller');
const validatorHandler = require('../../middlewares/validator.handler');
const {
  registerSchema,
  loginSchema,
  recoverySchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema
} = require('./auth.schema');
const passport = require('passport');
const { checkActiveUser, verifyRoles } = require('../../middlewares/auth.handler');

const router = express.Router();

const recoveryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    statusCode: 429,
    error: 'Too Many Requests',
    message: 'Demasiadas solicitudes de recuperación. Intenta nuevamente en 15 minutos.'
  }
});

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    statusCode: 429,
    error: 'Too Many Requests',
    message: 'Demasiados intentos para restablecer la contraseña. Intenta nuevamente en 15 minutos.'
  }
});

const verifyEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    statusCode: 429,
    error: 'Too Many Requests',
    message: 'Demasiados intentos de verificación. Intenta nuevamente en 15 minutos.'
  }
});

const resendVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    statusCode: 429,
    error: 'Too Many Requests',
    message: 'Demasiadas solicitudes de reenvío de verificación. Intenta nuevamente en 15 minutos.'
  }
});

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
router.post('/verify-email',
  verifyEmailLimiter,
  validatorHandler(verifyEmailSchema, 'body'),
  authController.verifyEmail
);
router.post('/resend-verification',
  resendVerificationLimiter,
  validatorHandler(resendVerificationSchema, 'body'),
  authController.resendVerification
);
router.post('/recovery',
  recoveryLimiter,
  validatorHandler(recoverySchema, 'body'),
  authController.recovery
);
router.post('/reset-password',
  resetPasswordLimiter,
  validatorHandler(resetPasswordSchema, 'body'),
  authController.resetPassword
);
router.post('/logout',
  passport.authenticate('jwt', { session: false }),
  authController.logout
);

module.exports = router;

