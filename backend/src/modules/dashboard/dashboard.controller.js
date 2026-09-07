const DashboardService = require('./dashboard.service');
const service = new DashboardService();

const getDashboardData = async (req, res, next) => {
  try {
    // Gracias al middleware de Passport JWT, el token decodificado estará en req.user
    // Usualmente el ID del usuario viaja en la propiedad "sub" (subject) del JWT.
    const userId = req.user.sub;

    const dashboardInfo = await service.getDashboardData(userId);

    // Retornamos el objeto con los arreglos solicitados
    res.json(dashboardInfo);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardData };
