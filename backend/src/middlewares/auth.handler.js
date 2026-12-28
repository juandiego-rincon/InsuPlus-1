const boom = require('@hapi/boom');

// Middleware para verificar si el usuario está activo (se ejecuta justo después de Passport)
function checkActiveUser(req, res, next) {
  const user = req.user;
  // Validamos el estado del usuario (Caso de error: Usuario inactivo -> 403)
  if (user && user.isActive === false) {
    return next(boom.forbidden('User is inactive'));
  }
  next();
}

// Middleware dinámico para verificar Roles
function verifyRoles(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((role) => String(role).trim().toLowerCase());

  return (req, res, next) => {
    const user = req.user; // Inyectado previamente por Passport
    const userRole = user?.role ? String(user.role).trim().toLowerCase() : '';

    // Verificamos si el rol del token coincide con los permitidos (sin distinguir mayúsculas/minúsculas)
    if (userRole && normalizedAllowed.includes(userRole)) {
      next();
    } else {
      next(boom.forbidden('Your role does not have permission to access this resource')); // Error 403
    }
  };
}

module.exports = { checkActiveUser, verifyRoles };
