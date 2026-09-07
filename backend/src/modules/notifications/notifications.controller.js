const NotificationService = require('./notifications.service');
const service = new NotificationService();

const getMyNotifications = async (req, res, next) => {
  try {
    // Ajustar cuando implementes JWT (ej. req.user.sub)
    const userId = req.user ? req.user.sub : req.query.userId;

    if (!userId) throw boom.unauthorized('Usuario no identificado');

    const notifications = await service.findByUser(userId);
    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await service.markAsRead(id);
    res.json(notification);
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.sub : req.query.userId;

    if (!userId) throw boom.unauthorized('Usuario no identificado');

    const result = await service.markAllAsRead(userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead
};
