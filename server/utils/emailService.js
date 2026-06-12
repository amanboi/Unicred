const nodemailer = require('nodemailer');

const getSmtpConfig = () => {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS ? process.env.SMTP_PASS.replace(/\s+/g, '') : '';
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
    : port === 465;
  const from = (process.env.SMTP_FROM || user || '').trim();

  return { host, user, pass, port, secure, from };
};

const sendOTP = async (email, otp) => {
  try {
    const smtp = getSmtpConfig();

    // Strictly require SMTP configuration as per user request to send real emails
    if (!smtp.host || !smtp.user || !smtp.pass || smtp.user === 'your_email@gmail.com') {
      console.error('SMTP configuration missing. Real emails cannot be sent.', {
        hasHost: Boolean(smtp.host),
        hasUser: Boolean(smtp.user),
        hasPass: Boolean(smtp.pass),
      });
      throw new Error('Email delivery is failing because the SMTP credentials in the .env file have not been configured. Please update them with your real email/app password.');
    }

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure, // true for 465, false for 587
      requireTLS: smtp.port === 587,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
      tls: {
        servername: smtp.host,
      },
      connectionTimeout: 10000, // 10 seconds
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    const mailOptions = {
      from: `"Unicred Support" <${smtp.from}>`,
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
    console.error('Error sending email:', {
      code: error.code,
      command: error.command,
      response: error.response,
      responseCode: error.responseCode,
      message: error.message,
    });
    // Rethrow error so the auth route knows it failed
    throw error;
  }
};

module.exports = { sendOTP, getSmtpConfig };
