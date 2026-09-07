const ProfileService = require('./profiles.service');
const service = new ProfileService();

const createProfile = async (req, res, next) => {
  try {
    const body = req.body;
    const newProfile = await service.create(body);
    res.status(201).json(newProfile);
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const profile = await service.findOne(id);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

const getProfileByUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const profile = await service.findByUser(userId);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const profile = await service.update(id, body);
    res.json(profile);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProfile,
  getProfile,
  getProfileByUser,
  updateProfile
};
