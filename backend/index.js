require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory store for OTPs: { email: { otp, expiresAt } }
// For production use a persistent store or cache like Redis.
const otps = {};

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit
}

// configure transporter via env variables (see .env.example)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

app.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required' });

  const otp = generateOtp();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
  otps[email] = { otp, expiresAt };

  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Your OTP code',
    text: `Your OTP code is: ${otp}. It will expire in 5 minutes.`
  };

  try {
    await transporter.sendMail(mailOptions);
    return res.json({ message: 'OTP sent to email' });
  } catch (err) {
    console.error('sendMail error', err);
    return res.status(500).json({ message: 'Failed to send email. Check SMTP settings.' });
  }
});

app.post('/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required' });

  const record = otps[email];
  if (!record) return res.status(400).json({ message: 'No OTP sent to this email' });

  if (Date.now() > record.expiresAt) {
    delete otps[email];
    return res.status(400).json({ message: 'OTP expired' });
  }

  if (record.otp === otp) {
    delete otps[email];
    return res.json({ success: true, message: 'Email verified' });
  } else {
    return res.status(400).json({ success: false, message: 'Invalid OTP' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
