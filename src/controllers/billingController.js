const { runQuery, getRow, getAll } = require('../config/database');
const { calculateBillTotal } = require('../utils/pricing');
const { generateBillNumber } = require('../utils/helpers');

const getBill = async (req, res) => {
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

        let bill = await getRow(
            'SELECT * FROM bills WHERE bookingId = ?',
            [bookingId]
        );

        if (!bill) {
            // Create bill if doesn't exist
            const { subtotal, cgst, sgst, totalAmount } = calculateBillTotal(
                booking.totalAmount,
                0,
                0
            );

            const billNumber = generateBillNumber();
            const result = await runQuery(
                `INSERT INTO bills (billNumber, bookingId, roomCharges, restaurantCharges, 
                                   subtotal, cgst, sgst, totalAmount, balanceDue)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [billNumber, bookingId, booking.totalAmount, 0, subtotal, cgst, sgst, totalAmount, totalAmount]
            );

            bill = await getRow('SELECT * FROM bills WHERE id = ?', [result.id]);
        }

        // Get associated orders/charges
        const orders = await getAll(
            'SELECT totalAmount FROM orders WHERE bookingId = ? AND status = "delivered"',
            [bookingId]
        );

        const guest = await getRow(
            'SELECT firstName, lastName FROM guests WHERE id = ?',
            [booking.guestId]
        );

        const room = await getRow(
            'SELECT roomNumber FROM rooms WHERE id = ?',
            [booking.roomId]
        );

        res.json({
            success: true,
            bill: {
                billNumber: bill.billNumber,
                bookingId: booking.id,
                guestName: `${guest.firstName} ${guest.lastName}`,
                roomNumber: room.roomNumber,
                checkIn: booking.checkInDate,
                checkOut: booking.checkOutDate,
                roomCharges: bill.roomCharges,
                restaurantCharges: bill.restaurantCharges,
                additionalServices: bill.additionalServices || 0,
                subtotal: bill.subtotal,
                cgst: bill.cgst,
                sgst: bill.sgst,
                totalAmount: bill.totalAmount,
                amountPaid: bill.amountPaid,
                balanceDue: bill.balanceDue,
                paymentStatus: bill.paymentStatus
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bill',
            error: error.message
        });
    }
};

const processPayment = async (req, res) => {
    try {
        const { bookingId, amount, paymentMethod, transactionId } = req.body;

        const bill = await getRow(
            'SELECT * FROM bills WHERE bookingId = ?',
            [bookingId]
        );

        if (!bill) {
            return res.status(404).json({
                success: false,
                message: 'Bill not found'
            });
        }

        // Record payment
        await runQuery(
            `INSERT INTO payments (billId, amount, paymentMethod, transactionId)
             VALUES (?, ?, ?, ?)`,
            [bill.id, amount, paymentMethod, transactionId || null]
        );

        // Update bill
        const newAmountPaid = bill.amountPaid + amount;
        const newBalanceDue = bill.totalAmount - newAmountPaid;
        const paymentStatus = newBalanceDue <= 0 ? 'paid' : (newAmountPaid > 0 ? 'partial' : 'pending');

        await runQuery(
            `UPDATE bills SET amountPaid = ?, balanceDue = ?, paymentStatus = ?, updatedAt = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [newAmountPaid, Math.max(0, newBalanceDue), paymentStatus, bill.id]
        );

        res.json({
            success: true,
            message: 'Payment processed successfully',
            bill: {
                totalAmount: bill.totalAmount,
                amountPaid: newAmountPaid,
                balanceDue: Math.max(0, newBalanceDue),
                paymentStatus
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to process payment',
            error: error.message
        });
    }
};

module.exports = {
    getBill,
    processPayment
};
