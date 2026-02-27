const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// POST /api/requests/create
router.post('/create', authMiddleware, serviceController.createServiceRequest);

// GET /api/requests (staff only)
router.get('/', authMiddleware, roleCheck(['Manager', 'Maintenance', 'Receptionist']), serviceController.getServiceRequests);

// PUT /api/requests/:requestId/resolve
router.put('/:requestId/resolve', authMiddleware, roleCheck(['Manager', 'Maintenance']), serviceController.resolveServiceRequest);

module.exports = router;
