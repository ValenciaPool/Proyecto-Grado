import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000') + '/api/v1';

export const axiosInstance = axios.create({ baseURL: API_BASE });

// attach token from sessionStorage if present (per-tab sessions)
const token = sessionStorage.getItem('authToken');
if (token) axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;

export const setAuthToken = (tkn) => {
  if (tkn) {
    sessionStorage.setItem('authToken', tkn);
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${tkn}`;
  } else {
    sessionStorage.removeItem('authToken');
    delete axiosInstance.defaults.headers.common['Authorization'];
  }
}

export default axiosInstance;
