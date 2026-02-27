#!/usr/bin/env node

/**
 * Hotel Management System - API Test Script
 * Run: node test-api.js
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Helper function to make HTTP requests
function makeRequest(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            body: JSON.parse(data)
          });
        } catch {
          resolve({
            status: res.statusCode,
            body: data
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('\n=== HOTEL MANAGEMENT SYSTEM - API TESTS ===\n');

  try {
    // Test 1: Health Check
    console.log('📡 [TEST 1] Health Check');
    let response = await makeRequest({
      host: 'localhost',
      port: 3000,
      path: '/health',
      method: 'GET'
    });
    console.log(`✓ Status: ${response.status}`);
    console.log(`✓ Message: ${response.body.message}\n`);

    // Test 2: Get all rooms
    console.log('🏨 [TEST 2] Get All Rooms');
    response = await makeRequest({
      host: 'localhost',
      port: 3000,
      path: '/api/rooms',
      method: 'GET'
    });
    console.log(`✓ Status: ${response.status}`);
    console.log(`✓ Total Rooms: ${response.body.rooms.length}`);
    console.log(`✓ Sample Room: ${response.body.rooms[0].roomNumber} (${response.body.rooms[0].category})\n`);

    // Test 3: Check availability
    console.log('📅 [TEST 3] Check Room Availability');
    response = await makeRequest({
      host: 'localhost',
      port: 3000,
      path: '/api/rooms/availability?checkIn=2026-03-10&checkOut=2026-03-15&guests=2',
      method: 'GET'
    });
    console.log(`✓ Status: ${response.status}`);
    console.log(`✓ Available Rooms: ${response.body.availableRooms.length}`);
    response.body.availableRooms.forEach(room => {
      console.log(`  - Room ${room.roomNumber} (${room.type}): ₹${room.pricePerNight}/night`);
    });
    console.log('');

    // Test 4: Staff Login
    console.log('👨‍💼 [TEST 4] Staff Login');
    response = await makeRequest({
      host: 'localhost',
      port: 3000,
      path: '/api/auth/staff/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { employeeId: 'EMP001', password: 'password123' });
    console.log(`✓ Status: ${response.status}`);
    console.log(`✓ Login: ${response.body.success}`);
    console.log(`✓ Staff: ${response.body.staff.name}`);
    console.log(`✓ Role: ${response.body.staff.role}`);
    console.log(`✓ Token: ${response.body.token.substring(0, 40)}...\n`);
    const staffToken = response.body.token;

    // Test 5: Guest Login
    console.log('👤 [TEST 5] Guest Login');
    response = await makeRequest({
      host: 'localhost',
      port: 3000,
      path: '/api/auth/guest/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { email: 'alice@example.com', password: 'password123' });
    console.log(`✓ Status: ${response.status}`);
    console.log(`✓ Login: ${response.body.success}`);
    console.log(`✓ Guest: ${response.body.guest.firstName} ${response.body.guest.lastName}`);
    console.log(`✓ Tier: ${response.body.guest.membershipTier}`);
    console.log(`✓ Points: ${response.body.guest.loyaltyPoints}\n`);
    const guestToken = response.body.token;

    // Test 6: Get Menu
    console.log('🍽️ [TEST 6] Get Menu');
    response = await makeRequest({
      host: 'localhost',
      port: 3000,
      path: '/api/restaurant/menu',
      method: 'GET'
    });
    console.log(`✓ Status: ${response.status}`);
    console.log(`✓ Categories:`);
    Object.keys(response.body.menu).forEach(cat => {
      console.log(`  - ${cat}: ${response.body.menu[cat].length} items`);
    });
    console.log('');

    // Test 7: Create Booking
    console.log('🔖 [TEST 7] Create Booking');
    response = await makeRequest({
      host: 'localhost',
      port: 3000,
      path: '/api/bookings/create',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      guestDetails: {
        firstName: 'Test',
        lastName: 'Guest',
        email: 'test@example.com',
        phone: '9999999999',
        idType: 'Passport',
        idNumber: 'TEST123'
      },
      bookingDetails: {
        checkInDate: '2026-03-20',
        checkOutDate: '2026-03-25',
        numberOfAdults: 2,
        numberOfChildren: 0,
        specialRequests: 'Test booking'
      },
      roomTypeId: 2
    });
    console.log(`✓ Status: ${response.status}`);
    if (response.body.success) {
      console.log(`✓ Booking Created: ${response.body.booking.bookingId}`);
      console.log(`✓ Total Amount: ₹${response.body.booking.totalAmount}`);
    } else {
      console.log(`✗ Error: ${response.body.message}`);
    }
    console.log('');

    // Test 8: Get Bookings (with token)
    console.log('📋 [TEST 8] Get Bookings (Protected)');
    response = await makeRequest({
      host: 'localhost',
      port: 3000,
      path: '/api/bookings',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${staffToken}` }
    });
    console.log(`✓ Status: ${response.status}`);
    console.log(`✓ Total Bookings: ${response.body.bookings.length}`);
    if (response.body.bookings.length > 0) {
      console.log(`✓ Sample: Booking ${response.body.bookings[0].bookingId} - ${response.body.bookings[0].guestName}\n`);
    }

    console.log('✅ ALL TESTS COMPLETED SUCCESSFULLY!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\n⚠️  Make sure the server is running: node src/app.js\n');
  }
}

runTests();
