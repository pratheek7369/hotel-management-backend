const { runQuery, getRow, getAll } = require('../config/database');

const getHousekeepingSchedule = async (req, res) => {
    try {
        const { date, floor, status } = req.query;

        let query = `
            SELECT ht.*, r.roomNumber, r.floor, s.firstName, s.lastName
            FROM housekeeping_tasks ht
            JOIN rooms r ON ht.roomId = r.id
            LEFT JOIN staff s ON ht.assignedTo = s.id
            WHERE 1=1
        `;

        const params = [];

        if (date) {
            query += ' AND DATE(ht.createdAt) = ?';
            params.push(date);
        } else {
            query += ' AND DATE(ht.createdAt) = DATE("now")';
        }

        if (floor) {
            query += ' AND r.floor = ?';
            params.push(floor);
        }

        if (status) {
            query += ' AND ht.status = ?';
            params.push(status);
        }

        query += ' ORDER BY ht.priority DESC, ht.scheduledTime ASC';

        const tasks = await getAll(query, params);

        res.json({
            success: true,
            schedule: tasks || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch housekeeping schedule',
            error: error.message
        });
    }
};

const createHousekeepingRequest = async (req, res) => {
    try {
        const { roomId, type, items, preferredTime } = req.body;

        if (!roomId || !type) {
            return res.status(400).json({
                success: false,
                message: 'Room ID and type are required'
            });
        }

        const result = await runQuery(
            `INSERT INTO housekeeping_tasks 
             (roomId, taskType, status, priority, scheduledTime, specialInstructions)
             VALUES (?, ?, 'pending', 'medium', ?, ?)`,
            [roomId, type, preferredTime || null, items ? items.join(', ') : null]
        );

        res.status(201).json({
            success: true,
            message: 'Housekeeping request created successfully',
            taskId: result.id
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create housekeeping request',
            error: error.message
        });
    }
};

const updateTaskStatus = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { status, completedAt, notes } = req.body;

        const validStatuses = ['pending', 'in-progress', 'completed'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task status'
            });
        }

        await runQuery(
            `UPDATE housekeeping_tasks 
             SET status = ?, completedAt = ?, notes = ?, updatedAt = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [status, completedAt || null, notes || null, taskId]
        );

        res.json({
            success: true,
            message: 'Task status updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update task status',
            error: error.message
        });
    }
};

module.exports = {
    getHousekeepingSchedule,
    createHousekeepingRequest,
    updateTaskStatus
};
