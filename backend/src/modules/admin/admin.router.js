const express = require('express');
const router = express.Router();

const {
  getDashboard,
  getUsers,
  getPublications,
  getReports
} = require('./admin.controller');

// Importamos los middlewares de seguridad
// passport autentica quién es el usuario; checkRoles autoriza si tiene el nivel adecuado
// const passport = require('passport');
// const { checkRoles } = require('../../middlewares/auth.handler');

// Aplicamos la seguridad a nivel de enrutador para no repetirla en cada ruta
// Todo lo que pase por aquí debe estar logueado y ser 'admin'
// router.use(passport.authenticate('jwt', { session: false }));
// router.use(checkRoles('admin'));

// GET /api/v1/admin/dashboard
router.get('/dashboard', getDashboard);

// GET /api/v1/admin/users
router.get('/users', getUsers);

// GET /api/v1/admin/posts
router.get('/posts', getPublications);

// GET /api/v1/admin/reports
router.get('/reports', getReports);

module.exports = router;
