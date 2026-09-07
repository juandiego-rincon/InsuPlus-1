const { Model, DataTypes } = require('sequelize');

const ROLE_TABLE = 'roles';

const RoleSchema = {
  id: {
    allowNull: false,
    autoIncrement: true,
    type: DataTypes.INTEGER
  },
  role: {
    allowNull: false,
    type: DataTypes.STRING,
    primaryKey: true,
    unique: true,
    defaultValue: 'emprendedor'// Aquí almacenaremos: 'Emprendedor', 'Productor', 'Empresa'
  },
  description: {
    allowNull: true,
    type: DataTypes.STRING
  },
  createdAt: {
    allowNull: false,
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: DataTypes.NOW
  }
};

class Role extends Model {
  static associate(models) {
    this.hasMany(models.User, { as: 'users', foreignKey: 'roles' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: ROLE_TABLE,
      modelName: 'Role',
      timestamps: false // Falso porque ya definimos createdAt manualmente
    }
  }
}

module.exports = { ROLE_TABLE, RoleSchema, Role };
