const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { createSnapToken } = require('../controllers/checkout.controller');

// POST /api/checkout
router.post('/', authenticate, createSnapToken);

module.exports = router;
