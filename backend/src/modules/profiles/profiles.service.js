const { sequelize, models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class ProfileService {
  constructor() {}

  async create(data) {
    const newProfile = await models.Profile.create(data);
    return newProfile;
  }

  async findOne(id) {
    const profile = await models.Profile.findByPk(id, {
      include: ['user'] // Opcional: trae los datos del usuario asociado (email, etc.)
    });
    if (!profile) {
      throw boom.notFound('Perfil no encontrado');
    }
    return profile;
  }

  async findByUser(userId) {
    const profile = await models.Profile.findOne({
      where: { userId },
      include: ['user']
    });
    if (!profile) {
      throw boom.notFound('Este usuario no tiene un perfil asociado');
    }
    return profile;
  }

  async update(id, changes) {
    const profile = await this.findOne(id);
    const rta = await profile.update(changes);
    return rta;
  }
}

module.exports = ProfileService;
