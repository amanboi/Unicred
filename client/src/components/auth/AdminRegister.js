import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserShield } from 'react-icons/fa';
import axios from 'axios';
import { setAuthToken } from '../../services/authService';
import { API_URL } from '../../services/apiConfig';
import '../../styles/Auth.css';
import Logo from '../common/Logo';

const AdminRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password2: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const { name, email, password, password2 } = formData;

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async e => {
    e.preventDefault();
    setError('');
    
    if (password !== password2) {
      setError('Passwords do not match');
      return;
    }
    
    try {
      // Include role: 'admin' in the registration data
      const res = await axios.post(`${API_URL}/auth/register`, {
        name,
        email,
        password,
        role: 'admin'
      });
      
      // Save token to localStorage
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userType', 'admin');
      
      // Set token to Auth header
      setAuthToken(res.data.token);
      
      // Redirect to admin dashboard
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.msg || 'Registration failed. Please try again.');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      width: '100%', 
      minHeight: '100vh' 
    }}>
      <Logo />
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <FaUserShield className="auth-icon" />
            <h2>Admin Registration</h2>
            <p>Create a new administrator account</p>
          </div>
          
          {error && <div className="alert alert-danger">{error}</div>}
          
          <form className="auth-form" onSubmit={onSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={name}
                onChange={onChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={onChange}
                required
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
                minLength="6"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password2">Confirm Password</label>
              <input
                type="password"
                id="password2"
                name="password2"
                value={password2}
                onChange={onChange}
                required
                minLength="6"
              />
            </div>
            
            <button type="submit" className="btn btn-primary">Register</button>
          </form>
          
          <div className="auth-footer">
            <p>Already have an account? <a href="/admin/login">Login</a></p>
            <p>Back to <a href="/">Home</a></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRegister; 
