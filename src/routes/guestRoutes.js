const express = require('express');
const router = express.Router();
const guestController = require('../controllers/guestController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// GET /api/guests/:guestId (staff only)
router.get('/:guestId', authMiddleware, roleCheck(['Manager', 'Receptionist']), guestController.getGuestDetails);

// PUT /api/guests/:guestId/preferences
router.put('/:guestId/preferences', authMiddleware, guestController.updateGuestPreferences);

// GET /api/guests/:guestId/history (staff only)
router.get('/:guestId/history', authMiddleware, roleCheck(['Manager', 'Receptionist']), guestController.getGuestHistory);

module.exports = router;
