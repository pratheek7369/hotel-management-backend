const { getAll, getRow } = require('../config/database');

const TAX_RATE = 0.18; // 18% tax (CGST + SGST)

const calculateTotalPrice = (basePrice, numberOfNights, occupancyRate = 1) => {
    const adjustedPrice = basePrice * occupancyRate;
    return adjustedPrice * numberOfNights;
};

const calculateTaxes = (amount) => {
    const tax = amount * TAX_RATE;
    return {
        cgst: tax / 2,
        sgst: tax / 2,
        totalTax: tax
    };
};

const calculateBillTotal = (roomCharges, restaurantCharges, additionalServices = 0) => {
    const subtotal = roomCharges + restaurantCharges + additionalServices;
    const { cgst, sgst } = calculateTaxes(subtotal);
    const totalAmount = subtotal + cgst + sgst;

    return {
        subtotal,
        cgst,
        sgst,
        totalAmount
    };
};

const getDynamicPricing = (basePrice, occupancyPercentage) => {
    // Dynamic pricing based on occupancy
    if (occupancyPercentage > 80) {
        return basePrice * 1.2; // 20% increase for high occupancy
    } else if (occupancyPercentage > 60) {
        return basePrice * 1.1; // 10% increase for moderate occupancy
    } else if (occupancyPercentage < 30) {
        return basePrice * 0.8; // 20% decrease for low occupancy
    }
    return basePrice;
};

const calculateLoyaltyPoints = (amount, membershipTier) => {
    const basePoints = Math.floor(amount / 10); // 1 point per 10 rupees
    const multipliers = {
        'Bronze': 1,
        'Silver': 1.25,
        'Gold': 1.5,
        'Platinum': 2
    };

    return Math.floor(basePoints * (multipliers[membershipTier] || 1));
};

module.exports = {
    calculateTotalPrice,
    calculateTaxes,
    calculateBillTotal,
    getDynamicPricing,
    calculateLoyaltyPoints,
    TAX_RATE
};
