const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// POST /api/bookings/create
router.post('/create', bookingController.createBooking);

// GET /api/bookings (staff only)
router.get('/', authMiddleware, roleCheck(['Manager', 'Receptionist', 'Housekeeping']), bookingController.getBookings);

// PUT /api/bookings/:bookingId/checkin (staff only)
router.put('/:bookingId/checkin', authMiddleware, roleCheck(['Receptionist', 'Manager']), bookingController.processCheckIn);

// PUT /api/bookings/:bookingId/checkout (staff only)
router.put('/:bookingId/checkout', authMiddleware, roleCheck(['Receptionist', 'Manager']), bookingController.processCheckOut);

module.exports = router;
