'use strict';

const { ROLE_TABLE } = require('../../modules/roles/roles.model');
const { USER_TABLE } = require('../../modules/users/users.model');
const { PROFILE_TABLE } = require('../../modules/profiles/profiles.model');
const { CATEGORY_TABLE } = require('../../modules/categories/categories.model');
const { PUBLICATION_TABLE } = require('../../modules/publications/publications.model');
const { IMAGE_TABLE } = require('../../modules/images/images.model');
const { ORGANIZATION_TABLE } = require('../../modules/organizations/organizations.model');
const { FAVORITE_TABLE } = require('../../modules/favorites/favorites.model');
const { INTEREST_TABLE } = require('../../modules/interests/interests.model');
const { NOTIFICATION_TABLE } = require('../../modules/notifications/notifications.model');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable(ROLE_TABLE, {
      id: { allowNull: false, autoIncrement: true, type: Sequelize.INTEGER },
      role: { allowNull: false, type: Sequelize.STRING, primaryKey: true, unique: true },
      description: { allowNull: true, type: Sequelize.STRING },
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
    await queryInterface.createTable(USER_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      email:{ allowNull: false, type: Sequelize.STRING, unique: true },
      password: { allowNull: false, type: Sequelize.STRING },
      status: { allowNull: false, type: Sequelize.BOOLEAN, defaultValue: true },
      roleName: { field: 'roles', allowNull: false, type: Sequelize.STRING, references: { model: ROLE_TABLE, key: 'role' }, onUpdate: 'CASCADE', onDelete: 'SET NULL' },
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
      await queryInterface.createTable(PROFILE_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      name: { allowNull: true, type: Sequelize.STRING, comment: 'Nombre completo o Razón Social de la empresa'},
      username: { allowNull: true, type: Sequelize.STRING, comment: 'Nombre de usuario para emprendedor o productor' },
      phone: { allowNull: true, type: Sequelize.STRING},
      description: { allowNull: true, type: Sequelize.TEXT, comment: 'Descripción del negocio, emprendimiento o perfil' },
      address: { allowNull: true, type: Sequelize.STRING, },
      userId: { field: 'user_id', allowNull: false, type: Sequelize.INTEGER, unique: true, references: { model: USER_TABLE, key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
    await queryInterface.createTable(CATEGORY_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      name: { allowNull: false, type: Sequelize.STRING, unique: true, comment: 'Nombre de la categoría (ej. Lácteos, Tecnología)' },
      description: { allowNull: true, type: Sequelize.TEXT },
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
    await queryInterface.createTable(PUBLICATION_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      title: { allowNull: false, type: Sequelize.STRING, comment: 'Ej: Café tostado y molido de calidad alta' },
      description: { allowNull: false, type: Sequelize.TEXT },
      type: { allowNull: false, type: Sequelize.ENUM('PRODUCTO', 'SERVICIO', 'NECESIDAD'), comment: 'Define el rol de la publicación en InsuPlus' },
      municipality: { allowNull: false, type: Sequelize.STRING, comment: 'Ej: Zipaquirá, Cajicá, Chía'},
      price: { allowNull: true, type: Sequelize.DECIMAL(10, 2) },
      userId: { field: 'user_id', allowNull: false, type: Sequelize.INTEGER, references: { model: USER_TABLE, key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      categoryId: { field: 'category_id', allowNull: false, type: Sequelize.INTEGER, references: { model: CATEGORY_TABLE, key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL' },
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
    await queryInterface.createTable(IMAGE_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      url: { allowNull: false, type: Sequelize.STRING, comment: 'URL o ruta física de la imagen almacenada' },
      postId: { field: 'post_id', allowNull: false, type: Sequelize.INTEGER, references: { model: PUBLICATION_TABLE,key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
    await queryInterface.createTable(ORGANIZATION_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      organizationName: { allowNull: false, type: Sequelize.STRING, comment: 'Nombre de la Empresa o Negocio' },
      nit: { allowNull: true, type: Sequelize.STRING, unique: true, comment: 'NIT - opcional en caso de ser negocio informal' },
      sector: { allowNull: false, type: Sequelize.STRING, comment: 'Ej: agricola, tecnologia, manufactura' },
      description: { allowNull: true, type: Sequelize.TEXT },
      contactEmail: { field: 'contact_email', allowNull: false, type: Sequelize.STRING },
      contact: { field: 'contact', allowNull: true, type: Sequelize.STRING },
      userId: { field: 'user_id', allowNull: false, type: Sequelize.INTEGER, unique: true, references: { model: USER_TABLE, key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'},
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
    await queryInterface.createTable(FAVORITE_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      userId: { field: 'user_id', allowNull: false, type: Sequelize.INTEGER, references: { model: USER_TABLE, key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      publicationId: { field: 'publication_id', allowNull: false, type: Sequelize.INTEGER, references: { model: PUBLICATION_TABLE, key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
    await queryInterface.createTable(INTEREST_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      message: { allowNull: false, type: Sequelize.TEXT, comment: 'Mensaje de la empresa o usuario interesado'},
      status: { allowNull: false, type: Sequelize.ENUM('PENDING', 'CONTACTED', 'REJECTED'), defaultValue: 'PENDING', comment: 'Estado de la negociación o contacto' },
      publicationId: { field: 'publication_id', allowNull: false, type: Sequelize.INTEGER, references: { model: PUBLICATION_TABLE, key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      senderId: {
          field: 'sender_id',
          allowNull: false,
          type: Sequelize.INTEGER,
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
            type: Sequelize.INTEGER,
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
              type: Sequelize.DATE,
              field: 'created_at',
              defaultValue: Sequelize.NOW
            }
      });
    await queryInterface.createTable(NOTIFICATION_TABLE, {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
        userId: {
          field: 'user_id',
          allowNull: false,
          type: Sequelize.INTEGER,
          references: {
            model: USER_TABLE,
            key: 'id'
          },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE'
        },
      message: { allowNull: false, type: Sequelize.STRING, comment: 'Ej: Alguien está interesado en tu Café tostado' },
      type: { allowNull: false, type: Sequelize.ENUM ('INTEREST', 'SYSTEM', 'UPDATE'), defaultValue: 'SYSTEM' },
      isRead: { field: 'is_read', allowNull: false, type: Sequelize.BOOLEAN, defaultValue: false },
      createdAt: { allowNull: false, type: Sequelize.DATE, field: 'created_at', defaultValue: Sequelize.NOW }
      });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable(NOTIFICATION_TABLE);
    await queryInterface.dropTable(INTEREST_TABLE);
    await queryInterface.dropTable(FAVORITE_TABLE);
    await queryInterface.dropTable(ORGANIZATION_TABLE);
    await queryInterface.dropTable(IMAGE_TABLE);
    await queryInterface.dropTable(PUBLICATION_TABLE);
    await queryInterface.dropTable(CATEGORY_TABLE);
    await queryInterface.dropTable(PROFILE_TABLE);
    await queryInterface.dropTable(USER_TABLE);
    await queryInterface.dropTable(ROLE_TABLE);
  }
};
