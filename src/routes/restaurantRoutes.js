const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// GET /api/restaurant/menu
router.get('/menu', restaurantController.getMenuItems);

// POST /api/restaurant/order
router.post('/order', authMiddleware, restaurantController.placeOrder);

// GET /api/restaurant/orders (staff only)
router.get('/orders', authMiddleware, roleCheck(['Restaurant', 'Manager', 'Receptionist']), restaurantController.getOrders);

// PUT /api/restaurant/orders/:orderId/status
router.put('/orders/:orderId/status', authMiddleware, roleCheck(['Restaurant', 'Manager']), restaurantController.updateOrderStatus);

module.exports = router;
