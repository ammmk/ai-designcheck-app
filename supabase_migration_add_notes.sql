-- Create correction_notes table for human feedback
CREATE TABLE IF NOT EXISTS correction_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  correction_id uuid REFERENCES corrections(id) ON DELETE CASCADE,
  note_text text NOT NULL,
  category text, -- AI-generated category
  author_name text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX idx_correction_notes_correction_id ON correction_notes(correction_id);
CREATE INDEX idx_correction_notes_category ON correction_notes(category);

-- Enable RLS
ALTER TABLE correction_notes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Enable read access for all users" ON correction_notes
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for all users" ON correction_notes
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all users" ON correction_notes
  FOR UPDATE USING (true);

CREATE POLICY "Enable delete for all users" ON correction_notes
  FOR DELETE USING (true);
