const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads')); // serve certificates

// Create uploads directory if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Define Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/rewards', require('./routes/rewards'));

// Home route
app.get('/', (req, res) => {
  res.send('Student Reward Management System API');
});

// SMTP Diagnostic endpoint — hit this to see the exact error
app.get('/api/test-smtp', async (req, res) => {
  const { getSmtpConfig } = require('./utils/emailService');
  const nodemailer = require('nodemailer');
  const smtp = getSmtpConfig();

  // Show what config is loaded (mask password)
  const configInfo = {
    host: smtp.host || '(NOT SET)',
    port: smtp.port,
    secure: smtp.secure,
    user: smtp.user || '(NOT SET)',
    pass: smtp.pass ? `${smtp.pass.substring(0, 4)}****` : '(NOT SET)',
    from: smtp.from || '(NOT SET)',
  };

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      requireTLS: smtp.port === 587,
      auth: { user: smtp.user, pass: smtp.pass },
      tls: { servername: smtp.host },
      connectionTimeout: 10000, // 10s timeout
      greetingTimeout: 10000,
      socketTimeout: 10000,
    });

    // verify() tests the connection + auth without sending an email
    await transporter.verify();
    res.json({ success: true, config: configInfo, message: 'SMTP connection & auth OK!' });
  } catch (error) {
    res.json({
      success: false,
      config: configInfo,
      error: {
        code: error.code,
        command: error.command,
        response: error.response,
        responseCode: error.responseCode,
        message: error.message,
      },
    });
  }
});

// Protected route example
const auth = require('./middleware/auth');
app.get('/api/protected', auth, (req, res) => {
  res.json({ msg: 'This is a protected route', user: req.user });
});

// Admin-only route example
const admin = require('./middleware/admin');
app.get('/api/admin', [auth, admin], (req, res) => {
  res.json({ msg: 'This is an admin-only route' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); 
