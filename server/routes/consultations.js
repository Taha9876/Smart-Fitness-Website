const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

// Gmail SMTP transporter - uses App Password (not your regular password)
// Generate one at: https://myaccount.google.com/apppasswords
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

const FROM_EMAIL = `HealthTrack <${process.env.GMAIL_USER}>`;

// POST /api/consultations/appointment-status - Send email when doctor accepts/rejects appointment
router.post('/appointment-status', async (req, res) => {
  try {
    const { patientEmail, patientName, doctorName, status, appointmentDate, appointmentType, notes } = req.body;
    if (!patientEmail) return res.status(400).json({ error: 'Patient email is required' });

    const statusLabel = status === 'Confirmed' ? 'Accepted' : status === 'Cancelled' ? 'Rejected' : status;
    const statusColor = status === 'Confirmed' ? '#10b981' : status === 'Cancelled' ? '#ef4444' : '#f59e0b';
    const dateStr = new Date(appointmentDate).toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });

    await transporter.sendMail({
      from: FROM_EMAIL,
      to: patientEmail,
      subject: `Appointment ${statusLabel} - HealthTrack`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:24px;border-radius:12px 12px 0 0;text-align:center;">
            <h1 style="color:white;margin:0;font-size:24px;">HealthTrack</h1>
            <p style="color:rgba(255,255,255,0.8);margin:4px 0 0;">Appointment Update</p>
          </div>
          <div style="background:#f9fafb;padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
            <p style="font-size:16px;">Hello <strong>${patientName || 'Patient'}</strong>,</p>
            <p>Your appointment has been <span style="color:${statusColor};font-weight:700;font-size:18px;">${statusLabel}</span> by <strong>Dr. ${doctorName || 'your doctor'}</strong>.</p>
            <div style="background:white;padding:16px;border-radius:8px;border:1px solid #e5e7eb;margin:16px 0;">
              <p style="margin:4px 0;"><strong>Date:</strong> ${dateStr}</p>
              <p style="margin:4px 0;"><strong>Type:</strong> ${appointmentType || 'Consultation'}</p>
              ${notes ? `<p style="margin:4px 0;"><strong>Notes:</strong> ${notes}</p>` : ''}
            </div>
            <p style="color:#6b7280;font-size:14px;">If you have questions, please contact your doctor through the HealthTrack app.</p>
          </div>
        </div>
      `,
    });

    res.json({ message: 'Appointment status email sent' });
  } catch (err) {
    console.error('Email send error:', err);
    res.status(500).json({ error: 'Failed to send email', details: err.message });
  }
});

// POST /api/consultations/support-email - Send support contact email to admin
router.post('/support-email', async (req, res) => {
  try {
    const { userEmail, userName, subject, message, adminEmail } = req.body;
    if (!userEmail || !message) return res.status(400).json({ error: 'Email and message are required' });

    const target = adminEmail || process.env.ADMIN_EMAIL || userEmail;

    // Send copy to admin
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: target,
      subject: `[Support] ${subject || 'Support Request'} - from ${userName || userEmail}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:24px;border-radius:12px 12px 0 0;text-align:center;">
            <h1 style="color:white;margin:0;">HealthTrack Support</h1>
          </div>
          <div style="background:#f9fafb;padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
            <p><strong>From:</strong> ${userName || 'User'} (${userEmail})</p>
            <p><strong>Subject:</strong> ${subject || 'Support Request'}</p>
            <div style="background:white;padding:16px;border-radius:8px;border:1px solid #e5e7eb;margin:12px 0;">
              <p style="white-space:pre-wrap;">${message}</p>
            </div>
            <p style="color:#6b7280;font-size:13px;">This is an automated record from HealthTrack support system.</p>
          </div>
        </div>
      `,
    });

    // Send confirmation copy to user
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: userEmail,
      subject: `Support Request Received - HealthTrack`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:24px;border-radius:12px 12px 0 0;text-align:center;">
            <h1 style="color:white;margin:0;">HealthTrack</h1>
            <p style="color:rgba(255,255,255,0.8);margin:4px 0 0;">Support Confirmation</p>
          </div>
          <div style="background:#f9fafb;padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
            <p>Hello <strong>${userName || 'User'}</strong>,</p>
            <p>We have received your support request. Here is a copy for your records:</p>
            <div style="background:white;padding:16px;border-radius:8px;border:1px solid #e5e7eb;margin:12px 0;">
              <p><strong>Subject:</strong> ${subject || 'Support Request'}</p>
              <p style="white-space:pre-wrap;">${message}</p>
            </div>
            <p style="color:#6b7280;font-size:14px;">Our admin team will get back to you shortly.</p>
          </div>
        </div>
      `,
    });

    res.json({ message: 'Support email sent to admin and user' });
  } catch (err) {
    console.error('Support email error:', err);
    res.status(500).json({ error: 'Failed to send support email', details: err.message });
  }
});

// POST /api/consultations/new-message-notify - Notify about new message
router.post('/new-message-notify', async (req, res) => {
  try {
    const { recipientEmail, recipientName, senderName, messagePreview } = req.body;
    if (!recipientEmail) return res.status(400).json({ error: 'Recipient email is required' });

    await transporter.sendMail({
      from: FROM_EMAIL,
      to: recipientEmail,
      subject: `New message from ${senderName || 'someone'} - HealthTrack`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:24px;border-radius:12px 12px 0 0;text-align:center;">
            <h1 style="color:white;margin:0;">HealthTrack</h1>
            <p style="color:rgba(255,255,255,0.8);margin:4px 0 0;">New Message</p>
          </div>
          <div style="background:#f9fafb;padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
            <p>Hello <strong>${recipientName || 'User'}</strong>,</p>
            <p>You have a new message from <strong>${senderName || 'a user'}</strong>:</p>
            <div style="background:white;padding:16px;border-radius:8px;border:1px solid #e5e7eb;margin:12px 0;font-style:italic;color:#374151;">
              "${(messagePreview || '').substring(0, 200)}${(messagePreview || '').length > 200 ? '...' : ''}"
            </div>
            <p style="color:#6b7280;font-size:14px;">Log in to HealthTrack to reply.</p>
          </div>
        </div>
      `,
    });

    res.json({ message: 'Message notification email sent' });
  } catch (err) {
    console.error('Message notify error:', err);
    res.status(500).json({ error: 'Failed to send notification', details: err.message });
  }
});

module.exports = router;
