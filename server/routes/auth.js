const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { sendOTP } = require('../utils/emailService');

// @route   POST /api/auth/check-email
// @desc    Check if email exists and if password is set
// @access  Public
router.post('/check-email', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ exists: false, isPasswordSet: false });
    }
    return res.json({ exists: true, isPasswordSet: user.isPasswordSet, role: user.role });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// @route   POST /api/auth/request-otp
// @desc    Request an OTP for first-time login
// @access  Public
router.post('/request-otp', async (req, res) => {
  const { email, role = 'student' } = req.body;
  
  try {
    let user = await User.findOne({ email });
    
    // If user has already set their password, they shouldn't use OTP flow
    // (Except perhaps for password reset, but stick to requirements)
    if (user && user.isPasswordSet) {
      return res.status(400).json({ msg: 'Account already fully registered. Please login with your password.' });
    }

    // If user doesn't exist, create a stub record
    if (!user) {
      user = new User({
        email,
        role: role, 
        isPasswordSet: false
      });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set OTP and expiration (10 minutes from now)
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000;
    
    await user.save();

    // Send OTP via email
    await sendOTP(user.email, otp);

    res.json({ msg: 'OTP sent to your email.' });
  } catch (err) {
    console.error(err.message);
    // Be specific about SMTP configuration errors
    if (err.message.includes('SMTP_USER') || err.message.includes('Email delivery is failing')) {
      return res.status(500).json({ msg: 'Email service unconfigured. Tell the admin to update the .env SMTP credentials.', error: err.message });
    }
    res.status(500).json({ msg: 'Failed to send OTP. Server error.', error: err.message });
  }
});

// @route   POST /api/auth/verify-otp
// @desc    Verify the sent OTP
// @access  Public
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'User not found' });
    }

    if (!user.otp || user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ msg: 'Invalid or expired OTP' });
    }

    // Clear OTP once verified to prevent reuse
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Issue a temporary token meant ONLY for setting up the password
    const payload = {
      tempUser: {
        id: user.id
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '15m' }, // 15 minutes to complete registration
      (err, tempToken) => {
        if (err) throw err;
        res.json({ verified: true, tempToken });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST /api/auth/create-password
// @desc    Create password and name after OTP verification
// @access  Public
router.post('/create-password', async (req, res) => {
  const { tempToken, password, name } = req.body;

  if (!tempToken) {
    return res.status(401).json({ msg: 'No temporary token provided. Authorization denied.' });
  }

  try {
    // Verify Temp Token
    const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    
    if (!decoded.tempUser) {
      return res.status(401).json({ msg: 'Invalid token format.' });
    }

    let user = await User.findById(decoded.tempUser.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    // Update User
    user.name = name;
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    
    user.isPasswordSet = true;
    
    await user.save();

    // Now issue the final login token
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '5h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
      }
    );

  } catch (err) {
    console.error(err.message);
    res.status(401).json({ msg: 'Token is not valid or expired.' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token (Standard password login)
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    if (!user.isPasswordSet) {
      return res.status(400).json({ msg: 'Account not fully set up. Please use OTP first time login.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // Create and return JWT token
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '5h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST /api/auth/admin/login
// @desc    Authenticate admin & get token
// @access  Public
router.post('/admin/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    if (!user.isPasswordSet) {
      return res.status(400).json({ msg: 'Account not fully set up. Administrators must be manually provisioned.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // Check if user is an admin
    if (user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Not an admin account.' });
    }

    // Create and return JWT token
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '5h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET /api/auth/user
// @desc    Get authenticated user
// @access  Private
// We keep this using the same middleware
router.get('/user', require('../middleware/auth'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;