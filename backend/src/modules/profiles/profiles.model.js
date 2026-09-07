const { Model, DataTypes, Sequelize } = require('sequelize');
const { USER_TABLE } = require('../users/users.model');

const PROFILE_TABLE = 'profiles';

const ProfileSchema = {
  id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: DataTypes.INTEGER
  },
  name: {
    allowNull: false,
    type: DataTypes.STRING,
    comment: 'Nombre completo o Razón Social de la empresa'
  },
  username: {
    allowNull: true,
    type: DataTypes.STRING,
    comment: 'Nombre de usuario para emprendedor o productor'
  },
  phone: {
    allowNull: true,
    type: DataTypes.STRING
  },
  description: {
    allowNull: true,
    type: DataTypes.TEXT,
    comment: 'Descripción del negocio, emprendimiento o perfil'
  },
  address: {
    allowNull: true,
    type: DataTypes.STRING,
  },
  profilePhotoUrl: {
    allowNull: true,
    type: DataTypes.STRING,
    field: 'profile_photo_url'
  },
  coverPhotoUrl: {
    allowNull: true,
    type: DataTypes.STRING,
    field: 'cover_photo_url'
  },
  userId: {
    field: 'user_id',
    allowNull: false,
    type: DataTypes.INTEGER,
    unique: true, // Garantiza la relación 1:1
    references: {
      model: USER_TABLE,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE' // Si se elimina el usuario, se elimina su perfil público
  },
  createdAt: {
    allowNull: false,
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: Sequelize.NOW
  }
};

class Profile extends Model {
  static associate(models) {
    // Relación inversa: Un Perfil pertenece a un Usuario
    this.belongsTo(models.User, { as: 'user' });
  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: PROFILE_TABLE,
      modelName: 'Profile',
      timestamps: false
    }
  }
}

module.exports = { PROFILE_TABLE, ProfileSchema, Profile };
