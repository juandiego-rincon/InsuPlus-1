const { models } = require('../../libs/sequelize');
const { Sequelize } = require('sequelize');
const boom = require('@hapi/boom');

class AdminService {
  constructor() {}

  async getDashboardMetrics() {
    // Ejecutamos consultas en paralelo para mayor velocidad
    const [totalUsers, totalPublications, totalOrganizations] = await Promise.all([
      models.User.count(),
      models.Publication.count(),
      models.Organization.count()
    ]);

    return {
      metrics: {
        users: totalUsers,
        publications: totalPublications,
        organizations: totalOrganizations
      }
    };
  }

  async getAllUsers() {
    // Un administrador necesita ver todo, incluyendo estados, pero seguimos protegiendo el password
    return await models.User.findAll({
      attributes: { exclude: ['password'] },
      include: ['role']
    });
  }

  async getAllPublications() {
    // Lista completa de publicaciones para moderación, excluyendo el password del autor
    return await models.Publication.findAll({
      include: [
        {
          association: 'author',
          attributes: { exclude: ['password'] }
        },
        'category'
      ]
    });
  }

  async getReports() {
    // Ejemplo de reporte analítico: Conteo de publicaciones por municipio
    // Muy útil para saber si hay más actividad en Zipaquirá, Cajicá, etc.
    const publicationsByMunicipality = await models.Publication.findAll({
      attributes: [
        'municipality',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'total']
      ],
      group: ['municipality']
    });

    const usersByStatus = await models.User.findAll({
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'total']
      ],
      group: ['status']
    });

    return {
      publicationsByMunicipality,
      usersByStatus
    };
  }
}

module.exports = AdminService;
