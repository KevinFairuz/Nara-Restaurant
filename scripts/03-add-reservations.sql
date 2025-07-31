-- Add reservations table
CREATE TABLE IF NOT EXISTS reservations (
    id SERIAL PRIMARY KEY,
    table_id INTEGER REFERENCES tables(id),
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    reservation_date DATE NOT NULL,
    reservation_time TIME NOT NULL,
    party_size INTEGER NOT NULL,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'seated', 'completed', 'cancelled', 'no_show')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add some sample reservations
INSERT INTO reservations (table_id, customer_name, customer_phone, reservation_date, reservation_time, party_size, notes) VALUES
(1, 'John Smith', '+62812345678', CURRENT_DATE, '19:00:00', 4, 'Birthday celebration'),
(2, 'Jane Doe', '+62823456789', CURRENT_DATE, '20:00:00', 2, 'Anniversary dinner'),
(3, 'Bob Wilson', '+62834567890', CURRENT_DATE + INTERVAL '1 day', '18:30:00', 6, 'Business meeting');
