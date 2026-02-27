const { runQuery, getRow, getAll } = require('../config/database');
const { generateOrderId } = require('../utils/helpers');

const getMenuItems = async (req, res) => {
    try {
        const { category, available, vegetarian } = req.query;

        let query = 'SELECT * FROM menu_items WHERE 1=1';
        const params = [];

        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }

        if (available !== undefined) {
            query += ' AND available = ?';
            params.push(available === 'true' ? 1 : 0);
        }

        if (vegetarian !== undefined) {
            query += ' AND vegetarian = ?';
            params.push(vegetarian === 'true' ? 1 : 0);
        }

        const items = await getAll(query, params);

        const grouped = {};
        items.forEach(item => {
            if (!grouped[item.category]) {
                grouped[item.category] = [];
            }
            grouped[item.category].push(item);
        });

        res.json({
            success: true,
            menu: grouped || {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch menu',
            error: error.message
        });
    }
};

const placeOrder = async (req, res) => {
    try {
        const { bookingId, roomId, items, deliveryTime } = req.body;

        if (!bookingId || !roomId || !items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Booking ID, room ID, and items are required'
            });
        }

        // Calculate total amount
        let totalAmount = 0;
        for (const item of items) {
            const menuItem = await getRow('SELECT price FROM menu_items WHERE id = ?', [item.menuItemId]);
            if (menuItem) {
                totalAmount += menuItem.price * item.quantity;
            }
        }

        const orderId = generateOrderId();
        const result = await runQuery(
            `INSERT INTO orders (orderId, bookingId, roomId, totalAmount, deliveryType, status)
             VALUES (?, ?, ?, ?, ?, 'pending')`,
            [orderId, bookingId, roomId, totalAmount, deliveryTime || 'immediate']
        );

        // Insert order items
        for (const item of items) {
            const menuItem = await getRow('SELECT price FROM menu_items WHERE id = ?', [item.menuItemId]);
            if (menuItem) {
                await runQuery(
                    `INSERT INTO order_items (orderId, menuItemId, quantity, unitPrice, specialInstructions)
                     VALUES (?, ?, ?, ?, ?)`,
                    [result.id, item.menuItemId, item.quantity, menuItem.price, item.specialInstructions || null]
                );
            }
        }

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            order: {
                orderId,
                roomId,
                totalAmount,
                estimatedDelivery: '30 minutes',
                status: 'pending'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to place order',
            error: error.message
        });
    }
};

const getOrders = async (req, res) => {
    try {
        const { status } = req.query;

        let query = 'SELECT * FROM orders WHERE 1=1';
        const params = [];

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY createdAt DESC';

        const orders = await getAll(query, params);

        res.json({
            success: true,
            orders: orders || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch orders',
            error: error.message
        });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order status'
            });
        }

        await runQuery(
            `UPDATE orders SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
            [status, orderId]
        );

        res.json({
            success: true,
            message: 'Order status updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update order status',
            error: error.message
        });
    }
};

module.exports = {
    getMenuItems,
    placeOrder,
    getOrders,
    updateOrderStatus
};
