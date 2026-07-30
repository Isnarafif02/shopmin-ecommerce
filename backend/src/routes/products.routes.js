const express = require('express');
const router = express.Router();
const { getProducts, getProductById, getCategories } = require('../controllers/products.controller');

// GET /api/products/categories — must be before /:id
router.get('/categories', getCategories);

// GET /api/products?category=&search=&page=&limit=
router.get('/', getProducts);

// GET /api/products/:id
router.get('/:id', getProductById);

module.exports = router;
