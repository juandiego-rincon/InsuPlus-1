const OrganizationService = require('./organizations.service');
const service = new OrganizationService();

const createOrganization = async (req, res, next) => {
  try {
    const body = req.body;
    const newOrg = await service.create(body);
    res.status(201).json(newOrg);
  } catch (error) {
    next(error);
  }
};

const getOrganizations = async (req, res, next) => {
  try {
    const query = req.query; // Capturamos ?sector=agricola
    const organizations = await service.find(query);
    res.json(organizations);
  } catch (error) {
    next(error);
  }
};

const getOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const organization = await service.findOne(id);
    res.json(organization);
  } catch (error) {
    next(error);
  }
};

const updateOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const organization = await service.update(id, body);
    res.json(organization);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrganization,
  getOrganizations,
  getOrganization,
  updateOrganization
};
