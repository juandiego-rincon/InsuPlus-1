const AdminService = require('./admin.service');
const service = new AdminService();

const getDashboard = async (req, res, next) => {
  try {
    const data = await service.getDashboardMetrics();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await service.getAllUsers();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

const getPublications = async (req, res, next) => {
  try {
    const posts = await service.getAllPublications();
    res.json(posts);
  } catch (error) {
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const reports = await service.getReports();
    res.json(reports);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getUsers,
  getPublications,
  getReports
};
