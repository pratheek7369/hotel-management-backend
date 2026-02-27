const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/staff/login
router.post('/staff/login', authController.staffLogin);

// POST /api/auth/guest/register
router.post('/guest/register', authController.guestRegister);

// POST /api/auth/guest/login
router.post('/guest/login', authController.guestLogin);

module.exports = router;
