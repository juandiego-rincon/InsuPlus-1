const { models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class NotificationService {
  constructor() {}

  // Este método será usado internamente por otros módulos (ej. interests)
  // para disparar notificaciones automáticamente.
  async create(data) {
    const newNotification = await models.Notification.create(data);
    return newNotification;
  }

  async findByUser(userId) {
    const notifications = await models.Notification.findAll({
      where: { userId },
      order: [['created_at', 'DESC']] // Las más recientes primero
    });
    return notifications;
  }

  async findOne(id) {
    const notification = await models.Notification.findByPk(id);
    if (!notification) {
      throw boom.notFound('Notificación no encontrada');
    }
    return notification;
  }

  async markAsRead(id) {
    const notification = await this.findOne(id);
    const rta = await notification.update({ isRead: true });
    return rta;
  }

  async markAllAsRead(userId) {
    // Actualiza a true todas las notificaciones de este usuario que estén en false
    await models.Notification.update(
      { isRead: true },
      {
        where: {
          userId,
          isRead: false
        }
      }
    );
    return { message: 'Todas las notificaciones marcadas como leídas' };
  }
}

module.exports = NotificationService;
