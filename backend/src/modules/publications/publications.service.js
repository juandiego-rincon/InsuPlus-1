const { models } = require('../../libs/sequelize');
const { Op } = require('sequelize'); // Importamos los operadores
const boom = require('@hapi/boom');

class PublicationService {
  constructor() {}

  async create(data) {
    const newPublication = await models.Publication.create(data);
    return newPublication;
  }

  async find() {
    return await models.Publication.findAll({
      include: ['category', 'author']
    });
  }

  async findOne(id) {
    const publication = await models.Publication.findByPk(id, {
      include: ['category', 'author']
    });
    if (!publication) throw boom.notFound('Publicación no encontrada');
    return publication;
  }

  async findByUser(userId) {
    return await models.Publication.findAll({
      where: { userId },
      include: ['category']
    });
  }

  // Motor de búsqueda avanzado
  async search(query) {
    const options = {
      where: {},
      include: ['author']
    };

    // Búsqueda de texto libre en título o descripción
    if (query.q) {
      options.where = {
        ...options.where,
        [Op.or]: [
          { title: { [Op.iLike]: `%${query.q}%` } },
          { description: { [Op.iLike]: `%${query.q}%` } }
        ]
      };
    }

    // Filtros exactos
    if (query.type) options.where.type = query.type;
    if (query.municipality) options.where.municipality = query.municipality;

    // Si filtran por nombre de categoría, debemos incluir el modelo Category en el 'where'
    if (query.category) {
      options.include.push({
        model: models.Category,
        as: 'category',
        where: { name: query.category }
      });
    } else {
      options.include.push('category');
    }

    const publications = await models.Publication.findAll(options);
    return publications;
  }

  async update(id, changes) {
    const publication = await this.findOne(id);
    const rta = await publication.update(changes);
    return rta;
  }

  async delete(id) {
    const publication = await this.findOne(id);
    await publication.destroy();
    return { id };
  }
}

module.exports = PublicationService;
