import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Set auth token in headers
export const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common['x-auth-token'] = token;
  } else {
    delete axios.defaults.headers.common['x-auth-token'];
  }
};

// Check if email exists and if password is set
export const checkEmail = async (email) => {
  try {
    const res = await axios.post(`${API_URL}/auth/check-email`, { email });
    return res.data;
  } catch (err) {
    throw err;
  }
};

// Request an OTP for first-time login
export const requestOtp = async (email, role = 'student') => {
  try {
    const res = await axios.post(`${API_URL}/auth/request-otp`, { email, role });
    return res.data;
  } catch (err) {
    throw err;
  }
};

// Verify OTP
export const verifyOtp = async (email, otp) => {
  try {
    const res = await axios.post(`${API_URL}/auth/verify-otp`, { email, otp });
    return res.data; // Should contain { verified: true, tempToken }
  } catch (err) {
    throw err;
  }
};

// Create password after OTP verification
export const createPassword = async (tempToken, password, name) => {
  try {
    const res = await axios.post(`${API_URL}/auth/create-password`, { tempToken, password, name });
    const { token } = res.data;
    
    if (token) {
      localStorage.setItem('token', token);
      setAuthToken(token);
    }
    return res.data;
  } catch (err) {
    throw err;
  }
};

// Standard login (existing)
export const login = async (email, password) => {
  try {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    const { token } = res.data;
    
    if (token) {
      localStorage.setItem('token', token);
      setAuthToken(token);
    }
    return res.data;
  } catch (err) {
    throw err;
  }
};

// Logout user
export const logout = () => {
  localStorage.removeItem('token');
  setAuthToken(null);
};

// Get current user data
export const getCurrentUser = async () => {
  try {
    const res = await axios.get(`${API_URL}/auth/user`);
    return res.data;
  } catch (err) {
    throw err;
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return localStorage.getItem('token') ? true : false;
};