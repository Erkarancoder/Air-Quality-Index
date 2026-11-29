const express = require('express');
const { checkHealth } = require('../controllers/healthController');

const router = express.Router();

// GET /api/v1/health
router.get('/', checkHealth);

module.exports = router;
