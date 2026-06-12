import React, { useState } from 'react';
import { login } from '../../services/authService';
import { useNavigate, Link } from 'react-router-dom';
import { FaUserGraduate } from 'react-icons/fa';
import '../../styles/Auth.css';
import Logo from '../common/Logo';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { email, password } = formData;

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async e => {
    e.preventDefault();
    if (!email || !password) return setError('Please enter both email and password.');
    
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      // Determine what role they just logged in as? 
      // Our unified login returns token. Dashboard handles fetching user context usually.
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      if (err.response?.data?.msg) {
        setError(err.response.data.msg);
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', minHeight: '100vh' }}>
      <Logo />
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <FaUserGraduate className="auth-icon" style={{ color: 'var(--primary)' }} />
            <h2>Student Access</h2>
            <p>Welcome back to Unicred</p>
          </div>
          
          {error && <div className="alert alert-danger">{error}</div>}
          
          <form className="auth-form" onSubmit={onSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input 
                type="email" 
                id="email"
                name="email" 
                value={email} 
                onChange={onChange} 
                required 
                placeholder="Enter your student email"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input 
                type="password" 
                id="password"
                name="password" 
                value={password} 
                onChange={onChange} 
                required 
                placeholder="Enter your password"
              />
            </div>
            
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Logging In...' : 'Login'}
            </button>
          </form>
          
          <div className="auth-footer">
            <p>New Student? <Link to="/register">Register via OTP</Link></p>
            <p>Back to <Link to="/">Home</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
