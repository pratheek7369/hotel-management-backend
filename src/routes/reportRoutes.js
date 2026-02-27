const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// GET /api/reports/occupancy (manager only)
router.get('/occupancy', authMiddleware, roleCheck(['Manager']), reportController.getOccupancyReport);

// GET /api/reports/revenue (manager only)
router.get('/revenue', authMiddleware, roleCheck(['Manager']), reportController.getRevenueReport);

// GET /api/reports/staff (manager only)
router.get('/staff', authMiddleware, roleCheck(['Manager']), reportController.getStaffSchedule);

module.exports = router;
