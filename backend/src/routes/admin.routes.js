const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  getDashboardStats,
} = require('../controllers/admin.controller');

// All admin routes require authentication AND admin role
router.use(authenticate, requireAdmin);

// GET /api/admin/dashboard
router.get('/dashboard', getDashboardStats);

// GET  /api/admin/products
router.get('/products', getAllProducts);

// POST /api/admin/products
router.post('/products', createProduct);

// PUT  /api/admin/products/:id
router.put('/products/:id', updateProduct);

// DELETE /api/admin/products/:id
router.delete('/products/:id', deleteProduct);

// GET /api/admin/orders
router.get('/orders', getAllOrders);

module.exports = router;
