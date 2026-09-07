const { models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class InterestService {
  constructor() {}

  async create(data) {
    // 1. Buscar la publicación para saber quién es el dueño (receiver)
    const publication = await models.Publication.findByPk(data.publicationId);

    if (!publication) {
      throw boom.notFound('La publicación no existe');
    }

    // 2. Evitar que un usuario muestre interés en su propia publicación
    if (publication.userId === data.senderId) {
      throw boom.conflict('No puedes mostrar interés en tu propia publicación');
    }

    // 3. Crear el interés inyectando el receiverId automáticamente
    const newInterest = await models.Interest.create({
      ...data,
      receiverId: publication.userId
    });

    return newInterest;
  }

  async findReceived(userId) {
    return await models.Interest.findAll({
      where: { receiverId: userId },
      include: ['sender', 'publication'] // Traemos los datos de quién lo envió y de qué publicación es
    });
  }

  async findSent(userId) {
    return await models.Interest.findAll({
      where: { senderId: userId },
      include: ['receiver', 'publication']
    });
  }

  async findOne(id) {
    const interest = await models.Interest.findByPk(id, {
      include: ['sender', 'receiver', 'publication']
    });
    if (!interest) throw boom.notFound('Interés no encontrado');
    return interest;
  }

  async updateStatus(id, status) {
    const interest = await this.findOne(id);
    const rta = await interest.update({ status });
    return rta;
  }
}

module.exports = InterestService;
