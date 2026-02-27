const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authMiddleware } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');

// GET /api/inventory
router.get('/', authMiddleware, roleCheck(['Manager', 'Housekeeping']), inventoryController.getInventory);

// POST /api/inventory/usage
router.post('/usage', authMiddleware, roleCheck(['Housekeeping', 'Manager']), inventoryController.recordInventoryUsage);

// PUT /api/inventory/:itemId
router.put('/:itemId', authMiddleware, roleCheck(['Manager']), inventoryController.updateInventory);

module.exports = router;
