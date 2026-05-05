-- Fix: Remove broken recursive policy and add safe admin policies
-- Run this in Supabase SQL Editor

-- STEP 1: Drop the broken recursive policy on profiles
DROP POLICY IF EXISTS "Admins can do anything on profiles" ON profiles;

-- STEP 2: Ensure users can always read/update their own profile
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile" ON profiles
FOR SELECT USING (id = auth.uid());

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
FOR UPDATE USING (id = auth.uid());

-- STEP 3: Admin policies using JWT metadata (no recursion!)
-- This reads role from auth token, NOT from profiles table
DROP POLICY IF EXISTS "Admins read all profiles" ON profiles;
CREATE POLICY "Admins read all profiles" ON profiles
FOR SELECT USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);

DROP POLICY IF EXISTS "Admins update all profiles" ON profiles;
CREATE POLICY "Admins update all profiles" ON profiles
FOR UPDATE USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);

DROP POLICY IF EXISTS "Admins delete profiles" ON profiles;
CREATE POLICY "Admins delete profiles" ON profiles
FOR DELETE USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);

DROP POLICY IF EXISTS "Admins insert profiles" ON profiles;
CREATE POLICY "Admins insert profiles" ON profiles
FOR INSERT WITH CHECK (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  OR id = auth.uid()
);

-- Doctors can read profiles of their patients (for chat, appointments)
DROP POLICY IF EXISTS "Doctors read patient profiles" ON profiles;
CREATE POLICY "Doctors read patient profiles" ON profiles
FOR SELECT USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'doctor'
);

-- STEP 4: Admin policies for other tables (these are safe - no recursion)
DROP POLICY IF EXISTS "Admins full access weight_logs" ON weight_logs;
CREATE POLICY "Admins full access weight_logs" ON weight_logs
FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins full access exercises" ON exercises;
CREATE POLICY "Admins full access exercises" ON exercises
FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins full access water_intake" ON water_intake;
CREATE POLICY "Admins full access water_intake" ON water_intake
FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins full access meals" ON meals;
CREATE POLICY "Admins full access meals" ON meals
FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins full access appointments" ON appointments;
CREATE POLICY "Admins full access appointments" ON appointments
FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins full access messages" ON messages;
CREATE POLICY "Admins full access messages" ON messages
FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins full access recommendations" ON recommendations;
CREATE POLICY "Admins full access recommendations" ON recommendations
FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Fix: handle_new_user should use ON CONFLICT to prevent duplicate profile errors
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  )
  ON CONFLICT (id) DO UPDATE SET
    name = COALESCE(EXCLUDED.name, profiles.name),
    email = COALESCE(EXCLUDED.email, profiles.email),
    role = COALESCE(EXCLUDED.role, profiles.role);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable realtime for appointments (full row data for old/new comparison)
ALTER TABLE appointments REPLICA IDENTITY FULL;
