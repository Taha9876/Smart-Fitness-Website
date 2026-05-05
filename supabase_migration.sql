-- =============================================
-- HealthTrack Database Migration (FIXED)
-- Run this SQL in your Supabase Dashboard > SQL Editor
-- =============================================

-- 1. Add missing columns to recommendations table
ALTER TABLE recommendations 
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS doctor_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS title TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'diet';

-- Ensure appointments table has required columns too
ALTER TABLE appointments 
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES profiles(id),
  ADD COLUMN IF NOT EXISTS doctor_id UUID REFERENCES profiles(id);

-- 2. Fix RLS policies for recommendations table
DROP POLICY IF EXISTS "Doctors can insert recommendations" ON recommendations;
DROP POLICY IF EXISTS "Doctors can view their recommendations" ON recommendations;
DROP POLICY IF EXISTS "Users can view their recommendations" ON recommendations;
DROP POLICY IF EXISTS "Anyone can read recommendations" ON recommendations;
DROP POLICY IF EXISTS "Doctors can create recommendations" ON recommendations;

ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Doctors can insert recommendations (simplified - no role check)
CREATE POLICY "Doctors can insert recommendations"
  ON recommendations FOR INSERT
  WITH CHECK (auth.uid() = doctor_id);

-- Doctors can view recommendations they sent
CREATE POLICY "Doctors can view their recommendations"
  ON recommendations FOR SELECT
  USING (auth.uid() = doctor_id);

-- Users can view recommendations sent to them
CREATE POLICY "Users can view their recommendations"
  ON recommendations FOR SELECT
  USING (auth.uid() = user_id);

-- 3. Fix RLS policies for appointments table
DROP POLICY IF EXISTS "Users can insert appointments" ON appointments;
DROP POLICY IF EXISTS "Users can view their appointments" ON appointments;
DROP POLICY IF EXISTS "Doctors can view their appointments" ON appointments;
DROP POLICY IF EXISTS "Doctors can update appointments" ON appointments;
DROP POLICY IF EXISTS "Anyone can read appointments" ON appointments;

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Users can book appointments
CREATE POLICY "Users can insert appointments"
  ON appointments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can view their own appointments
CREATE POLICY "Users can view their appointments"
  ON appointments FOR SELECT
  USING (auth.uid() = user_id);

-- Doctors can view appointments assigned to them
CREATE POLICY "Doctors can view their appointments"
  ON appointments FOR SELECT
  USING (auth.uid() = doctor_id);

-- Doctors can update appointment status (approve/reject)
CREATE POLICY "Doctors can update appointments"
  ON appointments FOR UPDATE
  USING (auth.uid() = doctor_id)
  WITH CHECK (auth.uid() = doctor_id);

-- 4. Create and configure messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES profiles(id) NOT NULL,
  receiver_id UUID REFERENCES profiles(id) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

DROP POLICY IF EXISTS "Users can send messages" ON messages;
DROP POLICY IF EXISTS "Users can read their messages" ON messages;

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Users can send messages
CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- Users can read messages they sent or received
CREATE POLICY "Users can read their messages"
  ON messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- 5. Ensure profiles table has proper RLS
DROP POLICY IF EXISTS "Anyone can read profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can read profiles
CREATE POLICY "Anyone can read profiles"
  ON profiles FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
