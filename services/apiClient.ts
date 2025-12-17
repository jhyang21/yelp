/**
 * API client configuration - Axios instance with base URL normalization
 * Handles API endpoint configuration and network error handling
 */
import axios from 'axios';
import { API_BASE_URL } from '../constants/config';

// Normalize base URL to ensure /api path is included exactly once
const normalizedBase = API_BASE_URL.replace(/\/+$/, '');
const baseURL = normalizedBase.endsWith('/api') ? normalizedBase : `${normalizedBase}/api`;

// Create axios instance with base URL and JSON content type
export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercept responses to provide clearer error messages for network issues
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Provide helpful error message when network request fails
    if (error.message?.includes('Network Error')) {
      const msg = `Network error. Check EXPO_PUBLIC_API_BASE_URL (${baseURL}) is reachable.`;
      return Promise.reject(new Error(msg));
    }
    return Promise.reject(error);
  }
);

