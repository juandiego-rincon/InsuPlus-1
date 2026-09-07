const express = require('express');
const router = express.Router();
const { getRoles } = require('./roles.controller');

router.get('/', getRoles);

module.exports = router;
