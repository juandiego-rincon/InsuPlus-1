const { sequelize, models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class OrganizationService {
  constructor() {}

  async create(data) {
    const newOrg = await models.Organization.create(data);
    return newOrg;
  }

  async find(query) {
    const options = {
      where: {}
    };

    // Si viene el parámetro sector en la URL, lo agregamos a la condición de búsqueda
    if (query.sector) {
      options.where.sector = query.sector;
    }

    const organizations = await models.Organization.findAll(options);
    return organizations;
  }

  async findOne(id) {
    const organization = await models.Organization.findByPk(id, {
      include: ['user']
    });
    if (!organization) {
      throw boom.notFound('Organización no encontrada');
    }
    return organization;
  }

  async update(id, changes) {
    const organization = await this.findOne(id);
    const rta = await organization.update(changes);
    return rta;
  }
}

module.exports = OrganizationService;
