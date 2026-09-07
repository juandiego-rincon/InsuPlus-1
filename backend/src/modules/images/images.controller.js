const ImageService = require('./images.service');
const service = new ImageService();

const addImageToPost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const body = req.body;
    // Nota: Cuando implementes subida real de archivos, la URL vendrá de req.file.path

    const newImage = await service.create(postId, body);
    res.status(201).json(newImage);
  } catch (error) {
    next(error);
  }
};

const getImagesByPost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const images = await service.findByPost(postId);
    res.json(images);
  } catch (error) {
    next(error);
  }
};

const deleteImage = async (req, res, next) => {
  try {
    const { imageId } = req.params;
    const result = await service.delete(imageId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addImageToPost,
  getImagesByPost,
  deleteImage
};
