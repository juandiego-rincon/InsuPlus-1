const { User, UserSchema } = require('../../modules/users/users.model');
const { Role, RoleSchema } = require('../../modules/roles/roles.model');
const { Profile, ProfileSchema } = require('../../modules/profiles/profiles.model');
const { Organization, OrganizationSchema } = require('../../modules/organizations/organizations.model');
const { Category, CategorySchema } = require('../../modules/categories/categories.model');
const { Publication, PublicationSchema } = require('../../modules/publications/publications.model');
const { Image, ImageSchema } = require('../../modules/images/images.model');
const { Interest, InterestSchema } = require('../../modules/interests/interests.model');
const { Favorite, FavoriteSchema } = require('../../modules/favorites/favorites.model');
const { Notification, NotificationSchema } = require('../../modules/notifications/notifications.model');

function setupModels(sequelize) {
  // Inicializar las estructuras en Sequelize
  Role.init(RoleSchema, Role.config(sequelize));
  User.init(UserSchema, User.config(sequelize));
  Profile.init(ProfileSchema, Profile.config(sequelize));
  Organization.init(OrganizationSchema, Organization.config(sequelize));
  Category.init(CategorySchema, Category.config(sequelize));
  Publication.init(PublicationSchema, Publication.config(sequelize));
  Image.init(ImageSchema, Image.config(sequelize));
  Interest.init(InterestSchema, Interest.config(sequelize));
  Favorite.init(FavoriteSchema, Favorite.config(sequelize));
  Notification.init(NotificationSchema, Notification.config(sequelize));

  //Ejecutar las relaciones/asociaciones declaradas en los modelos
  Role.associate(sequelize.models);
  User.associate(sequelize.models);
  Profile.associate(sequelize.models);
  Organization.associate(sequelize.models);
  Category.associate(sequelize.models);
  Publication.associate(sequelize.models);
  Image.associate(sequelize.models);
  Interest.associate(sequelize.models);
  Favorite.associate(sequelize.models);
  Notification.associate(sequelize.models);
}

module.exports = setupModels;
