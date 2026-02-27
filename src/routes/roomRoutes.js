const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { authMiddleware, optionalAuth } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// GET /api/rooms
router.get('/', optionalAuth, roomController.getAllRooms);

// GET /api/rooms/availability
router.get('/availability', optionalAuth, roomController.getRoomAvailability);

// PUT /api/rooms/:roomId/status (staff only)
router.put('/:roomId/status', authMiddleware, roleCheck(['Manager', 'Receptionist']), roomController.updateRoomStatus);

module.exports = router;
