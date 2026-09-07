const { models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class DashboardService {
  constructor() {}

  async getDashboardData(userId) {
    // Verificamos si el usuario existe para asegurar la integridad
    const user = await models.User.findByPk(userId);
    if (!user) {
      throw boom.notFound('Usuario no encontrado');
    }

    // Ejecutamos las 4 promesas al mismo tiempo para optimizar el rendimiento
    const [featuredPosts, latestPosts, recommendedPosts, notifications] = await Promise.all([
      this.getFeaturedPosts(),
      this.getLatestPosts(),
      this.getRecommendedPosts(user.roleId), // Podríamos recomendar según el rol
      this.getUnreadNotifications(userId)
    ]);

    // Devolvemos exactamente la estructura JSON requerida
    return {
      featuredPosts,
      latestPosts,
      recommendedPosts,
      notifications
    };
  }

  async getFeaturedPosts() {
    // Ejemplo: Traer 5 publicaciones aleatorias o marcadas como destacadas
    return await models.Publication.findAll({
      limit: 5,
      include: ['author', 'category']
      // order: Sequelize.literal('random()') -> Útil en PostgreSQL
    });
  }

  async getLatestPosts() {
    // Las 10 publicaciones más recientes
    return await models.Publication.findAll({
      limit: 10,
      order: [['created_at', 'DESC']],
      include: ['author', 'category']
    });
  }

  async getRecommendedPosts(roleId) {
    // Aquí puedes aplicar lógica de negocio. Por ejemplo, si es una Empresa,
    // recomendar publicaciones de tipo 'PRODUCTO' o 'SERVICIO' de emprendedores.
    return await models.Publication.findAll({
      limit: 5,
      include: ['author', 'category']
    });
  }

  async getUnreadNotifications(userId) {
    // Solo las notificaciones no leídas y más recientes
    return await models.Notification.findAll({
      where: {
        userId,
        isRead: false
      },
      limit: 5,
      order: [['created_at', 'DESC']]
    });
  }
}

module.exports = DashboardService;
