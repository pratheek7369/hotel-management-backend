-- Database Schema for Hotel Management System

-- Staff Table
CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employeeId TEXT UNIQUE NOT NULL,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Manager', 'Receptionist', 'Housekeeping', 'Restaurant', 'Maintenance', 'Admin')),
    department TEXT NOT NULL,
    shiftStart TEXT,
    shiftEnd TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Guests Table
CREATE TABLE IF NOT EXISTS guests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    password TEXT NOT NULL,
    dateOfBirth DATE,
    idType TEXT CHECK (idType IN ('Passport', 'Aadhar', 'PAN', 'Driving License')),
    idNumber TEXT UNIQUE,
    loyaltyPoints INTEGER DEFAULT 0,
    membershipTier TEXT DEFAULT 'Bronze' CHECK (membershipTier IN ('Bronze', 'Silver', 'Gold', 'Platinum')),
    previousStays INTEGER DEFAULT 0,
    totalSpent DECIMAL(12, 2) DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Guest Preferences Table
CREATE TABLE IF NOT EXISTS guest_preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guestId INTEGER NOT NULL,
    roomPreference TEXT,
    pillow TEXT,
    newspaper TEXT,
    breakfastType TEXT,
    dietaryRestrictions TEXT,
    specialRequests TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (guestId) REFERENCES guests(id) ON DELETE CASCADE
);

-- Room Types Table
CREATE TABLE IF NOT EXISTS room_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT UNIQUE NOT NULL CHECK (category IN ('Single', 'Double', 'Suite', 'Deluxe', 'Presidential')),
    basePrice DECIMAL(10, 2) NOT NULL,
    maxOccupancy INTEGER NOT NULL,
    amenities TEXT,
    description TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Rooms Table
CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    roomNumber TEXT UNIQUE NOT NULL,
    roomTypeId INTEGER NOT NULL,
    floor INTEGER NOT NULL,
    status TEXT DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance', 'reserved')),
    viewType TEXT,
    size INTEGER,
    lastCleaned DATETIME,
    cleaningNotes TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (roomTypeId) REFERENCES room_types(id) ON DELETE RESTRICT
);

-- Bookings/Reservations Table
CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bookingId TEXT UNIQUE NOT NULL,
    guestId INTEGER NOT NULL,
    roomId INTEGER NOT NULL,
    checkInDate DATE NOT NULL,
    checkOutDate DATE NOT NULL,
    numberOfAdults INTEGER NOT NULL,
    numberOfChildren INTEGER DEFAULT 0,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
    bookingStatus TEXT DEFAULT 'upcoming' CHECK (bookingStatus IN ('upcoming', 'active', 'completed')),
    specialRequests TEXT,
    actualCheckInTime DATETIME,
    actualCheckOutTime DATETIME,
    totalAmount DECIMAL(12, 2) NOT NULL,
    advancePaid DECIMAL(12, 2) DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (guestId) REFERENCES guests(id) ON DELETE RESTRICT,
    FOREIGN KEY (roomId) REFERENCES rooms(id) ON DELETE RESTRICT
);

-- Housekeeping Tasks Table
CREATE TABLE IF NOT EXISTS housekeeping_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    roomId INTEGER NOT NULL,
    taskType TEXT NOT NULL CHECK (taskType IN ('checkout-cleaning', 'regular', 'deep', 'urgent')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    assignedTo INTEGER,
    scheduledTime TIME,
    completedAt DATETIME,
    specialInstructions TEXT,
    notes TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (roomId) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (assignedTo) REFERENCES staff(id) ON DELETE SET NULL
);

-- Restaurant Menu Items Table
CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('breakfast', 'lunch', 'dinner', 'beverages', 'snacks', 'dessert')),
    price DECIMAL(10, 2) NOT NULL,
    vegetarian BOOLEAN DEFAULT 0,
    available BOOLEAN DEFAULT 1,
    preparationTime INTEGER,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Room Service Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderId TEXT UNIQUE NOT NULL,
    bookingId INTEGER NOT NULL,
    roomId INTEGER NOT NULL,
    totalAmount DECIMAL(12, 2) NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled')),
    deliveryType TEXT DEFAULT 'immediate' CHECK (deliveryType IN ('immediate', 'scheduled')),
    scheduledDeliveryTime DATETIME,
    actualDeliveryTime DATETIME,
    specialInstructions TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bookingId) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (roomId) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderId INTEGER NOT NULL,
    menuItemId INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unitPrice DECIMAL(10, 2) NOT NULL,
    specialInstructions TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menuItemId) REFERENCES menu_items(id) ON DELETE RESTRICT
);

-- Bills/Invoices Table
CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    billNumber TEXT UNIQUE NOT NULL,
    bookingId INTEGER NOT NULL,
    roomCharges DECIMAL(12, 2) DEFAULT 0,
    restaurantCharges DECIMAL(12, 2) DEFAULT 0,
    additionalServices DECIMAL(12, 2) DEFAULT 0,
    subtotal DECIMAL(12, 2) NOT NULL,
    cgst DECIMAL(12, 2) DEFAULT 0,
    sgst DECIMAL(12, 2) DEFAULT 0,
    totalAmount DECIMAL(12, 2) NOT NULL,
    amountPaid DECIMAL(12, 2) DEFAULT 0,
    balanceDue DECIMAL(12, 2) NOT NULL,
    paymentStatus TEXT DEFAULT 'pending' CHECK (paymentStatus IN ('pending', 'partial', 'paid')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bookingId) REFERENCES bookings(id) ON DELETE RESTRICT
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    billId INTEGER NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    paymentMethod TEXT NOT NULL CHECK (paymentMethod IN ('cash', 'card', 'check', 'transfer')),
    transactionId TEXT,
    paymentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (billId) REFERENCES bills(id) ON DELETE CASCADE
);

-- Inventory Items Table
CREATE TABLE IF NOT EXISTS inventory_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('linens', 'toiletries', 'minibar', 'maintenance', 'kitchen')),
    currentStock INTEGER NOT NULL,
    reorderPoint INTEGER NOT NULL,
    reorderQuantity INTEGER,
    unit TEXT NOT NULL,
    supplier TEXT,
    unitCost DECIMAL(10, 2),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Inventory Usage Tracking Table
CREATE TABLE IF NOT EXISTS inventory_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    inventoryItemId INTEGER NOT NULL,
    roomId INTEGER,
    quantity INTEGER NOT NULL,
    reason TEXT,
    usedBy INTEGER,
    usedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inventoryItemId) REFERENCES inventory_items(id) ON DELETE RESTRICT,
    FOREIGN KEY (roomId) REFERENCES rooms(id) ON DELETE SET NULL,
    FOREIGN KEY (usedBy) REFERENCES staff(id) ON DELETE SET NULL
);

-- Service Requests/Complaints Table
CREATE TABLE IF NOT EXISTS service_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requestId TEXT UNIQUE NOT NULL,
    bookingId INTEGER NOT NULL,
    roomId INTEGER NOT NULL,
    requestType TEXT NOT NULL CHECK (requestType IN ('maintenance', 'service', 'complaint')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    description TEXT NOT NULL,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in-progress', 'resolved', 'closed')),
    assignedTo INTEGER,
    preferredTime TEXT,
    resolution TEXT,
    resolvedBy INTEGER,
    cost DECIMAL(10, 2) DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolvedAt DATETIME,
    FOREIGN KEY (bookingId) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (roomId) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (assignedTo) REFERENCES staff(id) ON DELETE SET NULL,
    FOREIGN KEY (resolvedBy) REFERENCES staff(id) ON DELETE SET NULL
);

-- Amenities Table
CREATE TABLE IF NOT EXISTS amenities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    serviceType TEXT NOT NULL CHECK (serviceType IN ('spa', 'gym', 'pool', 'conference')),
    availabilityStart TIME,
    availabilityEnd TIME,
    pricePerUnit DECIMAL(10, 2),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Amenity Bookings Table
CREATE TABLE IF NOT EXISTS amenity_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bookingId INTEGER NOT NULL,
    amenityId INTEGER NOT NULL,
    bookingDate DATE NOT NULL,
    bookingTime TIME NOT NULL,
    duration INTEGER,
    quantity INTEGER DEFAULT 1,
    notes TEXT,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bookingId) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (amenityId) REFERENCES amenities(id) ON DELETE RESTRICT
);

-- Audit Log Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    entityType TEXT NOT NULL,
    entityId INTEGER,
    performedBy INTEGER,
    oldValues TEXT,
    newValues TEXT,
    details TEXT,
    ipAddress TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (performedBy) REFERENCES staff(id) ON DELETE SET NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_bookings_guestId ON bookings(guestId);
CREATE INDEX IF NOT EXISTS idx_bookings_roomId ON bookings(roomId);
CREATE INDEX IF NOT EXISTS idx_bookings_checkInDate ON bookings(checkInDate);
CREATE INDEX IF NOT EXISTS idx_bookings_checkOutDate ON bookings(checkOutDate);
CREATE INDEX IF NOT EXISTS idx_rooms_roomTypeId ON rooms(roomTypeId);
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_orders_bookingId ON orders(bookingId);
CREATE INDEX IF NOT EXISTS idx_housekeeping_roomId ON housekeeping_tasks(roomId);
CREATE INDEX IF NOT EXISTS idx_housekeeping_status ON housekeeping_tasks(status);
CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory_items(category);
CREATE INDEX IF NOT EXISTS idx_service_requests_roomId ON service_requests(roomId);
CREATE INDEX IF NOT EXISTS idx_bills_bookingId ON bills(bookingId);
