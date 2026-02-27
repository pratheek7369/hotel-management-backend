# Hotel Management System - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Most endpoints require JWT token. Include in header:
```
Authorization: Bearer <token>
```

---

## 1. Authentication Endpoints

### 1.1 Staff Login
**POST** `/auth/staff/login`

Request:
```json
{
  "employeeId": "EMP001",
  "password": "password123"
}
```

Response (200 OK):
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "staff": {
    "id": 1,
    "employeeId": "EMP001",
    "name": "John Manager",
    "email": "john.manager@hotel.com",
    "role": "Manager",
    "department": "Front Office"
  }
}
```

### 1.2 Guest Registration
**POST** `/auth/guest/register`

Request:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "securePass123",
  "dateOfBirth": "1990-05-15"
}
```

Response (201 Created):
```json
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "guest": {
    "id": 4,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210"
  }
}
```

### 1.3 Guest Login
**POST** `/auth/guest/login`

Request:
```json
{
  "email": "alice@example.com",
  "password": "password123"
}
```

Response (200 OK):
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "guest": {
    "id": 1,
    "firstName": "Alice",
    "lastName": "Johnson",
    "email": "alice@example.com",
    "phone": "9876543220",
    "loyaltyPoints": 2500,
    "membershipTier": "Gold"
  }
}
```

---

## 2. Room Management Endpoints

### 2.1 Get All Rooms
**GET** `/rooms`

Query Parameters:
- `status`: available | occupied | maintenance | reserved
- `type`: Single | Double | Suite | Deluxe | Presidential
- `floor`: Floor number (1-3)
- `priceMin`: Minimum price
- `priceMax`: Maximum price

Response:
```json
{
  "success": true,
  "rooms": [
    {
      "id": 1,
      "roomNumber": "101",
      "roomTypeId": 1,
      "floor": 1,
      "status": "available",
      "viewType": "Garden View",
      "size": 200,
      "lastCleaned": "2026-02-27 06:02:29",
      "category": "Single",
      "basePrice": 2500,
      "maxOccupancy": 1,
      "amenities": "AC, WiFi, TV, Desk"
    }
  ]
}
```

### 2.2 Check Room Availability
**GET** `/rooms/availability`

Query Parameters:
- `checkIn`: Check-in date (YYYY-MM-DD) **Required**
- `checkOut`: Check-out date (YYYY-MM-DD) **Required**
- `guests`: Number of guests
- `roomType`: Optional room type filter

Response:
```json
{
  "success": true,
  "availableRooms": [
    {
      "roomNumber": "103",
      "type": "Double",
      "pricePerNight": 4000,
      "maxOccupancy": 2,
      "amenities": ["AC", "WiFi", "TV", "Double Bed", "Mini Bar"]
    }
  ]
}
```

### 2.3 Update Room Status
**PUT** `/rooms/:roomId/status`

Headers: Requires authentication (Manager/Receptionist role)

Request:
```json
{
  "status": "maintenance",
  "reason": "AC repair required",
  "expectedAvailableDate": "2026-03-25"
}
```

Response:
```json
{
  "success": true,
  "message": "Room status updated successfully"
}
```

---

## 3. Booking Endpoints

### 3.1 Create Booking
**POST** `/bookings/create`

Request:
```json
{
  "guestDetails": {
    "firstName": "Alice",
    "lastName": "Johnson",
    "email": "alice@example.com",
    "phone": "9876543210",
    "idType": "Passport",
    "idNumber": "P1234567"
  },
  "bookingDetails": {
    "checkInDate": "2026-03-10",
    "checkOutDate": "2026-03-15",
    "numberOfAdults": 2,
    "numberOfChildren": 1,
    "specialRequests": "High floor preferred"
  },
  "roomTypeId": 2
}
```

Response (201 Created):
```json
{
  "success": true,
  "message": "Booking created successfully",
  "booking": {
    "bookingId": "BK20260228ABC123",
    "status": "confirmed",
    "checkIn": "2026-03-10",
    "checkOut": "2026-03-15",
    "totalAmount": 20000,
    "advancePaid": 0,
    "balanceAmount": 20000
  }
}
```

### 3.2 Get All Bookings
**GET** `/bookings`

Headers: Requires authentication (Manager/Receptionist/Housekeeping role)

Query Parameters:
- `status`: upcoming | active | completed | cancelled
- `date`: Specific date (YYYY-MM-DD)
- `guestName`: Search by guest name

Response:
```json
{
  "success": true,
  "bookings": [
    {
      "id": 1,
      "bookingId": "BK20260228ABC123",
      "guestName": "Alice Johnson",
      "roomNumber": "103",
      "checkIn": "2026-03-10",
      "checkOut": "2026-03-15",
      "status": "confirmed",
      "bookingStatus": "upcoming",
      "totalAmount": 20000,
      "advancePaid": 0
    }
  ]
}
```

### 3.3 Process Check-In
**PUT** `/bookings/:bookingId/checkin`

Headers: Requires authentication (Receptionist/Manager role)

Request:
```json
{
  "roomNumber": "103",
  "numberOfGuests": {
    "adults": 2,
    "children": 1
  },
  "idVerified": true
}
```

Response:
```json
{
  "success": true,
  "message": "Check-in processed successfully"
}
```

### 3.4 Process Check-Out
**PUT** `/bookings/:bookingId/checkout`

Headers: Requires authentication (Receptionist/Manager role)

Response:
```json
{
  "success": true,
  "message": "Check-out processed successfully"
}
```

---

## 4. Guest Management Endpoints

### 4.1 Get Guest Details
**GET** `/guests/:guestId`

Headers: Requires authentication (Manager/Receptionist role)

Response:
```json
{
  "success": true,
  "guest": {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phone": "9876543220",
    "loyaltyPoints": 2500,
    "membershipTier": "Gold",
    "previousStays": 5,
    "totalSpent": 75000,
    "preferences": {
      "roomPreference": "High floor",
      "pillow": "Soft",
      "newspaper": "Times of India"
    },
    "currentBooking": {
      "roomNumber": "103",
      "checkIn": "2026-03-10",
      "checkOut": "2026-03-15"
    }
  }
}
```

### 4.2 Update Guest Preferences
**PUT** `/guests/:guestId/preferences`

Headers: Requires authentication

Request:
```json
{
  "roomPreference": "High floor",
  "pillow": "Firm",
  "newspaper": "Times of India",
  "breakfastType": "Continental",
  "dietaryRestrictions": "Vegetarian",
  "specialRequests": "Extra towels"
}
```

Response:
```json
{
  "success": true,
  "message": "Guest preferences updated successfully"
}
```

### 4.3 Get Guest History
**GET** `/guests/:guestId/history`

Headers: Requires authentication (Manager/Receptionist role)

Response:
```json
{
  "success": true,
  "stays": [
    {
      "bookingId": "BK20260228ABC123",
      "roomNumber": "103",
      "roomType": "Double",
      "checkInDate": "2026-03-10",
      "checkOutDate": "2026-03-15",
      "totalAmount": 20000
    }
  ]
}
```

---

## 5. Housekeeping Endpoints

### 5.1 Get Housekeeping Schedule
**GET** `/housekeeping/schedule`

Headers: Requires authentication (Housekeeping/Manager role)

Query Parameters:
- `date`: Specific date (YYYY-MM-DD)
- `floor`: Floor number
- `status`: pending | in-progress | completed

Response:
```json
{
  "success": true,
  "schedule": [
    {
      "id": 1,
      "roomNumber": "103",
      "type": "checkout-cleaning",
      "status": "pending",
      "priority": "high",
      "assignedTo": "Mike Staff",
      "scheduledTime": "11:00 AM",
      "specialInstructions": "Deep cleaning required"
    }
  ]
}
```

### 5.2 Create Housekeeping Request
**POST** `/housekeeping/request`

Headers: Requires authentication

Request:
```json
{
  "roomId": 1,
  "type": "regular",
  "items": ["Extra towels", "Toiletries refill"],
  "preferredTime": "14:00"
}
```

Response:
```json
{
  "success": true,
  "message": "Housekeeping request created successfully",
  "taskId": 5
}
```

### 5.3 Update Task Status
**PUT** `/housekeeping/:taskId/status`

Headers: Requires authentication (Housekeeping/Manager role)

Request:
```json
{
  "status": "completed",
  "completedAt": "2026-02-27T14:30:00Z",
  "notes": "Minibar restocked, extra towels provided"
}
```

Response:
```json
{
  "success": true,
  "message": "Task status updated successfully"
}
```

---

## 6. Restaurant/Room Service Endpoints

### 6.1 Get Menu Items
**GET** `/restaurant/menu`

Query Parameters:
- `category`: breakfast | lunch | dinner | beverages | snacks | dessert
- `available`: true/false
- `vegetarian`: true/false

Response:
```json
{
  "success": true,
  "menu": {
    "breakfast": [
      {
        "id": 1,
        "name": "Continental Breakfast",
        "description": "Toast, eggs, juice, coffee",
        "price": 450,
        "vegetarian": false,
        "available": true,
        "preparationTime": 20
      }
    ]
  }
}
```

### 6.2 Place Room Service Order
**POST** `/restaurant/order`

Headers: Requires authentication

Request:
```json
{
  "bookingId": 1,
  "roomId": 1,
  "items": [
    {
      "menuItemId": 1,
      "quantity": 2,
      "specialInstructions": "No onions"
    }
  ],
  "deliveryTime": "immediate"
}
```

Response:
```json
{
  "success": true,
  "message": "Order placed successfully",
  "order": {
    "orderId": "ORD20260227XYZ789",
    "roomId": 1,
    "totalAmount": 900,
    "estimatedDelivery": "30 minutes",
    "status": "pending"
  }
}
```

### 6.3 Get All Orders
**GET** `/restaurant/orders`

Headers: Requires authentication (Restaurant/Manager/Receptionist role)

Query Parameters:
- `status`: pending | confirmed | preparing | ready | delivered | cancelled

Response:
```json
{
  "success": true,
  "orders": [
    {
      "id": 1,
      "orderId": "ORD20260227XYZ789",
      "bookingId": 1,
      "roomId": 1,
      "totalAmount": 900,
      "status": "pending",
      "deliveryType": "immediate",
      "createdAt": "2026-02-27 14:00:00"
    }
  ]
}
```

### 6.4 Update Order Status
**PUT** `/restaurant/orders/:orderId/status`

Headers: Requires authentication (Restaurant/Manager role)

Request:
```json
{
  "status": "delivered"
}
```

Response:
```json
{
  "success": true,
  "message": "Order status updated successfully"
}
```

---

## 7. Billing Endpoints

### 7.1 Get Bill
**GET** `/bills/:bookingId`

Headers: Requires authentication

Response:
```json
{
  "success": true,
  "bill": {
    "billNumber": "BILL20260227ABC789",
    "bookingId": 1,
    "guestName": "Alice Johnson",
    "roomNumber": "103",
    "checkIn": "2026-03-10",
    "checkOut": "2026-03-15",
    "roomCharges": 20000,
    "restaurantCharges": 900,
    "additionalServices": 500,
    "subtotal": 21400,
    "cgst": 1926,
    "sgst": 1926,
    "totalAmount": 25252,
    "amountPaid": 5000,
    "balanceDue": 20252,
    "paymentStatus": "partial"
  }
}
```

### 7.2 Process Payment
**POST** `/bills/payment`

Headers: Requires authentication

Request:
```json
{
  "bookingId": 1,
  "amount": 20252,
  "paymentMethod": "card",
  "transactionId": "TXN20260227001"
}
```

Response:
```json
{
  "success": true,
  "message": "Payment processed successfully",
  "bill": {
    "totalAmount": 25252,
    "amountPaid": 25252,
    "balanceDue": 0,
    "paymentStatus": "paid"
  }
}
```

---

## 8. Inventory Endpoints

### 8.1 Get Inventory
**GET** `/inventory`

Headers: Requires authentication (Manager/Housekeeping role)

Query Parameters:
- `category`: linens | toiletries | minibar | maintenance | kitchen
- `lowStock`: true/false (shows items below reorder point)

Response:
```json
{
  "success": true,
  "inventory": [
    {
      "id": 1,
      "name": "Bath Towels",
      "category": "linens",
      "currentStock": 50,
      "reorderPoint": 100,
      "unit": "pieces",
      "status": "low",
      "supplier": "ABC Linens Ltd"
    }
  ]
}
```

### 8.2 Record Inventory Usage
**POST** `/inventory/usage`

Headers: Requires authentication (Housekeeping/Manager role)

Request:
```json
{
  "roomId": 1,
  "items": [
    {
      "itemId": 1,
      "quantity": 2,
      "reason": "Guest request"
    }
  ]
}
```

Response:
```json
{
  "success": true,
  "message": "Inventory usage recorded successfully"
}
```

### 8.3 Update Inventory
**PUT** `/inventory/:itemId`

Headers: Requires authentication (Manager role)

Request:
```json
{
  "currentStock": 150,
  "reorderPoint": 100,
  "reorderQuantity": 50
}
```

Response:
```json
{
  "success": true,
  "message": "Inventory updated successfully"
}
```

---

## 9. Service Requests Endpoints

### 9.1 Create Service Request
**POST** `/requests/create`

Headers: Requires authentication

Request:
```json
{
  "bookingId": 1,
  "roomId": 1,
  "type": "maintenance",
  "priority": "medium",
  "description": "AC not cooling properly",
  "preferredTime": "After 2 PM"
}
```

Response:
```json
{
  "success": true,
  "message": "Service request created successfully",
  "requestId": "REQ20260227MNO456"
}
```

### 9.2 Get Service Requests
**GET** `/requests`

Headers: Requires authentication (Manager/Maintenance/Receptionist role)

Query Parameters:
- `status`: open | in-progress | resolved | closed
- `roomId`: Filter by room
- `type`: maintenance | service | complaint

Response:
```json
{
  "success": true,
  "requests": [
    {
      "id": 1,
      "requestId": "REQ20260227MNO456",
      "bookingId": 1,
      "roomId": 1,
      "requestType": "maintenance",
      "priority": "medium",
      "description": "AC not cooling properly",
      "status": "open",
      "createdAt": "2026-02-27 14:00:00"
    }
  ]
}
```

### 9.3 Resolve Service Request
**PUT** `/requests/:requestId/resolve`

Headers: Requires authentication (Manager/Maintenance role)

Request:
```json
{
  "resolution": "AC filter cleaned and gas refilled",
  "resolvedBy": "Maintenance Team",
  "cost": 500
}
```

Response:
```json
{
  "success": true,
  "message": "Service request resolved successfully"
}
```

---

## 10. Amenities Endpoints

### 10.1 Get Amenities
**GET** `/amenities`

Query Parameters:
- `serviceType`: spa | gym | pool | conference

Response:
```json
{
  "success": true,
  "amenities": [
    {
      "id": 1,
      "name": "Swedish Massage",
      "description": "Relaxing full-body massage",
      "serviceType": "spa",
      "availabilityStart": "09:00",
      "availabilityEnd": "21:00",
      "pricePerUnit": 2000
    }
  ]
}
```

### 10.2 Check Amenity Availability
**GET** `/amenities/availability`

Query Parameters:
- `amenityId`: Amenity ID
- `date`: Date (YYYY-MM-DD)
- `serviceType`: Service type

Response:
```json
{
  "success": true,
  "amenities": [...],
  "slots": [
    {
      "time": "09:00 AM",
      "available": true,
      "therapist": "Available"
    }
  ]
}
```

### 10.3 Book Amenity
**POST** `/amenities/book`

Headers: Requires authentication

Request:
```json
{
  "bookingId": 1,
  "amenityId": 1,
  "bookingDate": "2026-03-12",
  "bookingTime": "10:00 AM",
  "duration": 60,
  "notes": "Evening preferred"
}
```

Response:
```json
{
  "success": true,
  "message": "Amenity booked successfully",
  "bookingId": 1
}
```

---

## 11. Reports Endpoints

### 11.1 Get Occupancy Report
**GET** `/reports/occupancy`

Headers: Requires authentication (Manager role)

Query Parameters:
- `startDate`: Start date (YYYY-MM-DD) **Required**
- `endDate`: End date (YYYY-MM-DD) **Required**

Response:
```json
{
  "success": true,
  "report": {
    "period": "2026-03-01 to 2026-03-31",
    "averageOccupancy": "78%",
    "totalRoomNights": 310,
    "occupiedRoomNights": 242,
    "totalRooms": 10,
    "dailyOccupancy": [
      {
        "date": "2026-03-01",
        "occupiedRooms": 8,
        "occupancy": "80%"
      }
    ]
  }
}
```

### 11.2 Get Revenue Report
**GET** `/reports/revenue`

Headers: Requires authentication (Manager role)

Query Parameters:
- `startDate`: Start date (YYYY-MM-DD) **Required**
- `endDate`: End date (YYYY-MM-DD) **Required**

Response:
```json
{
  "success": true,
  "report": {
    "period": "2026-03-01 to 2026-03-31",
    "roomRevenue": 500000,
    "restaurantRevenue": 50000,
    "totalRevenue": 550000,
    "averageDailyRevenue": 17741.94
  }
}
```

### 11.3 Get Staff Schedule
**GET** `/reports/staff`

Headers: Requires authentication (Manager role)

Query Parameters:
- `date`: Specific date
- `department`: Department filter

Response:
```json
{
  "success": true,
  "schedule": [
    {
      "employeeId": "EMP001",
      "name": "John Manager",
      "department": "Front Office",
      "role": "Manager",
      "shift": "06:00 - 14:00",
      "status": "active"
    }
  ]
}
```

---

## Error Responses

All endpoints return consistent error responses:

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid input - all required fields must be provided"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No authorization token provided"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions for this resource"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Duplicate entry - this record already exists"
}
```

### 422 Unprocessable Entity
```json
{
  "success": false,
  "message": "Business logic violation - e.g., room already booked"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Sample Test Data

**Staff Credentials:**
- Employee ID: EMP001 | Password: password123 (Manager)
- Employee ID: EMP002 | Password: password123 (Receptionist)
- Employee ID: EMP003 | Password: password123 (Housekeeping)
- Employee ID: EMP004 | Password: password123 (Restaurant)
- Employee ID: EMP005 | Password: password123 (Maintenance)

**Guest Credentials:**
- Email: alice@example.com | Password: password123 (Gold Tier)
- Email: bob@example.com | Password: password123 (Silver Tier)
- Email: carol@example.com | Password: password123 (Bronze Tier)

**Sample Room IDs:**
- Single: Room 101-102 | Double: Room 103-104 | Suite: Room 201-202
- Deluxe: Room 105-106 | Presidential: Room 301

---

## Rate Limiting & Best Practices

- No rate limiting currently implemented
- For production, implement rate limiting: 100 requests per minute per IP
- Always include JWT token in Authorization header for protected endpoints
- Use appropriate HTTP methods (GET for reading, POST for creating, PUT for updating)
- Handle pagination when fetching lists (to be implemented)

---

## Webhook Support (Future)

Planned webhooks for:
- Room availability changes
- Booking confirmations
- Payment completions
- Service request status changes
