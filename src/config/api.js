import axios from 'axios';

const api = axios.create({
  baseURL: 'https://job-track-backend-c2ld.vercel.app/api', // Matches your backend port
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;