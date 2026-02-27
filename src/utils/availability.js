const { getAll, getRow } = require('../config/database');

const checkRoomAvailability = async (roomId, checkInDate, checkOutDate, bookingIdToExclude = null) => {
    let query = `
        SELECT * FROM bookings
        WHERE roomId = ?
        AND status IN ('confirmed', 'checked_in')
        AND NOT (checkOutDate <= ? OR checkInDate >= ?)
    `;

    const params = [roomId, checkInDate, checkOutDate];

    if (bookingIdToExclude) {
        query += ` AND id != ?`;
        params.push(bookingIdToExclude);
    }

    const conflicts = await getAll(query, params);
    return conflicts.length === 0;
};

const getAvailableRooms = async (roomTypeId, checkInDate, checkOutDate, numberOfGuests) => {
    const query = `
        SELECT r.*, rt.basePrice, rt.maxOccupancy
        FROM rooms r
        JOIN room_types rt ON r.roomTypeId = rt.id
        WHERE rt.id = ?
        AND r.status IN ('available', 'reserved')
        AND r.id NOT IN (
            SELECT roomId FROM bookings
            WHERE status IN ('confirmed', 'checked_in')
            AND NOT (checkOutDate <= ? OR checkInDate >= ?)
        )
        AND rt.maxOccupancy >= ?
        LIMIT 10
    `;

    return await getAll(query, [roomTypeId, checkInDate, checkOutDate, numberOfGuests]);
};

const getUnavailableDates = async (roomId) => {
    const query = `
        SELECT checkInDate, checkOutDate FROM bookings
        WHERE roomId = ?
        AND status IN ('confirmed', 'checked_in')
        ORDER BY checkInDate
    `;

    return await getAll(query, [roomId]);
};

module.exports = {
    checkRoomAvailability,
    getAvailableRooms,
    getUnavailableDates
};
