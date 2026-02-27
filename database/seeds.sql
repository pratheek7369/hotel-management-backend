-- Seed Data for Hotel Management System

-- Insert Room Types
INSERT INTO room_types (category, basePrice, maxOccupancy, amenities, description) VALUES
('Single', 2500, 1, 'AC, WiFi, TV, Desk', 'Single room with basic amenities'),
('Double', 4000, 2, 'AC, WiFi, TV, Double Bed, Mini Bar', 'Comfortable double room'),
('Suite', 6000, 4, 'AC, WiFi, TV, Suite Setup, Mini Bar, Work Area', 'Spacious suite with separate living area'),
('Deluxe', 5000, 3, 'AC, WiFi, TV, Mini Bar, Balcony, Sea View', 'Premium room with extra amenities'),
('Presidential', 15000, 5, 'AC, WiFi, TV, Mini Bar, Jacuzzi, Terrace, Butler Service', 'Luxury presidential suite');

-- Insert Staff Members
INSERT INTO staff (employeeId, firstName, lastName, email, phone, password, role, department, shiftStart, shiftEnd, status) VALUES
('EMP001', 'John', 'Manager', 'john.manager@hotel.com', '9876543210', '$2a$10$qBzDXxrrmzSM3.w4A/4l5OAItWp0iCf29bReAsAoTuw42KVMwqqxS', 'Manager', 'Front Office', '06:00', '14:00', 'active'),
('EMP002', 'Sarah', 'Receptionist', 'sarah.receptionist@hotel.com', '9876543211', '$2a$10$qBzDXxrrmzSM3.w4A/4l5OAItWp0iCf29bReAsAoTuw42KVMwqqxS', 'Receptionist', 'Front Office', '08:00', '16:00', 'active'),
('EMP003', 'Mike', 'Housekeeping', 'mike.housekeeping@hotel.com', '9876543212', '$2a$10$qBzDXxrrmzSM3.w4A/4l5OAItWp0iCf29bReAsAoTuw42KVMwqqxS', 'Housekeeping', 'Housekeeping', '07:00', '15:00', 'active'),
('EMP004', 'Emma', 'Restaurant', 'emma.restaurant@hotel.com', '9876543213', '$2a$10$qBzDXxrrmzSM3.w4A/4l5OAItWp0iCf29bReAsAoTuw42KVMwqqxS', 'Restaurant', 'Restaurant', '10:00', '22:00', 'active'),
('EMP005', 'David', 'Maintenance', 'david.maintenance@hotel.com', '9876543214', '$2a$10$qBzDXxrrmzSM3.w4A/4l5OAItWp0iCf29bReAsAoTuw42KVMwqqxS', 'Maintenance', 'Maintenance', '08:00', '17:00', 'active');

-- Insert Rooms
INSERT INTO rooms (roomNumber, roomTypeId, floor, status, viewType, size, lastCleaned) VALUES
('101', 1, 1, 'available', 'Garden View', 200, datetime('now')),
('102', 1, 1, 'available', 'Garden View', 200, datetime('now')),
('103', 2, 1, 'available', 'Park View', 300, datetime('now')),
('104', 2, 1, 'occupied', 'Park View', 300, datetime('now', '-2 days')),
('105', 4, 2, 'available', 'Sea View', 350, datetime('now')),
('106', 4, 2, 'maintenance', 'Sea View', 350, datetime('now', '-5 days')),
('201', 3, 2, 'available', 'City View', 450, datetime('now')),
('202', 3, 2, 'available', 'City View', 450, datetime('now')),
('301', 5, 3, 'available', 'Panoramic View', 600, datetime('now'));

-- Insert Guests
INSERT INTO guests (firstName, lastName, email, phone, password, dateOfBirth, idType, idNumber, loyaltyPoints, membershipTier, previousStays, totalSpent) VALUES
('Alice', 'Johnson', 'alice@example.com', '9876543220', '$2a$10$qBzDXxrrmzSM3.w4A/4l5OAItWp0iCf29bReAsAoTuw42KVMwqqxS', '1990-05-15', 'Passport', 'P1234567', 2500, 'Gold', 5, 75000),
('Bob', 'Smith', 'bob@example.com', '9876543221', '$2a$10$qBzDXxrrmzSM3.w4A/4l5OAItWp0iCf29bReAsAoTuw42KVMwqqxS', '1985-10-20', 'Aadhar', 'AAAA1234567890AB', 1200, 'Silver', 3, 45000),
('Carol', 'White', 'carol@example.com', '9876543222', '$2a$10$qBzDXxrrmzSM3.w4A/4l5OAItWp0iCf29bReAsAoTuw42KVMwqqxS', '1992-03-12', 'PAN', 'ABCPW1234K', 800, 'Bronze', 1, 15000);

-- Insert Menu Items
INSERT INTO menu_items (name, description, category, price, vegetarian, available, preparationTime) VALUES
('Continental Breakfast', 'Toast, eggs, juice, coffee', 'breakfast', 450, 0, 1, 20),
('Vegetarian Breakfast', 'Pancakes, fruits, coffee', 'breakfast', 400, 1, 1, 25),
('Grilled Chicken Sandwich', 'Sandwich with grilled chicken and salad', 'lunch', 550, 0, 1, 15),
('Vegetable Biryanis', 'Aromatic biryani with mixed vegetables', 'lunch', 400, 1, 1, 30),
('Garlic Naan with Butter', 'Traditional Indian bread', 'dinner', 120, 1, 1, 5),
('Fish Tikka', 'Spiced fish tikka', 'dinner', 650, 0, 1, 20),
('Coca Cola', 'Soft drink', 'beverages', 150, 1, 1, 0),
('Fresh Orange Juice', 'Freshly squeezed orange juice', 'beverages', 200, 1, 1, 5),
('Chocolate Cake', 'Delicious chocolate cake', 'dessert', 300, 1, 1, 10),
('Ice Cream', 'Vanilla or chocolate ice cream', 'dessert', 250, 1, 1, 0);

-- Insert Inventory Items
INSERT INTO inventory_items (name, category, currentStock, reorderPoint, reorderQuantity, unit, supplier, unitCost) VALUES
('Bath Towels', 'linens', 150, 100, 50, 'pieces', 'ABC Linens Ltd', 200),
('Bed Sheets', 'linens', 200, 100, 60, 'pieces', 'ABC Linens Ltd', 300),
('Pillow', 'linens', 80, 50, 30, 'pieces', 'ABC Linens Ltd', 400),
('Shampoo', 'toiletries', 100, 50, 50, 'bottles', 'Beauty Supplies Inc', 50),
('Soap', 'toiletries', 150, 100, 100, 'boxes', 'Beauty Supplies Inc', 20),
('Toothpaste', 'toiletries', 120, 80, 50, 'tubes', 'Beauty Supplies Inc', 40),
('Water Bottles', 'minibar', 300, 200, 150, 'pieces', 'Beverage Co', 10),
('Snack Packs', 'minibar', 100, 80, 50, 'units', 'Snack Suppliers', 50),
('Light Bulbs', 'maintenance', 50, 30, 25, 'pieces', 'Electrical Supplies', 100),
('Cleaning Solution', 'maintenance', 20, 15, 10, 'liters', 'Cleaning Supplies Ltd', 200);

-- Insert Amenities
INSERT INTO amenities (name, description, serviceType, availabilityStart, availabilityEnd, pricePerUnit) VALUES
('Swedish Massage', 'Relaxing full-body massage', 'spa', '09:00', '21:00', 2000),
('Facial Treatment', 'Complete facial care', 'spa', '09:00', '19:00', 1500),
('Gym Access', 'Full gym facility access', 'gym', '06:00', '22:00', 500),
('Swimming Pool', 'Olympic-size swimming pool', 'pool', '07:00', '20:00', 1000),
('Conference Room', 'Large conference facility', 'conference', '08:00', '22:00', 5000);
