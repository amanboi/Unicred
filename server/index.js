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

// Email Diagnostic endpoint — hit this to check if Resend is configured
app.get('/api/test-smtp', async (req, res) => {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM || 'Unicred <onboarding@resend.dev>';

  if (!apiKey) {
    return res.json({
      success: false,
      message: 'RESEND_API_KEY is NOT set in environment variables.',
    });
  }

  // Try sending a test email to confirm the API key works
  const { sendOTP } = require('./utils/emailService');
  try {
    await sendOTP('amantripathiaman83@gmail.com', '123456');
    res.json({ success: true, from, message: 'Test email sent! Check your inbox.' });
  } catch (error) {
    res.json({
      success: false,
      from,
      hasApiKey: true,
      error: error.message,
    });
  }
});

// Database Diagnostic endpoint — hit this to check if MongoDB is connected
app.get('/api/test-db', async (req, res) => {
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  try {
    // Try a simple ping or query to see if it responds or times out
    if (state === 1) {
      const User = require('./models/User');
      const count = await User.countDocuments().maxTimeMS(5000);
      return res.json({
        success: true,
        connectionState: states[state],
        userCount: count,
        message: 'Database connection is healthy!'
      });
    } else {
      return res.json({
        success: false,
        connectionState: states[state],
        message: 'Database is not connected.'
      });
    }
  } catch (error) {
    res.json({
      success: false,
      connectionState: states[state],
      error: error.message,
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
