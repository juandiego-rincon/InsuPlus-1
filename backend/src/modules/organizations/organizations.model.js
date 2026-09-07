const { Model, DataTypes, Sequelize } = require('sequelize');
const { USER_TABLE } = require('../users/users.model');

const ORGANIZATION_TABLE = 'organizations';

const OrganizationSchema = {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: DataTypes.INTEGER
  },
  organizationName: {
    allowNull: false,
    type: DataTypes.STRING,
    comment: 'Nombre de la Empresa o Negocio'
  },
  nit: {
    allowNull: true,
    type: DataTypes.STRING,
    unique: true,
    comment: 'NIT - opcional en caso de ser negocio informal'
  },
  sector: {
    allowNull: true,
    type: DataTypes.STRING,
    comment: 'Ej: agricola, tecnologia, manufactura'
  },
  description: {
    allowNull: true,
    type: DataTypes.TEXT
  },
  contactEmail: {
    field: 'contact_email',
    allowNull: false,
    type: DataTypes.STRING
  },
  contact: {
    field: 'contact',
    allowNull: true,
    type: DataTypes.STRING,
    comment: 'Contacto de la empresa'
  },
  userId: {
    field: 'user_id',
    allowNull: false,
    type: DataTypes.INTEGER,
    unique: true,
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

class Organization extends Model {
  static associate(models) {
    this.belongsTo(models.User, { as: 'user' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: ORGANIZATION_TABLE,
      modelName: 'Organization',
      timestamps: false
    }
  }
}

module.exports = { ORGANIZATION_TABLE, OrganizationSchema, Organization };
