const { Model, DataTypes, Sequelize } = require('sequelize');
const { USER_TABLE } = require('../users/users.model');
const { PUBLICATION_TABLE } = require('../publications/publications.model');

const INTEREST_TABLE = 'interests';

const InterestSchema = {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: DataTypes.INTEGER
  },
  message: {
    allowNull: false,
    type: DataTypes.TEXT,
    comment: 'Mensaje de la empresa o usuario interesado'
  },
  status: {
    allowNull: false,
    type: DataTypes.ENUM('PENDING', 'CONTACTED', 'REJECTED'),
    defaultValue: 'PENDING',
    comment: 'Estado de la negociación o contacto'
  },
  publicationId: {
    field: 'publication_id',
    allowNull: false,
    type: DataTypes.INTEGER,
    references: {
      model: PUBLICATION_TABLE,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  senderId: {
    field: 'sender_id',
    allowNull: false,
    type: DataTypes.INTEGER,
    comment: 'ID del usuario que muestra el interés',
    references: {
      model: USER_TABLE,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  receiverId: {
    field: 'receiver_id',
    allowNull: false,
    type: DataTypes.INTEGER,
    comment: 'ID del dueño de la publicación',
    references: {
      model: USER_TABLE,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  createdAt: {
    allowNull: false,
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: Sequelize.NOW
  }
};

class Interest extends Model {
  static associate(models) {
    // Relaciones con los usuarios (Emisor y Receptor)
    this.belongsTo(models.User, { as: 'sender', foreignKey: 'senderId' });
    this.belongsTo(models.User, { as: 'receiver', foreignKey: 'receiverId' });
    // Relación con la publicación
    this.belongsTo(models.Publication, { as: 'publication', foreignKey: 'publicationId' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: INTEREST_TABLE,
      modelName: 'Interest',
      timestamps: false
    }
  }
}

module.exports = { INTEREST_TABLE, InterestSchema, Interest };
