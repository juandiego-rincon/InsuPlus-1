const { Model, DataTypes, Sequelize } = require('sequelize');
const { PUBLICATION_TABLE } = require('../publications/publications.model');

const IMAGE_TABLE = 'images';

const ImageSchema = {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: DataTypes.INTEGER
  },
  url: {
    allowNull: false,
    type: DataTypes.STRING,
    comment: 'URL o ruta física de la imagen almacenada'
  },
  postId: {
    field: 'post_id',
    allowNull: false,
    type: DataTypes.INTEGER,
    references: {
      model: PUBLICATION_TABLE,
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

class Image extends Model {
  static associate(models) {
    this.belongsTo(models.Publication, { as: 'publication', foreignKey: 'postId' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: IMAGE_TABLE,
      modelName: 'Image',
      timestamps: false
    }
  }
}

module.exports = { IMAGE_TABLE, ImageSchema, Image };
