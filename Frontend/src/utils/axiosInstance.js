import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api', // Matches backend port
});

// Intercept requests to add the Authorization token
axiosInstance.interceptors.request.use(
  (config) => {
    // Attempt to get token from localStorage where Auth slice saves it
    const authStateStr = localStorage.getItem('auth');
    if (authStateStr) {
      const authState = JSON.parse(authStateStr);
      if (authState.token) {
        config.headers.Authorization = `Bearer ${authState.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
