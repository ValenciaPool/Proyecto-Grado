import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000') + '/api/v1';

const axiosInstance = axios.create({ baseURL: API_BASE });

// prefer sessionStorage token for per-tab sessions
const token = sessionStorage.getItem('authToken');
if (token) axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;

export default axiosInstance;
