const PublicationService = require('./publications.service');
const service = new PublicationService();

const createPublication = async (req, res, next) => {
  try {
    const newPublication = await service.create(req.body);
    res.status(201).json(newPublication);
  } catch (error) { next(error); }
};

const getPublications = async (req, res, next) => {
  try {
    const publications = await service.find();
    res.json(publications);
  } catch (error) { next(error); }
};

const getPublication = async (req, res, next) => {
  try {
    const publication = await service.findOne(req.params.id);
    res.json(publication);
  } catch (error) { next(error); }
};

const getPublicationsByUser = async (req, res, next) => {
  try {
    const publications = await service.findByUser(req.params.userId);
    res.json(publications);
  } catch (error) { next(error); }
};

const searchPublications = async (req, res, next) => {
  try {
    const publications = await service.search(req.query);
    res.json(publications);
  } catch (error) { next(error); }
};

const updatePublication = async (req, res, next) => {
  try {
    const publication = await service.update(req.params.id, req.body);
    res.json(publication);
  } catch (error) { next(error); }
};

const deletePublication = async (req, res, next) => {
  try {
    const result = await service.delete(req.params.id);
    res.json(result);
  } catch (error) { next(error); }
};

module.exports = {
  createPublication, getPublications, getPublication,
  getPublicationsByUser, searchPublications,
  updatePublication, deletePublication
};
