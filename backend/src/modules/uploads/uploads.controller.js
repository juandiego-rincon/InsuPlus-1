const UploadService = require('./uploads.service');
const { models } = require('../../libs/sequelize');

const service = new UploadService();

const uploadProfilePhoto = async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: 'No se recibió ninguna imagen.' });
    }

    const result = await service.saveFile(file, 'profile');

    const profile = await models.Profile.findOne({ where: { userId: req.body.userId } });
    if (profile) {
      await profile.update({ profilePhotoUrl: result.url });
    }

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const uploadCoverPhoto = async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: 'No se recibió ninguna imagen.' });
    }

    const result = await service.saveFile(file, 'cover');

    const profile = await models.Profile.findOne({ where: { userId: req.body.userId } });
    if (profile) {
      await profile.update({ coverPhotoUrl: result.url });
    }

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const uploadPublicationImage = async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: 'No se recibió ninguna imagen.' });
    }

    const result = await service.saveFile(file, 'publication');

    const publication = await models.Publication.findByPk(Number(req.body.publicationId));
    if (publication) {
      await publication.update({ imageUrl: result.url });
    }

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadProfilePhoto,
  uploadCoverPhoto,
  uploadPublicationImage
};
