const { sequelize, models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

const SENSITIVE_USER_FIELDS = [
  'password',
  'recovery_token',
  'recovery_token_used',
  'recovery_token_expires_at',
  'verification_token',
  'verification_token_expires_at'
];

const stripSensitiveFields = (userInstance) => {
  for (const field of SENSITIVE_USER_FIELDS) {
    delete userInstance.dataValues[field];
  }
  return userInstance;
};

class UserService {
  constructor() {}

  async findOne(id) {
    const user = await models.User.findByPk(id, {
      include: ['role'], // Traemos la información del rol asociado
      attributes: { exclude: SENSITIVE_USER_FIELDS } // Nunca devolvemos campos sensibles al frontend
    });
    if (!user) {
      throw boom.notFound('Usuario no encontrado');
    }
    return user;
  }

  async update(id, changes) {
    const user = await this.findOne(id);
    const rta = await user.update(changes);
    return stripSensitiveFields(rta);
  }

  async changeStatus(id, status) {
    const user = await this.findOne(id);
    const rta = await user.update({ status });
    return stripSensitiveFields(rta);
  }

  async delete(id) {
    const user = await this.findOne(id);
    await user.destroy();
    return { id };
  }
}

module.exports = UserService;
