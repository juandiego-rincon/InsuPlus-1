const { Model, DataTypes, Sequelize } = require('sequelize');
const { USER_TABLE } = require('../users/users.model');
const { PUBLICATION_TABLE } = require('../publications/publications.model');

const FAVORITE_TABLE = 'favorites';

const FavoriteSchema = {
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
    onDelete: 'CASCADE' // Si el usuario se elimina, se borran sus favoritos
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
    onDelete: 'CASCADE' // Si el emprendedor borra el producto, desaparece de los favoritos
  },
  createdAt: {
    allowNull: false,
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: Sequelize.NOW
  }
};

class Favorite extends Model {
  static associate(models) {
    this.belongsTo(models.User, { as: 'user', foreignKey: 'userId' });
    this.belongsTo(models.Publication, { as: 'publication', foreignKey: 'publicationId' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: FAVORITE_TABLE,
      modelName: 'Favorite',
      timestamps: false,
      // Índice único para evitar que un usuario guarde el mismo producto dos veces
      indexes: [
        {
          unique: true,
          fields: ['user_id', 'publication_id']
        }
      ]
    }
  }
}

module.exports = { FAVORITE_TABLE, FavoriteSchema, Favorite };
