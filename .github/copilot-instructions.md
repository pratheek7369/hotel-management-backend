## Copilot Instructions for Hotel Management System Backend

This is a Node.js/Express-based REST API for a comprehensive hotel management system.

### Project Overview

- **Type**: Node.js Backend API
- **Framework**: Express.js
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens)
- **Key Features**: Room booking, guest management, staff operations, housekeeping, billing, inventory

### Setup Requirements

1. Install dependencies: `npm install`
2. Initialize database: `npm run db:init`
3. Start server: `npm start` or `npm run dev` (development)
4. Database location: `./database/hotel-management.db`

### File Structure

- `src/app.js` - Express application setup
- `src/config/database.js` - Database connection and utilities
- `src/controllers/` - Request handlers for business logic
- `src/routes/` - API endpoint definitions
- `src/middleware/` - Authentication, validation, error handling
- `src/utils/` - Helper functions for pricing, availability, etc.
- `database/schema.sql` - Database schema definition
- `database/seeds.sql` - Seed data for testing
- `.env` - Environment variables (create if missing)

### Environment Setup

Create `.env` file with:
```
PORT=3000
NODE_ENV=development
DATABASE_PATH=./database/hotel-management.db
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### Key Implementation Details

#### Authentication
- Staff login: POST `/api/auth/staff/login` (employeeId + password)
- Guest register: POST `/api/auth/guest/register`
- Guest login: POST `/api/auth/guest/login`
- JWT tokens valid for 7 days
- Passwords hashed with bcryptjs

#### Role-based Access
- Manager: Full system access
- Receptionist: Booking & check-in/out
- Housekeeping: Status updates
- Restaurant: Order management
- Maintenance: Maintenance requests

#### Database Schema
12+ tables including: staff, guests, rooms, bookings, housekeeping, orders, bills, inventory, amenities, service_requests, audit_logs

#### Key Features
- Room availability checking (prevents double-booking)
- Automatic room assignment for bookings
- Check-in/check-out processing
- Pricing calculations with taxes
- Guest loyalty tracking
- Comprehensive audit logging

### Common Tasks

**Adding a new endpoint:**
1. Create controller method in `src/controllers/` directory
2. Create/update route in `src/routes/` with proper middleware
3. Register route in `src/app.js`

**Adding database fields:**
1. Modify `database/schema.sql`
2. Run `npm run db:init` to recreate database

**Common function locations:**
- Pricing: `src/utils/pricing.js`
- Room Availability: `src/utils/availability.js`
- ID Generation: `src/utils/helpers.js`
- Database Queries: `src/config/database.js`

### Notes for Development

- All database queries use parameterized queries (prevents SQL injection)
- Error handling middleware catches and formats all errors
- Audit logging tracks important operations
- CORS and Helmet enabled for security
- Optional authentication on public endpoints (e.g., /api/rooms)

### Testing

Use Postman or cURL to test endpoints. Sample credentials:
- Staff: EMP001 / password123
- Guest: alice@example.com / password123

### Dependencies

- express: Web framework
- sqlite3: Database
- jsonwebtoken: JWT auth
- bcryptjs: Password hashing
- dotenv: Environment variables
- cors: Cross-origin requests
- helmet: Security headers
- express-validator: Input validation (optional)
- nodemon: Dev auto-reload
