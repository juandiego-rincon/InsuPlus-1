const { models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class FavoriteService {
  constructor() {}

  async create(data) {
    // Verificar si la publicación existe
    const publication = await models.Publication.findByPk(data.publicationId);
    if (!publication) {
      throw boom.notFound('La publicación que intentas guardar no existe');
    }

    // Verificar si ya lo tiene en favoritos (prevenir el error del índice único)
    const existingFavorite = await models.Favorite.findOne({
      where: {
        userId: data.userId,
        publicationId: data.publicationId
      }
    });

    if (existingFavorite) {
      throw boom.conflict('Esta publicación ya está en tus favoritos');
    }

    const newFavorite = await models.Favorite.create(data);
    return newFavorite;
  }

  async findByUser(userId) {
    const favorites = await models.Favorite.findAll({
      where: { userId },
      include: ['publication'] // Fundamental para mostrar el producto en el frontend
    });
    return favorites;
  }

  async delete(id) {
    const favorite = await models.Favorite.findByPk(id);
    if (!favorite) {
      throw boom.notFound('Favorito no encontrado');
    }
    await favorite.destroy();
    return { id };
  }
}

module.exports = FavoriteService;
