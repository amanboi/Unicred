const https = require('https');

const sendOTP = async (email, otp) => {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    console.error('RESEND_API_KEY is not set in environment variables.');
    throw new Error('Email service is not configured. Set RESEND_API_KEY in environment variables.');
  }

  const fromAddress = (process.env.EMAIL_FROM || 'Unicred <onboarding@resend.dev>').trim();

  const payload = JSON.stringify({
    from: fromAddress,
    to: [email],
    subject: 'Your Unicred Login Token',
    html: `
      <div style="font-family: sans-serif; color: #333; padding: 20px;">
        <h2>Welcome to Unicred!</h2>
        <p>Please use the following One-Time Password to complete your login:</p>
        <h1 style="color: #2563eb; letter-spacing: 5px; font-size: 32px; margin: 20px 0; background: #f1f5f9; display: inline-block; padding: 10px 20px; border-radius: 8px;">${otp}</h1>
        <p>This code will expire in 10 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
  });

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'api.resend.com',
        path: '/emails',
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              console.log('OTP Email successfully sent to %s (ID: %s)', email, parsed.id);
              resolve(true);
            } else {
              console.error('Resend API error:', { statusCode: res.statusCode, body: parsed });
              reject(new Error(parsed.message || `Resend API returned ${res.statusCode}`));
            }
          } catch (e) {
            console.error('Failed to parse Resend response:', data);
            reject(new Error('Invalid response from email service'));
          }
        });
      }
    );

    req.on('error', (err) => {
      console.error('Resend request failed:', err.message);
      reject(err);
    });

    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('Email service request timed out'));
    });

    req.write(payload);
    req.end();
  });
};

module.exports = { sendOTP };
