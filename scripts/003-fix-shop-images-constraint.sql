-- Fix shop_images table to allow multiple images per barber profile
-- Drop the unique constraint that's preventing multiple images

ALTER TABLE shop_images DROP CONSTRAINT IF EXISTS unique_barber_profile;

-- Add an index for better query performance (non-unique)
CREATE INDEX IF NOT EXISTS idx_shop_images_barber_profile_id ON shop_images(barber_profile_id);
