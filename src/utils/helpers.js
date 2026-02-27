const crypto = require('crypto');

const generateBookingId = () => {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const randomStr = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `BK${dateStr}${randomStr}`;
};

const generateOrderId = () => {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const randomStr = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `ORD${dateStr}${randomStr}`;
};

const generateBillNumber = () => {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const randomStr = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `BILL${dateStr}${randomStr}`;
};

const generateRequestId = () => {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const randomStr = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `REQ${dateStr}${randomStr}`;
};

const formatDateTime = (date) => {
    return new Date(date).toISOString();
};

const formatDateOnly = (date) => {
    return new Date(date).toISOString().split('T')[0];
};

const calculateNights = (checkInDate, checkOutDate) => {
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const diffTime = Math.abs(checkOut - checkIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

const calculateAge = (dateOfBirth) => {
    const ageDiff = Date.now() - new Date(dateOfBirth).getTime();
    const ageDate = new Date(ageDiff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
};

const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const isValidPhone = (phone) => {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone.replace(/[^\d]/g, ''));
};

const parseQueryDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? null : date;
};

module.exports = {
    generateBookingId,
    generateOrderId,
    generateBillNumber,
    generateRequestId,
    formatDateTime,
    formatDateOnly,
    calculateNights,
    calculateAge,
    isValidEmail,
    isValidPhone,
    parseQueryDate
};
