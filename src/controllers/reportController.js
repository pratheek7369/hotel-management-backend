const { getAll, getRow } = require('../config/database');

const getOccupancyReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const totalRooms = await getRow(
            'SELECT COUNT(*) as count FROM rooms'
        );

        const occupiedRoomNights = await getRow(
            `SELECT COUNT(*) as count FROM bookings
             WHERE checkInDate >= ? AND checkOutDate <= ?
             AND status IN ('confirmed', 'checked_in', 'checked_out')`,
            [startDate, endDate]
        );

        const daysDifference = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
        const totalRoomNights = totalRooms.count * daysDifference;
        const occupancyPercentage = ((occupiedRoomNights.count / totalRoomNights) * 100).toFixed(2);

        const dailyOccupancy = await getAll(
            `SELECT DATE(b.checkInDate) as date, COUNT(*) as occupiedRooms
             FROM bookings b
             WHERE b.checkInDate >= ? AND b.checkOutDate <= ?
             AND b.status IN ('confirmed', 'checked_in', 'checked_out')
             GROUP BY DATE(b.checkInDate)
             ORDER BY DATE(b.checkInDate)`,
            [startDate, endDate]
        );

        res.json({
            success: true,
            report: {
                period: `${startDate} to ${endDate}`,
                averageOccupancy: `${occupancyPercentage}%`,
                totalRoomNights,
                occupiedRoomNights: occupiedRoomNights.count,
                totalRooms: totalRooms.count,
                dailyOccupancy: dailyOccupancy.map(d => ({
                    date: d.date,
                    occupiedRooms: d.occupiedRooms,
                    occupancy: `${((d.occupiedRooms / totalRooms.count) * 100).toFixed(2)}%`
                }))
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate occupancy report',
            error: error.message
        });
    }
};

const getRevenueReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Start date and end date are required'
            });
        }

        const roomRevenue = await getRow(
            `SELECT SUM(b.totalAmount) as total FROM bookings b
             WHERE b.checkInDate >= ? AND b.checkOutDate <= ?
             AND b.status IN ('confirmed', 'checked_in', 'checked_out')`,
            [startDate, endDate]
        );

        const restaurantRevenue = await getRow(
            `SELECT SUM(o.totalAmount) as total FROM orders o
             WHERE o.createdAt >= ? AND o.createdAt <= ?
             AND o.status = 'delivered'`,
            [startDate, endDate]
        );

        const totalRevenue = (roomRevenue.total || 0) + (restaurantRevenue.total || 0);

        res.json({
            success: true,
            report: {
                period: `${startDate} to ${endDate}`,
                roomRevenue: roomRevenue.total || 0,
                restaurantRevenue: restaurantRevenue.total || 0,
                totalRevenue,
                averageDailyRevenue: (totalRevenue / ((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24))).toFixed(2)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to generate revenue report',
            error: error.message
        });
    }
};

const getStaffSchedule = async (req, res) => {
    try {
        const { date, department } = req.query;

        let query = 'SELECT * FROM staff WHERE 1=1';
        const params = [];

        if (department) {
            query += ' AND department = ?';
            params.push(department);
        }

        if (date) {
            query += ' AND status = "active"';
        }

        query += ' ORDER BY department, firstName';

        const staff = await getAll(query, params);

        res.json({
            success: true,
            schedule: staff.map(s => ({
                employeeId: s.employeeId,
                name: `${s.firstName} ${s.lastName}`,
                department: s.department,
                role: s.role,
                shift: `${s.shiftStart} - ${s.shiftEnd}`,
                status: s.status
            }))
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch staff schedule',
            error: error.message
        });
    }
};

module.exports = {
    getOccupancyReport,
    getRevenueReport,
    getStaffSchedule
};
