-- Add target_image_url column to corrections table
-- This stores the URL of the image being analyzed (from "1. 素材アップロード")
-- Different from original_material_url which is for Before/After comparison

ALTER TABLE public.corrections 
ADD COLUMN IF NOT EXISTS target_image_url text;

-- Update existing rows to copy uploaded_image_url to target_image_url if needed
-- (This is safe to run even if the column already exists)
UPDATE public.corrections 
SET target_image_url = uploaded_image_url 
WHERE target_image_url IS NULL AND uploaded_image_url IS NOT NULL;
