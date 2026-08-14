-- Phase 2 Migration - Add audit fields, role, status enums, and new entities
-- This migration updates existing schema and adds new tables for Cart, CartItem, OrderItem, RefreshToken

-- Add audit fields and role to users table
ALTER TABLE users
ADD COLUMN role VARCHAR(50) NOT NULL DEFAULT 'BUYER' AFTER location,
ADD COLUMN enabled BOOLEAN NOT NULL DEFAULT TRUE AFTER role,
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER enabled,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
ADD INDEX idx_role (role),
ADD INDEX idx_enabled (enabled);

-- Add audit fields to categories table
ALTER TABLE categories
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER description,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Update books table - add new fields and rename price to msrp
ALTER TABLE books
ADD COLUMN publication_year INT AFTER category_id,
ADD COLUMN language VARCHAR(50) AFTER publication_year,
ADD COLUMN page_count INT AFTER language,
ADD COLUMN msrp DECIMAL(10, 2) AFTER description,
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER page_count,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Update listings table - add new fields and audit
ALTER TABLE listings
ADD COLUMN quantity INT NOT NULL DEFAULT 1 AFTER available,
ADD COLUMN condition VARCHAR(50) NOT NULL DEFAULT 'USED_GOOD' AFTER quantity,
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER condition,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
ADD INDEX idx_condition (condition);

-- Update listing_images table - add new fields
ALTER TABLE listing_images
ADD COLUMN public_id VARCHAR(255) AFTER url,
ADD COLUMN sort_order INT NOT NULL DEFAULT 0 AFTER public_id,
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER sort_order,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Update favorites table - add audit fields
ALTER TABLE favorites
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER listing_id,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Update reviews table - add audit fields
ALTER TABLE reviews
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER comment,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Normalize orders table - restructure to support multiple items per order
ALTER TABLE orders
DROP FOREIGN KEY orders_ibfk_2,
DROP COLUMN listing_id,
DROP COLUMN quantity,
DROP COLUMN status,
DROP COLUMN created_at,
ADD COLUMN total_amount DECIMAL(12, 2) NOT NULL AFTER user_id,
ADD COLUMN status VARCHAR(50) NOT NULL DEFAULT 'PENDING' AFTER total_amount,
ADD COLUMN order_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER status,
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER order_date,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
ADD INDEX idx_status (status),
ADD INDEX idx_order_date (order_date);

-- Drop and recreate order_items table with updated structure
DROP TABLE IF EXISTS order_items;

CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    listing_id BIGINT,
    quantity INT NOT NULL,
    price_at_purchase DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE SET NULL,
    INDEX idx_order (order_id),
    INDEX idx_listing (listing_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Update messages table - add audit fields and is_read
ALTER TABLE messages
ADD COLUMN is_read BOOLEAN NOT NULL DEFAULT FALSE AFTER content,
ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER is_read,
ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
ADD INDEX idx_is_read (is_read),
ADD INDEX idx_created_at (created_at);

-- Add indexes for User sent/received messages
ALTER TABLE messages
ADD INDEX idx_sender_date (sender_id, created_at),
ADD INDEX idx_receiver_date (receiver_id, created_at);

-- Create index for unique user email if not exists (for auth)
ALTER TABLE users
ADD UNIQUE INDEX uk_email (email) IF NOT EXISTS;
