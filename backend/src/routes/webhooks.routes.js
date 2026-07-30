const express = require('express');
const router = express.Router();
const { handleMidtransNotification } = require('../controllers/webhooks.controller');

// POST /api/webhooks/midtrans
// This endpoint is public (Midtrans calls it) but signature is verified internally
router.post('/midtrans', handleMidtransNotification);

module.exports = router;
