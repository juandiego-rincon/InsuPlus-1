const { models } = require('../../libs/sequelize');
const boom = require('@hapi/boom');

class ImageService {
  constructor() {}

  async create(postId, data) {
    // Verificamos primero que la publicación exista (opcional pero recomendado)
    const post = await models.Publication.findByPk(postId);
    if (!post) {
      throw boom.notFound('La publicación a la que intentas agregar la imagen no existe');
    }

    const newImage = await models.Image.create({
      ...data,
      postId
    });
    return newImage;
  }

  async findByPost(postId) {
    const images = await models.Image.findAll({
      where: { postId }
    });
    return images;
  }

  async delete(imageId) {
    const image = await models.Image.findByPk(imageId);
    if (!image) {
      throw boom.notFound('Imagen no encontrada');
    }

    // Aquí a futuro agregar la lógica para borrar el archivo físico de S3 o tu servidor

    await image.destroy();
    return { id: imageId };
  }
}

module.exports = ImageService;
