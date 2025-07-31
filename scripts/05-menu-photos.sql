-- Add photo column to menu_items table
ALTER TABLE menu_items ADD COLUMN photo_url TEXT;

-- Create table for multiple photos per menu item (optional for future)
CREATE TABLE menu_photos (
    id SERIAL PRIMARY KEY,
    menu_item_id INTEGER REFERENCES menu_items(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Update existing menu items with sample photos
UPDATE menu_items SET photo_url = '/placeholder.svg?height=200&width=300' WHERE name LIKE '%Nasi Goreng%';
UPDATE menu_items SET photo_url = '/placeholder.svg?height=200&width=300' WHERE name LIKE '%Ayam Bakar%';
UPDATE menu_items SET photo_url = '/placeholder.svg?height=200&width=300' WHERE name LIKE '%Es Teh%';
UPDATE menu_items SET photo_url = '/placeholder.svg?height=200&width=300' WHERE name LIKE '%Gado%';
UPDATE menu_items SET photo_url = '/placeholder.svg?height=200&width=300' WHERE name LIKE '%Soto%';
