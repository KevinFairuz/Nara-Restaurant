-- Insert sample data

-- Insert tables
INSERT INTO tables (table_number, capacity, status) VALUES
('T001', 4, 'available'),
('T002', 2, 'available'),
('T003', 6, 'available'),
('T004', 4, 'occupied'),
('T005', 8, 'available') ON CONFLICT (table_number) DO NOTHING;

-- Insert menu items
INSERT INTO menu_items (name, description, price, category, stock, ingredients) VALUES
('Nasi Goreng', 'Fried rice with vegetables and egg', 25000, 'Main Course', 50, 'Rice, Egg, Vegetables, Spices'),
('Ayam Bakar', 'Grilled chicken with spices', 35000, 'Main Course', 20, 'Chicken, Spices, Herbs'),
('Es Teh Manis', 'Sweet iced tea', 8000, 'Beverage', 100, 'Tea, Sugar, Ice'),
('Gado-gado', 'Indonesian salad with peanut sauce', 20000, 'Appetizer', 30, 'Vegetables, Peanut Sauce'),
('Soto Ayam', 'Indonesian chicken soup', 28000, 'Main Course', 25, 'Chicken, Broth, Noodles, Herbs') ON CONFLICT (name) DO NOTHING;

-- Insert sample users
INSERT INTO users (username, password_hash, role, full_name) VALUES
('admin', '$2a$10$example', 'admin', 'Administrator'),
('waiter1', '$2a$10$example', 'waiter', 'John Doe'),
('cook1', '$2a$10$example', 'cook', 'Jane Smith'),
('cashier1', '$2a$10$example', 'cashier', 'Bob Johnson') ON CONFLICT (username) DO NOTHING;
