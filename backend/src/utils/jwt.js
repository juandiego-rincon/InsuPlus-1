const jwt = require('jsonwebtoken');
const { config } = require('../config/database');

// Función para generar el token
const signToken = (payload, expiresIn = '15d') => {
  return jwt.sign(payload, config.jwtSecret, { expiresIn });
};

// Función para validar el token (la usarás en tus middlewares de autenticación)
const verifyToken = (token) => {
  return jwt.verify(token, config.jwtSecret);
};

module.exports = {
  signToken,
  verifyToken
};
