-- ============================================================
-- APPOINTMENT EMAIL NOTIFICATIONS
-- Uses Supabase's built-in pg_net extension to call Resend API
-- directly from PostgreSQL. No Edge Functions or Docker needed!
-- ============================================================
--
-- SETUP:
-- 1. Sign up at https://resend.com (free tier = 100 emails/day)
-- 2. Get your API key from Resend Dashboard
-- 3. Replace 're_aeegB4b4_NBLshGvVtCeSKDVyqp3ZuDtX' below with your actual key
-- 4. Run this entire script in Supabase SQL Editor
--    (Dashboard → SQL Editor → New Query → Paste & Run)
--
-- IMPORTANT: After running, your app will automatically send emails
-- when appointments are booked or their status changes!
-- ============================================================

-- Step 1: Enable pg_net extension (Supabase has this built-in)
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Step 2: Create a secure vault for the API key
-- Replace 're_aeegB4b4_NBLshGvVtCeSKDVyqp3ZuDtX' with your actual Resend API key
INSERT INTO vault.secrets (name, secret)
VALUES ('resend_api_key', 're_aeegB4b4_NBLshGvVtCeSKDVyqp3ZuDtX')
ON CONFLICT (name) DO UPDATE SET secret = EXCLUDED.secret;

-- Step 3: Create the email sending function
CREATE OR REPLACE FUNCTION send_appointment_email()
RETURNS TRIGGER AS $$
DECLARE
  patient_record RECORD;
  doctor_record RECORD;
  api_key TEXT;
  email_subject TEXT;
  email_html TEXT;
  formatted_date TEXT;
  recipient_emails JSONB;
BEGIN
  -- Get the Resend API key from vault
  SELECT decrypted_secret INTO api_key
  FROM vault.decrypted_secrets
  WHERE name = 'resend_api_key';

  -- Skip if no API key configured
  IF api_key IS NULL OR api_key = '' THEN
    RAISE LOG 'Resend API key not configured. Skipping email.';
    RETURN NEW;
  END IF;

  -- Get patient info
  SELECT name, email INTO patient_record
  FROM profiles WHERE id = NEW.user_id;

  -- Get doctor info
  SELECT name, email INTO doctor_record
  FROM profiles WHERE id = NEW.doctor_id;

  -- Format the date nicely
  formatted_date := TO_CHAR(NEW.appointment_date, 'Day, Month DD, YYYY at HH12:MI AM');

  -- Build email based on event type
  IF TG_OP = 'INSERT' THEN
    -- New appointment booked
    email_subject := '🏥 New Appointment: ' || COALESCE(NEW.type, 'Consultation');
    email_html := '
      <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 32px; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="background: linear-gradient(135deg, #6366f1, #a855f7); width: 56px; height: 56px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 24px;">❤️</div>
          <h1 style="margin: 12px 0 4px; font-size: 22px; color: #f1f5f9;">HealthTrack</h1>
          <p style="color: #64748b; font-size: 13px; margin: 0;">New Appointment Booked</p>
        </div>
        <div style="background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
          <h2 style="margin: 0 0 16px; font-size: 18px; color: #818cf8;">📋 Appointment Details</h2>
          <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Patient:</strong> ' || COALESCE(patient_record.name, 'Patient') || '</p>
          <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Doctor:</strong> Dr. ' || COALESCE(doctor_record.name, 'Doctor') || '</p>
          <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Date:</strong> ' || formatted_date || '</p>
          <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Type:</strong> ' || COALESCE(NEW.type, 'Consultation') || '</p>
          <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Status:</strong> <span style="background: rgba(245,158,11,0.15); color: #f59e0b; padding: 2px 10px; border-radius: 999px; font-weight: 600;">Pending</span></p>
          ' || CASE WHEN NEW.notes IS NOT NULL AND NEW.notes != '' THEN
            '<p style="margin: 12px 0 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Notes:</strong> ' || NEW.notes || '</p>'
          ELSE '' END || '
        </div>
        <p style="color: #64748b; font-size: 13px; text-align: center;">Open the HealthTrack app to manage this appointment.</p>
      </div>';

  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    -- Status changed
    email_subject := '🏥 Appointment ' || NEW.status || ': ' || COALESCE(NEW.type, 'Consultation');

    DECLARE
      status_color TEXT;
      status_bg TEXT;
    BEGIN
      CASE NEW.status
        WHEN 'Confirmed' THEN status_color := '#10b981'; status_bg := 'rgba(16,185,129,0.15)';
        WHEN 'Completed' THEN status_color := '#6366f1'; status_bg := 'rgba(99,102,241,0.15)';
        WHEN 'Cancelled' THEN status_color := '#ef4444'; status_bg := 'rgba(239,68,68,0.15)';
        ELSE status_color := '#f59e0b'; status_bg := 'rgba(245,158,11,0.15)';
      END CASE;

      email_html := '
        <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 32px; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="background: linear-gradient(135deg, #6366f1, #a855f7); width: 56px; height: 56px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 24px;">❤️</div>
            <h1 style="margin: 12px 0 4px; font-size: 22px; color: #f1f5f9;">HealthTrack</h1>
            <p style="color: #64748b; font-size: 13px; margin: 0;">Appointment Update</p>
          </div>
          <div style="background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <h2 style="margin: 0 0 16px; font-size: 18px; color: #818cf8;">📋 Status Updated</h2>
            <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Patient:</strong> ' || COALESCE(patient_record.name, 'Patient') || '</p>
            <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Doctor:</strong> Dr. ' || COALESCE(doctor_record.name, 'Doctor') || '</p>
            <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">Date:</strong> ' || formatted_date || '</p>
            <p style="margin: 8px 0; color: #94a3b8;"><strong style="color: #f1f5f9;">New Status:</strong> <span style="background: ' || status_bg || '; color: ' || status_color || '; padding: 2px 10px; border-radius: 999px; font-weight: 600;">' || NEW.status || '</span></p>
          </div>
          <p style="color: #64748b; font-size: 13px; text-align: center;">Open the HealthTrack app to view details.</p>
        </div>';
    END;
  ELSE
    -- No relevant change, skip
    RETURN NEW;
  END IF;

  -- Build recipient list (both patient and doctor)
  recipient_emails := jsonb_build_array(patient_record.email, doctor_record.email);

  -- Send email via Resend API using pg_net
  PERFORM net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || api_key
    ),
    body := jsonb_build_object(
      'from', 'HealthTrack <onboarding@resend.dev>',
      'to', recipient_emails,
      'subject', email_subject,
      'html', email_html
    )
  );

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't block the appointment operation
    RAISE LOG 'Email send failed: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 4: Create the trigger
DROP TRIGGER IF EXISTS on_appointment_email ON appointments;
CREATE TRIGGER on_appointment_email
  AFTER INSERT OR UPDATE ON appointments
  FOR EACH ROW EXECUTE FUNCTION send_appointment_email();

-- ============================================================
-- DONE! To test:
-- 1. Replace the API key above with your Resend key
-- 2. Book an appointment in the app
-- 3. Check email inboxes for both patient and doctor
-- ============================================================
