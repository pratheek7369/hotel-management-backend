const { runQuery, getRow, getAll } = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const staffLogin = async (req, res) => {
    try {
        const { employeeId, password } = req.body;

        if (!employeeId || !password) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID and password are required'
            });
        }

        const staff = await getRow('SELECT * FROM staff WHERE employeeId = ?', [employeeId]);

        if (!staff) {
            return res.status(401).json({
                success: false,
                message: 'Invalid employee ID or password'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, staff.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid employee ID or password'
            });
        }

        const token = jwt.sign(
            {
                id: staff.id,
                employeeId: staff.employeeId,
                role: staff.role,
                type: 'staff'
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            staff: {
                id: staff.id,
                employeeId: staff.employeeId,
                name: `${staff.firstName} ${staff.lastName}`,
                email: staff.email,
                role: staff.role,
                department: staff.department
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

const guestRegister = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            password,
            dateOfBirth
        } = req.body;

        if (!firstName || !lastName || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided'
            });
        }

        const existingGuest = await getRow(
            'SELECT id FROM guests WHERE email = ? OR phone = ?',
            [email, phone]
        );

        if (existingGuest) {
            return res.status(409).json({
                success: false,
                message: 'Email or phone already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await runQuery(
            `INSERT INTO guests (firstName, lastName, email, phone, password, dateOfBirth)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [firstName, lastName, email, phone, hashedPassword, dateOfBirth || null]
        );

        const token = jwt.sign(
            {
                id: result.id,
                email: email,
                type: 'guest'
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            guest: {
                id: result.id,
                firstName,
                lastName,
                email,
                phone
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

const guestLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const guest = await getRow('SELECT * FROM guests WHERE email = ?', [email]);

        if (!guest) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, guest.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                id: guest.id,
                email: guest.email,
                type: 'guest'
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            guest: {
                id: guest.id,
                firstName: guest.firstName,
                lastName: guest.lastName,
                email: guest.email,
                phone: guest.phone,
                loyaltyPoints: guest.loyaltyPoints,
                membershipTier: guest.membershipTier
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

module.exports = {
    staffLogin,
    guestRegister,
    guestLogin
};
