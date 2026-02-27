const { runQuery, getRow, getAll } = require('../config/database');
const { generateRequestId } = require('../utils/helpers');

const createServiceRequest = async (req, res) => {
    try {
        const { bookingId, roomId, type, priority, description, preferredTime } = req.body;

        if (!bookingId || !roomId || !type || !description) {
            return res.status(400).json({
                success: false,
                message: 'Booking ID, room ID, type, and description are required'
            });
        }

        const validTypes = ['maintenance', 'service', 'complaint'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request type'
            });
        }

        const requestId = generateRequestId();
        const result = await runQuery(
            `INSERT INTO service_requests 
             (requestId, bookingId, roomId, requestType, priority, description, status, preferredTime)
             VALUES (?, ?, ?, ?, ?, ?, 'open', ?)`,
            [requestId, bookingId, roomId, type, priority || 'medium', description, preferredTime || null]
        );

        res.status(201).json({
            success: true,
            message: 'Service request created successfully',
            requestId
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create service request',
            error: error.message
        });
    }
};

const getServiceRequests = async (req, res) => {
    try {
        const { status, roomId, type } = req.query;

        let query = 'SELECT * FROM service_requests WHERE 1=1';
        const params = [];

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        if (roomId) {
            query += ' AND roomId = ?';
            params.push(roomId);
        }

        if (type) {
            query += ' AND requestType = ?';
            params.push(type);
        }

        query += ' ORDER BY priority DESC, createdAt DESC';

        const requests = await getAll(query, params);

        res.json({
            success: true,
            requests: requests || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch service requests',
            error: error.message
        });
    }
};

const resolveServiceRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const { resolution, resolvedBy, cost } = req.body;

        await runQuery(
            `UPDATE service_requests 
             SET status = 'resolved', resolution = ?, resolvedBy = ?, cost = ?, resolvedAt = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [resolution || null, resolvedBy || null, cost || 0, requestId]
        );

        res.json({
            success: true,
            message: 'Service request resolved successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to resolve service request',
            error: error.message
        });
    }
};

module.exports = {
    createServiceRequest,
    getServiceRequests,
    resolveServiceRequest
};
