const { runQuery, getRow, getAll } = require('../config/database');

const getGuestDetails = async (req, res) => {
    try {
        const { guestId } = req.params;

        const guest = await getRow(
            `SELECT g.*, 
                    (SELECT COUNT(*) FROM bookings WHERE guestId = g.id) as totalBookings,
                    (SELECT SUM(totalAmount) FROM bookings WHERE guestId = g.id) as totalSpent
             FROM guests g WHERE g.id = ?`,
            [guestId]
        );

        if (!guest) {
            return res.status(404).json({
                success: false,
                message: 'Guest not found'
            });
        }

        const preferences = await getRow(
            'SELECT * FROM guest_preferences WHERE guestId = ?',
            [guestId]
        );

        const currentBooking = await getRow(
            `SELECT b.*, r.roomNumber FROM bookings b
             JOIN rooms r ON b.roomId = r.id
             WHERE b.guestId = ? AND b.status IN ('confirmed', 'checked_in')
             ORDER BY b.checkInDate DESC LIMIT 1`,
            [guestId]
        );

        res.json({
            success: true,
            guest: {
                id: guest.id,
                name: `${guest.firstName} ${guest.lastName}`,
                email: guest.email,
                phone: guest.phone,
                loyaltyPoints: guest.loyaltyPoints,
                membershipTier: guest.membershipTier,
                previousStays: guest.totalBookings || 0,
                totalSpent: guest.totalSpent || 0,
                preferences: preferences || {},
                currentBooking: currentBooking || null
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch guest details',
            error: error.message
        });
    }
};

const updateGuestPreferences = async (req, res) => {
    try {
        const { guestId } = req.params;
        const {
            roomPreference,
            pillow,
            newspaper,
            breakfastType,
            dietaryRestrictions,
            specialRequests
        } = req.body;

        const existingPrefs = await getRow(
            'SELECT id FROM guest_preferences WHERE guestId = ?',
            [guestId]
        );

        if (existingPrefs) {
            await runQuery(
                `UPDATE guest_preferences 
                 SET roomPreference = ?, pillow = ?, newspaper = ?, 
                     breakfastType = ?, dietaryRestrictions = ?, specialRequests = ?,
                     updatedAt = CURRENT_TIMESTAMP
                 WHERE guestId = ?`,
                [roomPreference, pillow, newspaper, breakfastType, dietaryRestrictions, specialRequests, guestId]
            );
        } else {
            await runQuery(
                `INSERT INTO guest_preferences 
                 (guestId, roomPreference, pillow, newspaper, breakfastType, dietaryRestrictions, specialRequests)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [guestId, roomPreference, pillow, newspaper, breakfastType, dietaryRestrictions, specialRequests]
            );
        }

        res.json({
            success: true,
            message: 'Guest preferences updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to update guest preferences',
            error: error.message
        });
    }
};

const getGuestHistory = async (req, res) => {
    try {
        const { guestId } = req.params;

        const bookings = await getAll(
            `SELECT b.*, r.roomNumber, rt.category as roomType
             FROM bookings b
             JOIN rooms r ON b.roomId = r.id
             JOIN room_types rt ON r.roomTypeId = rt.id
             WHERE b.guestId = ?
             ORDER BY b.checkInDate DESC`,
            [guestId]
        );

        res.json({
            success: true,
            stays: bookings || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch guest history',
            error: error.message
        });
    }
};

module.exports = {
    getGuestDetails,
    updateGuestPreferences,
    getGuestHistory
};
