const { runQuery, getRow, getAll } = require('../config/database');
const { checkRoomAvailability } = require('../utils/availability');
const { generateBookingId, calculateNights } = require('../utils/helpers');
const { calculateTotalPrice, calculateBillTotal, calculateLoyaltyPoints } = require('../utils/pricing');
const bcrypt = require('bcryptjs');

const createBooking = async (req, res) => {
    try {
        const {
            guestDetails,
            bookingDetails,
            roomTypeId
        } = req.body;

        if (!guestDetails || !bookingDetails || !roomTypeId) {
            return res.status(400).json({
                success: false,
                message: 'Guest details, booking details, and room type are required'
            });
        }

        // Check if guest exists or register new guest
        let guest = await getRow(
            'SELECT id FROM guests WHERE email = ?',
            [guestDetails.email]
        );

        if (!guest) {
            const hashedPassword = await bcrypt.hash(guestDetails.password || 'temp123', 10);
            const result = await runQuery(
                `INSERT INTO guests (firstName, lastName, email, phone, password, idType, idNumber)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [guestDetails.firstName, guestDetails.lastName, guestDetails.email,
                 guestDetails.phone, hashedPassword, guestDetails.idType, guestDetails.idNumber]
            );
            guest = { id: result.id };
        }

        // Find available room
        const availableRoom = await getRow(
            `SELECT r.id FROM rooms r
             WHERE r.roomTypeId = ?
             AND r.status IN ('available', 'reserved')
             AND r.id NOT IN (
                SELECT roomId FROM bookings
                WHERE status IN ('confirmed', 'checked_in')
                AND NOT (checkOutDate <= ? OR checkInDate >= ?)
             )
             LIMIT 1`,
            [roomTypeId, bookingDetails.checkInDate, bookingDetails.checkOutDate]
        );

        if (!availableRoom) {
            return res.status(409).json({
                success: false,
                message: 'No available rooms of this type for the selected dates'
            });
        }

        // Get room type details for pricing
        const roomType = await getRow(
            'SELECT basePrice FROM room_types WHERE id = ?',
            [roomTypeId]
        );

        // Calculate total amount
        const nights = calculateNights(bookingDetails.checkInDate, bookingDetails.checkOutDate);
        const totalAmount = calculateTotalPrice(roomType.basePrice, nights);

        // Create booking
        const bookingId = generateBookingId();
        const result = await runQuery(
            `INSERT INTO bookings (bookingId, guestId, roomId, checkInDate, checkOutDate, 
                                   numberOfAdults, numberOfChildren, status, bookingStatus,
                                   specialRequests, totalAmount)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', 'upcoming', ?, ?)`,
            [bookingId, guest.id, availableRoom.id, bookingDetails.checkInDate,
             bookingDetails.checkOutDate, bookingDetails.numberOfAdults,
             bookingDetails.numberOfChildren || 0, bookingDetails.specialRequests || null,
             totalAmount]
        );

        // Update room status
        await runQuery(
            'UPDATE rooms SET status = ? WHERE id = ?',
            ['reserved', availableRoom.id]
        );

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            booking: {
                bookingId,
                status: 'confirmed',
                checkIn: bookingDetails.checkInDate,
                checkOut: bookingDetails.checkOutDate,
                totalAmount,
                advancePaid: 0,
                balanceAmount: totalAmount
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create booking',
            error: error.message
        });
    }
};

const getBookings = async (req, res) => {
    try {
        const { status, date, guestName } = req.query;

        let query = `
            SELECT b.*, g.firstName, g.lastName, r.roomNumber
            FROM bookings b
            JOIN guests g ON b.guestId = g.id
            JOIN rooms r ON b.roomId = r.id
            WHERE 1=1
        `;

        const params = [];

        if (status) {
            query += ' AND b.bookingStatus = ?';
            params.push(status);
        }

        if (date) {
            query += ' AND DATE(b.checkInDate) = ?';
            params.push(date);
        }

        if (guestName) {
            query += ' AND (g.firstName LIKE ? OR g.lastName LIKE ?)';
            params.push(`%${guestName}%`, `%${guestName}%`);
        }

        query += ' ORDER BY b.checkInDate DESC';

        const bookings = await getAll(query, params);

        res.json({
            success: true,
            bookings: bookings || []
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bookings',
            error: error.message
        });
    }
};

const processCheckIn = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { roomNumber, numberOfGuests, idVerified } = req.body;

        const booking = await getRow(
            'SELECT * FROM bookings WHERE id = ?',
            [bookingId]
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        await runQuery(
            `UPDATE bookings SET status = 'checked_in', bookingStatus = 'active', 
                               actualCheckInTime = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [bookingId]
        );

        await runQuery(
            'UPDATE rooms SET status = ? WHERE id = ?',
            ['occupied', booking.roomId]
        );

        res.json({
            success: true,
            message: 'Check-in processed successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to process check-in',
            error: error.message
        });
    }
};

const processCheckOut = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const booking = await getRow(
            'SELECT * FROM bookings WHERE id = ?',
            [bookingId]
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        await runQuery(
            `UPDATE bookings SET status = 'checked_out', bookingStatus = 'completed', 
                               actualCheckOutTime = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [bookingId]
        );

        await runQuery(
            'UPDATE rooms SET status = ? WHERE id = ?',
            ['available', booking.roomId]
        );

        res.json({
            success: true,
            message: 'Check-out processed successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to process check-out',
            error: error.message
        });
    }
};

module.exports = {
    createBooking,
    getBookings,
    processCheckIn,
    processCheckOut
};
