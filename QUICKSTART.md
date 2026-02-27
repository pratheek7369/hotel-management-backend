# Quick Start Guide - Hotel Management System Backend

## Installation & Setup

### Step 1: Install Dependencies
```bash
cd hotel-management-backend
npm install
```

### Step 2: Initialize Database
```bash
npm run db:init
```

This will:
- Create SQLite database
- Initialize all 12+ entity tables
- Load sample seed data

### Step 3: Start Development Server
```bash
npm run dev
# OR
npm start
```

Server will run on: `http://localhost:3000`

---

## Verify Installation

### Test Health Endpoint
```bash
curl http://localhost:3000/health
```

Expected Response:
```json
{"success": true, "message": "Server is running"}
```

---

## Testing API Endpoints

### 1. Staff Login
```bash
curl -X POST http://localhost:3000/api/auth/staff/login \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "EMP001",
    "password": "password123"
  }'
```

Copy the returned `token` for authenticated requests.

### 2. Guest Login
```bash
curl -X POST http://localhost:3000/api/auth/guest/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "password123"
  }'
```

### 3. Get All Rooms (No Auth Required)
```bash
curl http://localhost:3000/api/rooms
```

### 4. Check Room Availability
```bash
curl "http://localhost:3000/api/rooms/availability?checkIn=2026-03-10&checkOut=2026-03-15&guests=2"
```

### 5. Using JWT Token in Authenticated Requests
```bash
curl -X GET http://localhost:3000/api/bookings \
  -H "Authorization: Bearer <your-token-here>"
```

### 6. Create a Booking
```bash
curl -X POST http://localhost:3000/api/bookings/create \
  -H "Content-Type: application/json" \
  -d '{
    "guestDetails": {
      "firstName": "Jane",
      "lastName": "Doe",
      "email": "jane.doe@example.com",
      "phone": "9876543215",
      "idType": "Passport",
      "idNumber": "P9876543"
    },
    "bookingDetails": {
      "checkInDate": "2026-03-10",
      "checkOutDate": "2026-03-15",
      "numberOfAdults": 2,
      "numberOfChildren": 0,
      "specialRequests": "High floor preferred"
    },
    "roomTypeId": 2
  }'
```

### 7. Get Menu Items
```bash
curl "http://localhost:3000/api/restaurant/menu?category=breakfast"
```

### 8. Place Room Service Order
```bash
curl -X POST http://localhost:3000/api/restaurant/order \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token-here>" \
  -d '{
    "bookingId": 1,
    "roomId": 1,
    "items": [
      {
        "menuItemId": 1,
        "quantity": 2,
        "specialInstructions": "No sugar in coffee"
      }
    ],
    "deliveryTime": "immediate"
  }'
```

---

## Sample Credentials

### Staff Accounts (Password: password123)
| Employee ID | Name | Role | Department |
|------------|------|------|-----------|
| EMP001 | John Manager | Manager | Front Office |
| EMP002 | Sarah Receptionist | Receptionist | Front Office |
| EMP003 | Mike Housekeeping | Housekeeping | Housekeeping |
| EMP004 | Emma Restaurant | Restaurant | Restaurant |
| EMP005 | David Maintenance | Maintenance | Maintenance |

### Guest Accounts (Password: password123)
| Email | Name | Tier | Loyalty Points |
|-------|------|------|----------------|
| alice@example.com | Alice Johnson | Gold | 2500 |
| bob@example.com | Bob Smith | Silver | 1200 |
| carol@example.com | Carol White | Bronze | 800 |

### Sample Rooms
| Room # | Type | Floor | Price/Night | Occupancy |
|--------|------|-------|------------|-----------|
| 101-102 | Single | 1 | ₹2,500 | 1 |
| 103-104 | Double | 1 | ₹4,000 | 2 |
| 105-106 | Deluxe | 2 | ₹5,000 | 3 |
| 201-202 | Suite | 2 | ₹6,000 | 4 |
| 301 | Presidential | 3 | ₹15,000 | 5 |

---

## Project Structure

```
hotel-management-backend/
├── src/
│   ├── app.js                 # Main Express app
│   ├── config/
│   │   └── database.js        # Database utilities
│   ├── controllers/           # Request handlers
│   │   ├── authController.js
│   │   ├── roomController.js
│   │   ├── bookingController.js
│   │   ├── guestController.js
│   │   ├── housekeepingController.js
│   │   ├── restaurantController.js
│   │   ├── billingController.js
│   │   ├── inventoryController.js
│   │   ├── serviceController.js
│   │   ├── amenityController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication
│   │   ├── roleCheck.js       # Role-based access
│   │   ├── errorHandler.js    # Error handling
│   │   └── audit.js           # Audit logging
│   ├── routes/                # All API routes
│   └── utils/                 # Helper functions
├── database/
│   ├── schema.sql             # Database design
│   ├── seeds.sql              # Sample data
│   ├── init.js                # Initialization script
│   └── hotel-management.db    # SQLite database
├── .env                       # Environment config
├── package.json               # Dependencies
├── README.md                  # Project documentation
└── API_DOCUMENTATION.md       # API reference
```

---

## Environment Setup (.env)

```
PORT=3000
NODE_ENV=development
DATABASE_PATH=./database/hotel-management.db
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
```

For production, change:
- `JWT_SECRET`: Use a strong random key
- `NODE_ENV`: Set to "production"
- `DATABASE_PATH`: Update for production database

---

## Key Features Implemented

✅ **Authentication & Authorization**
- Staff login with JWT tokens
- Guest registration and login
- Role-based access control (5 roles)
- Token expiration (7 days)

✅ **Room Management**
- View all rooms with filters
- Check room availability
- Prevent double-booking
- Update room status

✅ **Booking System**
- Create bookings with guest details
- Automatic room assignment
- Check-in/check-out processing
- Track booking status
- Guest history

✅ **Guest Management**
- Guest profile viewing
- Preference management
- Loyalty program integration
- Stay history

✅ **Housekeeping**
- Schedule management
- Task assignment
- Status tracking
- Inventory tracking

✅ **Restaurant/Room Service**
- Menu management
- Order placement
- Order status tracking
- Delivery management

✅ **Billing**
- Automatic bill generation
- Tax calculations (18% GST)
- Payment processing
- Payment tracking

✅ **Inventory Management**
- Stock tracking
- Low stock alerts
- Usage recording
- Supplier management

✅ **Service Requests**
- Issue reporting
- Priority assignment
- Resolution tracking
- Cost management

✅ **Amenities**
- Spa, gym, pool bookings
- Availability checking
- Duration-based pricing

✅ **Reporting**
- Occupancy reports
- Revenue analytics
- Staff schedules

---

## Database Schema

### Core Tables
1. **staff** - Employee information and authentication
2. **guests** - Guest profiles and preferences
3. **rooms** - Room inventory and status
4. **room_types** - Room categories and pricing
5. **bookings** - Reservation details
6. **guest_preferences** - Special guest preferences

### Operations Tables
7. **housekeeping_tasks** - Cleaning schedules
8. **orders** - Room service orders
9. **menu_items** - Restaurant menu
10. **order_items** - Order line items

### Financial & Supply
11. **bills** - Guest billing
12. **payments** - Payment records
13. **inventory_items** - Stock management
14. **inventory_usage** - Usage tracking

### Service & Amenities
15. **service_requests** - Maintenance/complaint tracking
16. **amenities** - Spa, gym, pool facilities
17. **amenity_bookings** - Amenity reservations

### Audit & Logging
18. **audit_logs** - System activity tracking

---

## Common Commands

### Development
```bash
npm run dev        # Start with auto-reload (nodemon)
npm start          # Start server
npm test           # Run tests (when added)
npm run db:init    # Reset database
```

### Database Management
```bash
# View database (requires sqlite3 CLI)
sqlite3 database/hotel-management.db
.tables
.schema
SELECT * FROM rooms;
```

---

## Troubleshooting

### Issue: Port 3000 already in use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9   # macOS/Linux
netstat -ano | findstr :3000    # Windows
```

### Issue: Database locked
```bash
# Delete database and reinitialize
rm database/hotel-management.db
npm run db:init
```

### Issue: Password authentication failing
```bash
# Verify password hash with bcryptjs
node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('password123', 10))"
```

---

## Next Steps

1. **Deploy to Production**
   - Use process manager (PM2)
   - Enable HTTPS
   - Configure production database
   - Set up environment variables

2. **Add Tests**
   - Unit tests for utilities
   - Integration tests for API endpoints
   - Use Jest or Mocha

3. **Performance Optimization**
   - Add caching (Redis)
   - Database query optimization
   - Implement pagination
   - Add request logging

4. **Additional Features**
   - Email notifications
   - SMS alerts
   - Mobile app API
   - Advanced analytics dashboard
   - Multi-property support
   - Payment gateway integration

5. **Security Enhancements**
   - Rate limiting
   - API key management
   - Two-factor authentication
   - Data encryption
   - CORS configuration

---

## Support & Documentation

- **Full API Documentation**: See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Project Details**: See [README.md](./README.md)
- **Database Design**: See [database/schema.sql](./database/schema.sql)
- **Seed Data**: See [database/seeds.sql](./database/seeds.sql)

---

## License

ISC
