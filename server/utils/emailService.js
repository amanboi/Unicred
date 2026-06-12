const nodemailer = require('nodemailer');

const sendOTP = async (email, otp) => {
  try {
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS ? process.env.SMTP_PASS.replace(/\s+/g, '') : '';
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpSecure = process.env.SMTP_SECURE === 'true';

    // Strictly require SMTP configuration as per user request to send real emails
    if (!smtpHost || !smtpUser || !smtpPass || smtpUser === 'your_email@gmail.com') {
      console.error('SMTP configuration missing. Real emails cannot be sent.');
      throw new Error('Email delivery is failing because the SMTP credentials in the .env file have not been configured. Please update them with your real email/app password.');
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure, // true for 465, false for 587
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const mailOptions = {
      from: `"Unicred Support" <${process.env.SMTP_FROM || smtpUser}>`,
      to: email,
      subject: 'Your Unicred Login Token',
      text: `Your one-time password (OTP) is: ${otp}\nThis code will expire in 10 minutes.`,
      html: `
        <div style="font-family: sans-serif; color: #333; padding: 20px;">
          <h2>Welcome to Unicred!</h2>
          <p>Please use the following One-Time Password to complete your login:</p>
          <h1 style="color: #2563eb; letter-spacing: 5px; font-size: 32px; margin: 20px 0; background: #f1f5f9; display: inline-block; padding: 10px 20px; border-radius: 8px;">${otp}</h1>
          <p>This code will expire in 10 minutes.</p>
          <p>If you did not request this, please ignore this email.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('OTP Email successfully sent to %s (Message ID: %s)', email, info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    // Rethrow error so the auth route knows it failed
    throw error;
  }
};

module.exports = { sendOTP };
