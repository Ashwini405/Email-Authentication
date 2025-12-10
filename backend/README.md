Backend (Node + Express + Nodemailer)
1. cd backend
2. npm install
3. Copy .env.example to .env and fill SMTP settings (see .env.example)
   You can use Gmail SMTP for testing (may require App Passwords) or services like SendGrid/Mailgun.
4. npm start
Endpoints:
POST /send-otp  { email }
POST /verify-otp { email, otp }
