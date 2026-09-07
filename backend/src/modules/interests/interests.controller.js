const InterestService = require('./interests.service');
const service = new InterestService();

const createInterest = async (req, res, next) => {
  try {
    const body = req.body;
    // Si usaras JWT: body.senderId = req.user.sub;
    const newInterest = await service.create(body);
    res.status(201).json(newInterest);
  } catch (error) { next(error); }
};

const getReceivedInterests = async (req, res, next) => {
  try {
    // Simulando usuario autenticado. Ajusta esto según tu auth.handler
    const userId = req.user ? req.user.sub : req.query.userId;
    const interests = await service.findReceived(userId);
    res.json(interests);
  } catch (error) { next(error); }
};

const getSentInterests = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.sub : req.query.userId;
    const interests = await service.findSent(userId);
    res.json(interests);
  } catch (error) { next(error); }
};

const getInterest = async (req, res, next) => {
  try {
    const interest = await service.findOne(req.params.id);
    res.json(interest);
  } catch (error) { next(error); }
};

const updateInterestStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const interest = await service.updateStatus(id, status);
    res.json(interest);
  } catch (error) { next(error); }
};

module.exports = {
  createInterest, getReceivedInterests, getSentInterests,
  getInterest, updateInterestStatus
};
