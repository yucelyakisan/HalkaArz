import axios from 'axios';
import type { AxiosInstance, AxiosError } from 'axios';
import type { ApiError } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5184/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  response => response,
  (error: AxiosError<ApiError>) => {
    const data = error.response?.data;
    
    if (error.response?.status === 400) {
      console.error('Validation Error:', data?.errors);
    } else if (error.response?.status === 409) {
      console.error('Conflict:', data?.message);
    } else if (error.response?.status === 404) {
      console.error('Not Found:', data?.message);
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
