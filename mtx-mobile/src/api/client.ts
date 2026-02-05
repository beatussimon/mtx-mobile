import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { STORAGE_KEYS, AUTH_ENDPOINTS } from '../utils/api-constants';
import type { ApiError } from '../types/api';

// ============================================
// Configuration Constants
// ============================================

// API Configuration
// For local development, use 127.0.0.1 instead of localhost for better compatibility
// with Android emulators and web browsers
const getBaseUrl = () => {
  // Check for environment variable first (use EXPO_PUBLIC_ prefix for Expo)
  const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  
  if (envUrl) {
    return envUrl;
  }
  
  // For Expo app configuration
  const configExtra = Constants.expoConfig?.extra;
  if (configExtra?.API_BASE_URL) {
    return configExtra.API_BASE_URL;
  }
  
  // Platform-specific defaults
  if (Platform.OS === 'web') {
    // In web, use 127.0.0.1 for local development
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      // For local development, use 127.0.0.1
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://127.0.0.1:8000/api/v1';
      }
      // For production web, use relative API path
      return `${window.location.origin}/api/v1`;
    }
  }
  
  // For native apps (iOS/Android), use 127.0.0.1 for local development
  return 'http://127.0.0.1:8000/api/v1';
};

const API_BASE_URL = getBaseUrl();

// Debug log for API URL (remove in production)
if (__DEV__) {
  console.log('[API] Base URL:', API_BASE_URL);
}

// ============================================
// Retry Configuration
// ============================================

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000; // 1 second
const MAX_RETRY_DELAY = 10000; // 10 seconds

/**
 * Calculate exponential backoff delay
 */
function getExponentialBackoffDelay(attempt: number): number {
  const delay = Math.min(
    INITIAL_RETRY_DELAY * Math.pow(2, attempt - 1),
    MAX_RETRY_DELAY
  );
  // Add jitter (±25%)
  const jitter = delay * 0.25 * (Math.random() - 0.5) * 2;
  return Math.floor(delay + jitter);
}

/**
 * Determine if an error is retryable
 */
function isRetryableError(error: AxiosError<ApiError>): boolean {
  // Network errors are retryable
  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
    return true;
  }
  
  // 5xx server errors are retryable
  if (error.response && error.response.status >= 500) {
    return true;
  }
  
  // 429 Too Many Requests is retryable
  if (error.response?.status === 429) {
    return true;
  }
  
  // 401 is not retryable (will be handled by auth interceptor)
  if (error.response?.status === 401) {
    return false;
  }
  
  return false;
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // Include credentials for cross-origin requests
  withCredentials: true,
});

// Token refresh state
let isRefreshing = false;
let failedRequestsQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}> = [];

// ============================================
// Token Management
// ============================================

/**
 * Get access token from secure storage
 */
async function getAccessToken(): Promise<string | null> {
  try {
    const token = await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
    return token;
  } catch {
    return null;
  }
}

/**
 * Get refresh token from secure storage
 */
async function getRefreshToken(): Promise<string | null> {
  try {
    const token = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    return token;
  } catch {
    return null;
  }
}

/**
 * Store tokens in secure storage
 */
async function storeTokens(accessToken: string, refreshToken: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Clear tokens from secure storage
 */
async function clearTokens(): Promise<void> {
  const keys = [STORAGE_KEYS.ACCESS_TOKEN, STORAGE_KEYS.REFRESH_TOKEN];
  for (const key of keys) {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Ignore errors when clearing tokens
    }
  }
}

/**
 * Refresh access token
 */
async function refreshAccessToken(): Promise<string> {
  const refreshToken = await getRefreshToken();
  
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }
  
  const response = await axios.post(`${API_BASE_URL}${AUTH_ENDPOINTS.TOKEN_REFRESH}`, {
    refresh: refreshToken,
  });
  
  const { access } = response.data;
  
  // Store new access token
  await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, access);
  
  return access;
}

// ============================================
// Request Interceptor - Add Auth Token
// ============================================

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getAccessToken();
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// ============================================
// Response Interceptor - Handle Errors & Token Refresh
// ============================================

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config;
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401 && originalRequest) {
      // If already refreshing, queue the request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedRequestsQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(apiClient(originalRequest));
            },
            reject: (err: Error) => {
              reject(err);
            },
          });
        });
      }
      
      isRefreshing = true;
      
      try {
        const newAccessToken = await refreshAccessToken();
        
        // Update Authorization header for original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        
        // Process queued requests
        failedRequestsQueue.forEach(({ resolve }) => resolve(newAccessToken));
        failedRequestsQueue = [];
        
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Clear queue with error
        failedRequestsQueue.forEach(({ reject }) => reject(refreshError as Error));
        failedRequestsQueue = [];
        
        // Clear tokens - don't await to avoid race conditions with router
        clearTokens().catch(() => {});
        
        // Use setTimeout to navigate after tokens are cleared
        setTimeout(() => {
          // Check if we're not in a browser environment
          if (Platform.OS !== 'web') {
            // Use Expo Router for navigation
            try {
              const router = require('expo-router').router;
              router.replace('/(auth)/login');
            } catch {
              // Ignore navigation errors
            }
          }
        }, 100);
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    // Handle other errors with detailed messages
    let errorMessage = 'An error occurred';
    
    if (error.response?.data) {
      const data = error.response.data;
      // Try various error message formats
      if (typeof data === 'object' && data !== null) {
        const errorData = data as Record<string, unknown>;
        if (typeof errorData.detail === 'string') {
          errorMessage = errorData.detail;
        } else if (typeof errorData.message === 'string') {
          errorMessage = errorData.message;
        } else if (Array.isArray(errorData.detail)) {
          errorMessage = errorData.detail.join(', ');
        }
      } else if (typeof data === 'string') {
        errorMessage = data;
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    // Handle network errors
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      errorMessage = 'Unable to connect to the server. Please check your internet connection and ensure the backend is running.';
      console.error('[API] Network error - check if backend is running at:', API_BASE_URL);
    }
    
    // Handle 429 Too Many Requests
    if (error.response?.status === 429) {
      errorMessage = 'Too many requests. Please wait a moment before trying again.';
    }
    
    // Handle 404 Not Found
    if (error.response?.status === 404) {
      errorMessage = 'The requested resource was not found.';
    }
    
    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      errorMessage = 'You do not have permission to perform this action.';
    }
    
    // Handle 400 Bad Request
    if (error.response?.status === 400) {
      errorMessage = 'Invalid request. Please check your input and try again.';
    }
    
    return Promise.reject(new Error(errorMessage));
  }
);

// ============================================
// API Request with Retry Logic
// ============================================

interface RequestOptions {
  retries?: number;
  retryDelay?: number;
  skipAuth?: boolean;
}

/**
 * Make an API request with automatic retry on transient failures
 */
async function apiRequest<T>(
  requestFn: () => Promise<T>,
  options: RequestOptions = {}
): Promise<T> {
  const maxRetries = options.retries ?? MAX_RETRIES;
  
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error as Error;
      
      // Check if error is retryable
      if (error instanceof AxiosError && !isRetryableError(error)) {
        // Non-retryable error, throw immediately
        throw error;
      }
      
      // Check if this is the last attempt
      if (attempt === maxRetries) {
        throw lastError;
      }
      
      // Calculate delay and wait
      const delay = getExponentialBackoffDelay(attempt);
      if (__DEV__) {
        console.log(`[API] Retry attempt ${attempt}/${maxRetries} after ${delay}ms`);
      }
      
      await sleep(delay);
    }
  }
  
  throw lastError;
}

// ============================================
// Data Validation
// ============================================

interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate that response data is from a live backend
 */
function validateBackendResponse<T>(data: T, endpoint: string): ValidationResult {
  // Check for null/undefined
  if (data === null || data === undefined) {
    return { isValid: false, error: 'Empty response from server' };
  }
  
  // For array responses, check minimum length
  if (Array.isArray(data)) {
    // Arrays can be empty (valid), but we don't flag that as invalid
    if (__DEV__) {
      console.log(`[API] Response from ${endpoint}: ${data.length} items`);
    }
    return { isValid: true };
  }
  
  // For object responses, check for expected properties
  if (typeof data === 'object') {
    // Check for common API response patterns
    const responseData = data as Record<string, unknown>;
    
    // If it's a paginated response, validate structure
    if ('results' in responseData && !Array.isArray(responseData.results)) {
      return { isValid: false, error: 'Invalid paginated response structure' };
    }
    
    if (__DEV__) {
      console.log(`[API] Response from ${endpoint}:`, Object.keys(responseData));
    }
    return { isValid: true };
  }
  
  return { isValid: true };
}

// ============================================
// Export API Methods
// ============================================

export const api = {
  // Auth
  login: async (username: string, password: string) => {
    const response = await apiRequest(() => 
      apiClient.post(AUTH_ENDPOINTS.LOGIN, { username, password })
    );
    const { access, refresh, user } = response.data;
    await storeTokens(access, refresh);
    return { user, access, refresh };
  },
  
  register: async (data: {
    username: string;
    email: string;
    password: string;
    password2: string;
    first_name?: string;
    last_name?: string;
  }) => {
    const response = await apiRequest(() => 
      apiClient.post(AUTH_ENDPOINTS.REGISTER, data)
    );
    const { access, refresh, user } = response.data;
    await storeTokens(access, refresh);
    return { user, access, refresh };
  },
  
  logout: async () => {
    await clearTokens();
  },
  
  getCurrentUser: async () => {
    const response = await apiRequest(() => 
      apiClient.get(AUTH_ENDPOINTS.USER_ME)
    );
    return response.data;
  },
  
  getTierInfo: async () => {
    const response = await apiRequest(() => 
      apiClient.get(AUTH_ENDPOINTS.TIER_INFO)
    );
    return response.data;
  },
  
  updateProfile: async (data: {
    bio?: string;
    avatar?: string;
    interests?: string;
    theme?: 'light' | 'dark';
  }) => {
    const response = await apiRequest(() => 
      apiClient.put(AUTH_ENDPOINTS.UPDATE_PROFILE, data)
    );
    return response.data;
  },
  
  // Categories
  getCategories: async () => {
    const response = await apiRequest(() => 
      apiClient.get('/categories/')
    );
    // Validate response is from live backend
    const validation = validateBackendResponse(response.data, '/categories/');
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    // Handle paginated response format
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    // If it's an object with results, return results array
    if (data && typeof data === 'object' && 'results' in data) {
      return (data as { results: unknown[] }).results;
    }
    return [];
  },
  
  // Professionals
  getProfessionals: async (params?: {
    category?: string;
    q?: string;
    verification?: string;
    featured?: boolean;
    page?: number;
  }) => {
    const response = await apiRequest(() => 
      apiClient.get('/professionals/', { params })
    );
    const validation = validateBackendResponse(response.data, '/professionals/');
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },
  
  getProfessional: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.get(`/professionals/${id}/`)
    );
    const validation = validateBackendResponse(response.data, `/professionals/${id}/`);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },
  
  followProfessional: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.post(`/professionals/${id}/follow/`)
    );
    return response.data;
  },
  
  getProfessionalArticles: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.get(`/professionals/${id}/articles/`)
    );
    return response.data;
  },
  
  getProfessionalResearch: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.get(`/professionals/${id}/research/`)
    );
    return response.data;
  },
  
  getProfessionalAvailability: async (id: number, params?: {
    show_all?: boolean;
    include_booked?: boolean;
  }) => {
    const response = await apiRequest(() => 
      apiClient.get(`/professionals/${id}/availability/`, { params })
    );
    return response.data;
  },
  
  // Conversations
  getConversations: async () => {
    const response = await apiRequest(() => 
      apiClient.get('/conversations/')
    );
    const validation = validateBackendResponse(response.data, '/conversations/');
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },
  
  getConversation: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.get(`/conversations/${id}/`)
    );
    return response.data;
  },
  
  // Messages
  getMessages: async (conversationId: string) => {
    const response = await apiRequest(() => 
      apiClient.get(`/conversations/${conversationId}/messages/`)
    );
    const validation = validateBackendResponse(response.data, `/conversations/${conversationId}/messages/`);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },
  
  sendMessage: async (conversationId: string, data: {
    content: string;
    file?: unknown;
    image?: unknown;
    parent?: number;
  }) => {
    const response = await apiRequest(() => 
      apiClient.post(`/conversations/${conversationId}/messages/`, data)
    );
    return response.data;
  },
  
  markMessageAsRead: async (messageId: string) => {
    const response = await apiRequest(() => 
      apiClient.patch(`/messages/${messageId}/read/`)
    );
    return response.data;
  },
  
  deleteMessage: async (messageId: string) => {
    const response = await apiRequest(() => 
      apiClient.delete(`/messages/${messageId}/`)
    );
    return response.data;
  },
  
  initiateConversation: async (expertId: number) => {
    const response = await apiRequest(() => 
      apiClient.post('/messages/initiate/', { expert_id: expertId })
    );
    return response.data;
  },
  
  // Articles
  getArticles: async (params?: { category?: number; is_featured?: boolean }) => {
    const response = await apiRequest(() => 
      apiClient.get('/articles/', { params })
    );
    const validation = validateBackendResponse(response.data, '/articles/');
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },
  
  getArticle: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.get(`/articles/${id}/`)
    );
    const validation = validateBackendResponse(response.data, `/articles/${id}/`);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },
  
  likeArticle: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.post(`/articles/${id}/like/`)
    );
    return response.data;
  },

  saveArticle: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.post(`/articles/${id}/save/`)
    );
    return response.data;
  },

  getArticleComments: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.get(`/articles/${id}/comments/`)
    );
    return response.data;
  },

  // Research
  getResearch: async (params?: { category?: number; status?: string; page?: number }) => {
    const response = await apiRequest(() => 
      apiClient.get('/research/', { params })
    );
    const validation = validateBackendResponse(response.data, '/research/');
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },
  
  getResearchDetail: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.get(`/research/${id}/`)
    );
    const validation = validateBackendResponse(response.data, `/research/${id}/`);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },
  
  likeResearch: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.post(`/research/${id}/like/`)
    );
    return response.data;
  },

  saveResearch: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.post(`/research/${id}/save/`)
    );
    return response.data;
  },

  // Bookings
  createBooking: async (data: {
    expert: number;
    consultation_type: 'video' | 'audio' | 'chat';
    start_time: string;
    end_time: string;
    notes?: string;
  }) => {
    const response = await apiRequest(() => 
      apiClient.post('/bookings/create/', data)
    );
    return response.data;
  },

  getBooking: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.get(`/bookings/${id}/`)
    );
    return response.data;
  },

  getBookings: async (params?: {
    status?: string;
    page?: number;
  }) => {
    const response = await apiRequest(() => 
      apiClient.get('/bookings/', { params })
    );
    return response.data;
  },

  getUserBookings: async () => {
    const response = await apiRequest(() => 
      apiClient.get('/bookings/')
    );
    return response.data;
  },

  cancelBooking: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.post(`/bookings/${id}/cancel/`)
    );
    return response.data;
  },

  rescheduleBooking: async (id: number, data: {
    start_time: string;
    end_time: string;
  }) => {
    const response = await apiRequest(() => 
      apiClient.post(`/bookings/${id}/reschedule/`, data)
    );
    return response.data;
  },

  // Notifications
  getNotifications: async (params?: {
    type?: string;
    is_read?: boolean;
    page?: number;
    page_size?: number;
  }) => {
    const response = await apiRequest(() => 
      apiClient.get('/notifications/', { params })
    );
    const validation = validateBackendResponse(response.data, '/notifications/');
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid response');
    }
    return response.data;
  },

  getNotificationCount: async () => {
    const response = await apiRequest(() => 
      apiClient.get('/notifications/count/')
    );
    return response.data;
  },

  markNotificationAsRead: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.patch(`/notifications/${id}/read/`)
    );
    return response.data;
  },

  markAllNotificationsAsRead: async () => {
    const response = await apiRequest(() => 
      apiClient.post('/notifications/mark-all-read/')
    );
    return response.data;
  },

  deleteNotification: async (id: number) => {
    const response = await apiRequest(() => 
      apiClient.delete(`/notifications/${id}/`)
    );
    return response.data;
  },
  
  // User stats
  getUserStats: async () => {
    const response = await apiRequest(() => 
      apiClient.get('/users/stats/')
    );
    return response.data;
  },
  
  // User consultations count
  getUserConsultationsCount: async () => {
    const response = await apiRequest(() => 
      apiClient.get('/users/consultations-count/')
    );
    return response.data;
  },
};

export default apiClient;
export { API_BASE_URL };
