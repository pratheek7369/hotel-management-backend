const { runQuery, getRow, getAll } = require('../config/database');
const { checkRoomAvailability, getAvailableRooms } = require('../utils/availability');

const getAllRooms = async (req, res) => {
    try {
        const { status, type, floor, priceMin, priceMax } = req.query;

        let query = `
            SELECT r.*, rt.category, rt.basePrice, rt.maxOccupancy, rt.amenities
            FROM rooms r
            JOIN room_types rt ON r.roomTypeId = rt.id
            WHERE 1=1
        `;

        const params = [];

        if (status) {
            query += ' AND r.status = ?';
            params.push(status);
        }

        if (type) {
            query += ' AND rt.category = ?';
            params.push(type);
        }

        if (floor) {
            query += ' AND r.floor = ?';
            params.push(floor);
        }

        if (priceMin) {
            query += ' AND rt.basePrice >= ?';
            params.push(priceMin);
        }

        if (priceMax) {
            query += ' AND rt.basePrice <= ?';
            params.push(priceMax);
        }

        const rooms = await getAll(query, params);

        res.json({
            success: true,
            rooms: rooms || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch rooms',
            error: error.message
        });
    }
};

const getRoomAvailability = async (req, res) => {
    try {
        const { checkIn, checkOut, roomType, guests } = req.query;

        if (!checkIn || !checkOut) {
            return res.status(400).json({
                success: false,
                message: 'Check-in and check-out dates are required'
            });
        }

        let query = `
            SELECT r.*, rt.category, rt.basePrice, rt.maxOccupancy, rt.amenities
            FROM rooms r
            JOIN room_types rt ON r.roomTypeId = rt.id
            WHERE r.status IN ('available', 'reserved')
            AND rt.maxOccupancy >= ?
            AND r.id NOT IN (
                SELECT roomId FROM bookings
                WHERE status IN ('confirmed', 'checked_in')
                AND NOT (checkOutDate <= ? OR checkInDate >= ?)
            )
        `;

        const params = [guests || 1, checkIn, checkOut];

        if (roomType) {
            query += ' AND rt.category = ?';
            params.push(roomType);
        }

        const availableRooms = await getAll(query, params);

        const formattedRooms = availableRooms.map(room => ({
            roomNumber: room.roomNumber,
            type: room.category,
            pricePerNight: room.basePrice,
            maxOccupancy: room.maxOccupancy,
            amenities: room.amenities ? room.amenities.split(', ') : []
        }));

        res.json({
            success: true,
            availableRooms: formattedRooms
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to check availability',
            error: error.message
        });
    }
};

const updateRoomStatus = async (req, res) => {
    try {
        const { roomId } = req.params;
        const { status, reason, expectedAvailableDate } = req.body;

        const validStatuses = ['available', 'occupied', 'maintenance', 'reserved'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid room status'
            });
        }

        await runQuery(
            `UPDATE rooms SET status = ?, cleaningNotes = ?, updatedAt = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [status, reason || null, roomId]
        );

        res.json({
            success: true,
            message: 'Room status updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update room status',
            error: error.message
        });
    }
};

module.exports = {
    getAllRooms,
    getRoomAvailability,
    updateRoomStatus
};
