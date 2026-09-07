const express = require('express');
const router = express.Router();
const passport = require('passport'); // Asumiendo que usas passport para el manejo de JWT

const { getDashboardData } = require('./dashboard.controller');

// GET /api/v1/dashboard
// Insertamos Passport JWT como middleware protector antes de llegar al controlador
router.get('/',
  passport.authenticate('jwt', { session: false }),
  getDashboardData
);

module.exports = router;
