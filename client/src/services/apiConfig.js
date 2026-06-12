import axios from 'axios';

const configuredApiUrl = process.env.REACT_APP_API_URL || 'https://unicred-1.onrender.com';

export const API_ORIGIN = configuredApiUrl
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

export const API_URL = `${API_ORIGIN}/api`;

export const getFileUrl = (filePath) => (
  `${API_ORIGIN}/${String(filePath || '').replace(/^\/+/, '')}`
);

axios.defaults.baseURL = API_ORIGIN;
