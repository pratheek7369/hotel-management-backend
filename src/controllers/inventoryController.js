const { runQuery, getRow, getAll } = require('../config/database');

const getInventory = async (req, res) => {
    try {
        const { category, lowStock } = req.query;

        let query = 'SELECT * FROM inventory_items WHERE 1=1';
        const params = [];

        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }

        if (lowStock === 'true') {
            query += ' AND currentStock <= reorderPoint';
        }

        const items = await getAll(query, params);

        res.json({
            success: true,
            inventory: items || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch inventory',
            error: error.message
        });
    }
};

const recordInventoryUsage = async (req, res) => {
    try {
        const { roomId, items } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Items are required'
            });
        }

        for (const item of items) {
            // Record usage
            await runQuery(
                `INSERT INTO inventory_usage (inventoryItemId, roomId, quantity, reason, usedAt)
                 VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
                [item.itemId, roomId || null, item.quantity, item.reason || null]
            );

            // Update stock
            await runQuery(
                `UPDATE inventory_items SET currentStock = currentStock - ? WHERE id = ?`,
                [item.quantity, item.itemId]
            );
        }

        res.json({
            success: true,
            message: 'Inventory usage recorded successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to record inventory usage',
            error: error.message
        });
    }
};

const updateInventory = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { currentStock, reorderPoint, reorderQuantity } = req.body;

        let query = 'UPDATE inventory_items SET';
        const params = [];
        const updates = [];

        if (currentStock !== undefined) {
            updates.push(' currentStock = ?');
            params.push(currentStock);
        }

        if (reorderPoint !== undefined) {
            updates.push(' reorderPoint = ?');
            params.push(reorderPoint);
        }

        if (reorderQuantity !== undefined) {
            updates.push(' reorderQuantity = ?');
            params.push(reorderQuantity);
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Nothing to update'
            });
        }

        updates.push(' updatedAt = CURRENT_TIMESTAMP');
        query += updates.join(',') + ' WHERE id = ?';
        params.push(itemId);

        await runQuery(query, params);

        res.json({
            success: true,
            message: 'Inventory updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update inventory',
            error: error.message
        });
    }
};

module.exports = {
    getInventory,
    recordInventoryUsage,
    updateInventory
};
