-- Add parent_id column for version management
-- This allows tracking re-evaluations of the same material

ALTER TABLE public.corrections 
ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.corrections(id) ON DELETE SET NULL;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_corrections_parent_id ON public.corrections(parent_id);

-- Add version number column (optional, for easier tracking)
ALTER TABLE public.corrections 
ADD COLUMN IF NOT EXISTS version integer DEFAULT 1;
