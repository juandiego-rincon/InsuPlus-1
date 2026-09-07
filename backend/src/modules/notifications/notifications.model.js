const { Model, DataTypes, Sequelize } = require('sequelize');
const { USER_TABLE } = require('../users/users.model');

const NOTIFICATION_TABLE = 'notifications';

const NotificationSchema = {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: DataTypes.INTEGER
  },
  userId: {
    field: 'user_id',
    allowNull: false,
    type: DataTypes.INTEGER,
    references: {
      model: USER_TABLE,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE' // Si el usuario se elimina, se borran sus notificaciones
  },
  message: {
    allowNull: false,
    type: DataTypes.STRING,
    comment: 'Ej: Alguien está interesado en tu Café tostado'
  },
  type: {
    allowNull: false,
    type: DataTypes.ENUM('INTEREST', 'SYSTEM', 'UPDATE'),
    defaultValue: 'SYSTEM'
  },
  isRead: {
    field: 'is_read',
    allowNull: false,
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  createdAt: {
    allowNull: false,
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: Sequelize.NOW
  }
};

class Notification extends Model {
  static associate(models) {
    this.belongsTo(models.User, { as: 'user', foreignKey: 'userId' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: NOTIFICATION_TABLE,
      modelName: 'Notification',
      timestamps: false
    }
  }
}

module.exports = { NOTIFICATION_TABLE, NotificationSchema, Notification };
