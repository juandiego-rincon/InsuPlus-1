const { Model, DataTypes, Sequelize } = require('sequelize');
const { USER_TABLE } = require('../users/users.model');
const { CATEGORY_TABLE } = require('../categories/categories.model');

const PUBLICATION_TABLE = 'publications';

const PublicationSchema = {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: DataTypes.INTEGER
  },
  title: {
    allowNull: false,
    type: DataTypes.STRING,
    comment: 'Ej: Café tostado y molido de calidad alta'
  },
  description: {
    allowNull: false,
    type: DataTypes.TEXT
  },
  type: {
    allowNull: false,
    type: DataTypes.ENUM('PRODUCTO', 'SERVICIO', 'NECESIDAD'),
    comment: 'Define el rol de la publicación en InsuPlus'
  },
  municipality: {
    allowNull: false,
    type: DataTypes.STRING,
    comment: 'Ej: Zipaquirá, Cajicá, Chía'
  },
  price: {
    allowNull: true, // Opcional, algunos emprendedores prefieren negociar
    type: DataTypes.DECIMAL(10, 2)
  },
  imageUrl: {
    allowNull: true,
    type: DataTypes.STRING,
    field: 'image_url'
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
    onDelete: 'CASCADE'
  },
  categoryId: {
    field: 'category_id',
    allowNull: false,
    type: DataTypes.INTEGER,
    references: {
      model: CATEGORY_TABLE,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  },
  createdAt: {
    allowNull: false,
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: Sequelize.NOW
  }
};

class Publication extends Model {
  static associate(models) {
    this.belongsTo(models.User, { as: 'author', foreignKey: 'userId' });
    this.belongsTo(models.Category, { as: 'category', foreignKey: 'categoryId' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: PUBLICATION_TABLE,
      modelName: 'Publication',
      timestamps: false
    }
  }
}

module.exports = { PUBLICATION_TABLE, PublicationSchema, Publication };
