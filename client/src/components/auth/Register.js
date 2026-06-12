import React, { useState } from 'react';
import { checkEmail, requestOtp, verifyOtp, createPassword } from '../../services/authService';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { FaUserGraduate, FaUserShield } from 'react-icons/fa';
import '../../styles/Auth.css';
import Logo from '../common/Logo';

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine role based on URL path or query params (e.g., /admin/register)
  const isServerAdminReq = location.pathname.includes('/admin');
  const roleDisplay = isServerAdminReq ? 'Admin' : 'Student';
  const roleValue = isServerAdminReq ? 'admin' : 'student';
  const loginPath = isServerAdminReq ? '/admin/login' : '/login';
  
  // Steps: 1: Email, 2: OTP, 3: Set Name and Password
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    otp: '',
    name: ''
  });
  const [tempToken, setTempToken] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { email, password, otp, name } = formData;

  const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleError = (err, defaultMsg) => {
    console.error(err);
    if (err.response?.data?.msg) {
      setError(err.response.data.msg);
    } else {
      setError(defaultMsg);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email) return setError('Please enter your email.');
    setError(''); setSuccessMsg(''); setLoading(true);

    try {
      const response = await checkEmail(email);
      if (response.exists && response.isPasswordSet) {
        setError(`This ${roleValue} account is already registered. Please login instead.`);
      } else {
        await requestOtp(email, roleValue);
        setSuccessMsg('OTP sent to your email! Please check your inbox.');
        setStep(2);
      }
    } catch (err) {
      handleError(err, 'Failed to verify email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccessMsg(''); setLoading(true);

    try {
      const response = await verifyOtp(email, otp);
      if (response.verified && response.tempToken) {
        setTempToken(response.tempToken);
        setSuccessMsg('OTP Verified! Complete your profile.');
        setStep(3);
      }
    } catch (err) {
      handleError(err, 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!name || !password) return setError('Name and Password are required.');
    setError(''); setLoading(true);

    try {
      await createPassword(tempToken, password, name);
      // Registration complete, token is set, redirect to appropriate dashboard
      navigate(isServerAdminReq ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      handleError(err, 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    setError(''); setSuccessMsg('');
    if (step === 2) setStep(1);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', minHeight: '100vh' }}>
      <Logo />
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            {isServerAdminReq ? (
               <FaUserShield className="auth-icon" style={{ color: 'var(--danger)' }} />
            ) : (
               <FaUserGraduate className="auth-icon" style={{ color: 'var(--primary)' }} />
            )}
            <h2>{roleDisplay} Registration</h2>
            <p>Join the Unicred Platform</p>
          </div>
          
          {error && <div className="alert alert-danger">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}
          
          {step === 1 && (
            <form className="auth-form" onSubmit={handleEmailSubmit}>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" name="email" value={email} onChange={onChange} required placeholder={`Enter ${roleValue} email`} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ background: isServerAdminReq ? 'var(--danger)' : 'var(--primary)' }}>
                {loading ? 'Sending OTP...' : 'Send OTP Verification'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form className="auth-form" onSubmit={handleOtpSubmit}>
               <div className="form-group">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-accent)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', color: 'var(--text-muted)' }}>
                  <span>Sent to: {email}</span>
                  <button type="button" onClick={goBack} className="btn-link" style={{ padding: 0 }}>Change</button>
                </div>
              </div>
              <div className="form-group">
                <label>One-Time Password Code</label>
                <input type="text" name="otp" value={otp} onChange={onChange} required placeholder="123456" maxLength="6" style={{ letterSpacing: '2px', textAlign: 'center', fontSize: '1.25rem' }} autoFocus />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ background: isServerAdminReq ? 'var(--danger)' : 'var(--primary)' }}>
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </form>
          )}

          {step === 3 && (
            <form className="auth-form" onSubmit={handleCreatePasswordSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" name="name" value={name} onChange={onChange} required placeholder="Enter your full name" autoFocus />
              </div>
              <div className="form-group">
                <label>Create Password</label>
                <input type="password" name="password" value={password} onChange={onChange} required placeholder="Create a strong password" />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ background: isServerAdminReq ? 'var(--danger)' : 'var(--primary)' }}>
                {loading ? 'Creating Account...' : 'Finish & Login'}
              </button>
            </form>
          )}

          <div className="auth-footer">
            <p>Already have an account? <Link to={loginPath}>Login</Link></p>
            <p>Back to <Link to="/">Home</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
