const express = require('express');
const router = express.Router();
const amenityController = require('../controllers/amenityController');
const { authMiddleware } = require('../middleware/auth');

// GET /api/amenities
router.get('/', amenityController.getAmenities);

// GET /api/amenities/availability
router.get('/availability', amenityController.getAmenityAvailability);

// POST /api/amenities/book
router.post('/book', authMiddleware, amenityController.bookAmenity);

module.exports = router;
