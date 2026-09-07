const RolesService = require('./roles.service');
const service = new RolesService();

const getRoles = async (req, res, next) => {
  try {
    const roles = await service.findAll();
    res.status(200).json({
      success: true,
      data: roles
    });
  } catch (error) {
    // Pasamos el error al middleware manejador de errores
    next(error);
  }
};

module.exports = { getRoles };
