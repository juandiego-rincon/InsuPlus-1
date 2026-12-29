const { Model, DataTypes, Sequelize } = require('sequelize');
const { ROLE_TABLE } = require('../roles/roles.model');

const USER_TABLE = 'users';

const UserSchema = {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: DataTypes.INTEGER
  },
  email: {
    allowNull: false,
    type: DataTypes.STRING,
    unique: true,
  },
  password: {
    allowNull: false,
    type: DataTypes.STRING
  },
  status: {
    allowNull: false,
    type: DataTypes.BOOLEAN,
    defaultValue: true // Por defecto, todo usuario nace activo
  },
  roles: {
    field: 'roles',
    allowNull: false,
    type: DataTypes.STRING,
    references: {
      model: ROLE_TABLE,
      key: 'role'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  },
  createdAt: {
    allowNull: false,
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: Sequelize.NOW
  },
  recovery_token: {
    allowNull: true,
    type: DataTypes.STRING,
    field: 'recovery_token'
  },
  recovery_token_used: {
    allowNull: false,
    type: DataTypes.BOOLEAN,
    field: 'recovery_token_used',
    defaultValue: false
  },
  recovery_token_expires_at: {
    allowNull: true,
    type: DataTypes.DATE,
    field: 'recovery_token_expires_at'
  },
  is_email_verified: {
    allowNull: false,
    type: DataTypes.BOOLEAN,
    field: 'is_email_verified',
    defaultValue: false
  },
  verification_token: {
    allowNull: true,
    type: DataTypes.STRING,
    field: 'verification_token'
  },
  verification_token_expires_at: {
    allowNull: true,
    type: DataTypes.DATE,
    field: 'verification_token_expires_at'
  }
};

class User extends Model {
  static associate(models) {
    // Relación: Un Usuario pertenece a un Rol
    this.belongsTo(models.Role, { as: 'role', foreignKey: 'roles' });
    this.hasMany(models.Publication, { as: 'publications', foreignKey: 'userId' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: USER_TABLE,
      modelName: 'User',
      timestamps: false
    }
  }
}

module.exports = { USER_TABLE, UserSchema, User };
