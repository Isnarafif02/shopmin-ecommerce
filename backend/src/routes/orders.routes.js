const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getOrderHistory, getOrderById, createOrder } = require('../controllers/orders.controller');

// All order routes require authentication
router.use(authenticate);

// GET /api/orders/history
router.get('/history', getOrderHistory);

// POST /api/orders
router.post('/', createOrder);

// GET /api/orders/:id
router.get('/:id', getOrderById);

module.exports = router;
