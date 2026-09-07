const { models } = require('../../libs/sequelize');

class RolesService {

  async findAll() {

    const roles = await models.Role.findAll({
      where: {
      role: [
        'Productor',
        'Emprendedor',
        'Empresa'
      ]
    }
  });
    return roles;

  }

}

module.exports = RolesService;
