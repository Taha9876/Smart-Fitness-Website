-- ============================================
-- Run this in Supabase SQL Editor
-- Creates the recommendations table (if it doesn't exist)
-- ============================================

-- Create the recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  doctor_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  description TEXT,
  type TEXT DEFAULT 'diet' CHECK (type IN ('diet', 'exercise', 'lifestyle')),
  recommendation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Policies: user and doctor can see, doctor can insert
CREATE POLICY "Users can view own recommendations" ON recommendations FOR SELECT USING (auth.uid() = user_id OR auth.uid() = doctor_id);
CREATE POLICY "Doctors can insert recommendations" ON recommendations FOR INSERT WITH CHECK (auth.uid() = doctor_id);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE recommendations;
