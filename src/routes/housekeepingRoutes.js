const express = require('express');
const router = express.Router();
const housekeepingController = require('../controllers/housekeepingController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// GET /api/housekeeping/schedule
router.get('/schedule', authMiddleware, roleCheck(['Housekeeping', 'Manager']), housekeepingController.getHousekeepingSchedule);

// POST /api/housekeeping/request
router.post('/request', authMiddleware, housekeepingController.createHousekeepingRequest);

// PUT /api/housekeeping/:taskId/status
router.put('/:taskId/status', authMiddleware, roleCheck(['Housekeeping', 'Manager']), housekeepingController.updateTaskStatus);

module.exports = router;
