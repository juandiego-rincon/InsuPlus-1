const express = require('express');
const router = express.Router();

const {
  createInterest, getReceivedInterests, getSentInterests,
  getInterest, updateInterestStatus
} = require('./interests.controller');

const validatorHandler = require('../../middlewares/validator.handler');
const {
  createInterestSchema, updateStatusSchema, getInterestSchema
} = require('./interests.schema');

// GET /api/v1/interests/received -> DEBE IR ANTES DE /:id
router.get('/received',
  // passport.authenticate('jwt', {session: false}), -> Descomentar cuando uses JWT
  getReceivedInterests
);

// GET /api/v1/interests/sent -> DEBE IR ANTES DE /:id
router.get('/sent',
  // passport.authenticate('jwt', {session: false}),
  getSentInterests
);

// GET /api/v1/interests/:id
router.get('/:id',
  validatorHandler(getInterestSchema, 'params'),
  getInterest
);

// POST /api/v1/interests
router.post('/',
  validatorHandler(createInterestSchema, 'body'),
  createInterest
);

// PATCH /api/v1/interests/:id/status
router.patch('/:id/status',
  validatorHandler(getInterestSchema, 'params'),
  validatorHandler(updateStatusSchema, 'body'),
  updateInterestStatus
);

module.exports = router;
