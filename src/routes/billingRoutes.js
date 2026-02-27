const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// GET /api/bills/:bookingId
router.get('/:bookingId', authMiddleware, billingController.getBill);

// POST /api/bills/payment
router.post('/payment', authMiddleware, billingController.processPayment);

module.exports = router;
