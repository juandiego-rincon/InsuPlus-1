const { sequelize, models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class UserService {
  constructor() {}

  async findOne(id) {
    const user = await models.User.findByPk(id, {
      include: ['role'], // Traemos la información del rol asociado
      attributes: { exclude: ['password'] } // Nunca devolvemos la contraseña al frontend
    });
    if (!user) {
      throw boom.notFound('Usuario no encontrado');
    }
    return user;
  }

  async update(id, changes) {
    const user = await this.findOne(id);
    const rta = await user.update(changes);
    // Removemos la contraseña de la respuesta tras actualizar
    delete rta.dataValues.password;
    return rta;
  }

  async changeStatus(id, status) {
    const user = await this.findOne(id);
    const rta = await user.update({ status });
    delete rta.dataValues.password;
    return rta;
  }

  async delete(id) {
    const user = await this.findOne(id);
    await user.destroy();
    return { id };
  }
}

module.exports = UserService;
