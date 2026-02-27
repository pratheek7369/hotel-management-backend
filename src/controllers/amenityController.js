const { runQuery, getRow, getAll } = require('../config/database');

const getAmenities = async (req, res) => {
    try {
        const { serviceType } = req.query;

        let query = 'SELECT * FROM amenities WHERE 1=1';
        const params = [];

        if (serviceType) {
            query += ' AND serviceType = ?';
            params.push(serviceType);
        }

        const amenities = await getAll(query, params);

        res.json({
            success: true,
            amenities: amenities || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch amenities',
            error: error.message
        });
    }
};

const getAmenityAvailability = async (req, res) => {
    try {
        const { amenityId, date, serviceType } = req.query;

        let query = `
            SELECT a.* FROM amenities a
            WHERE 1=1
        `;
        const params = [];

        if (amenityId) {
            query += ' AND a.id = ?';
            params.push(amenityId);
        }

        if (serviceType) {
            query += ' AND a.serviceType = ?';
            params.push(serviceType);
        }

        const amenities = await getAll(query, params);

        // Generate time slots
        const slots = [];
        if (amenities.length > 0 && date) {
            const startHour = amenities[0].availabilityStart || '09:00';
            const endHour = amenities[0].availabilityEnd || '21:00';

            for (let hour = 9; hour < 21; hour++) {
                slots.push({
                    time: `${hour.toString().padStart(2, '0')}:00 AM`,
                    available: true,
                    therapist: 'Available'
                });
            }
        }

        res.json({
            success: true,
            amenities: amenities || [],
            slots: slots || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch amenity availability',
            error: error.message
        });
    }
};

const bookAmenity = async (req, res) => {
    try {
        const { bookingId, amenityId, bookingDate, bookingTime, duration, notes } = req.body;

        if (!bookingId || !amenityId || !bookingDate || !bookingTime) {
            return res.status(400).json({
                success: false,
                message: 'Booking ID, amenity ID, date, and time are required'
            });
        }

        const result = await runQuery(
            `INSERT INTO amenity_bookings 
             (bookingId, amenityId, bookingDate, bookingTime, duration, notes, status)
             VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`,
            [bookingId, amenityId, bookingDate, bookingTime, duration || 60, notes || null]
        );

        res.status(201).json({
            success: true,
            message: 'Amenity booked successfully',
            bookingId: result.id
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to book amenity',
            error: error.message
        });
    }
};

module.exports = {
    getAmenities,
    getAmenityAvailability,
    bookAmenity
};
