const { models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class CategoryService {
  constructor() {}

  async find() {
    const categories = await models.Category.findAll();
    return categories;
  }

  async create(data) {
    const newCategory = await models.Category.create(data);
    return newCategory;
  }

  async findOne(id) {
    const category = await models.Category.findByPk(id);
    if (!category) {
      throw boom.notFound('Categoría no encontrada');
    }
    return category;
  }

  async update(id, changes) {
    const category = await this.findOne(id);
    const rta = await category.update(changes);
    return rta;
  }

  async delete(id) {
    const category = await this.findOne(id);
    await category.destroy(); // Hard delete para categorías
    return { id };
  }
}

module.exports = CategoryService;
