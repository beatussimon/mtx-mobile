// Storage keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
};

// API Base URL constant for easy access
export const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

// Auth endpoints - already includes v1 from base URL
export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login/',
  REGISTER: '/auth/register/',
  TOKEN_REFRESH: '/auth/token/refresh/',
  USER_ME: '/auth/user/me/',
  TIER_INFO: '/users/tier-info/',
  UPDATE_PROFILE: '/users/profile/update/',
};

// API endpoints - already includes v1 from base URL
export const API_ENDPOINTS = {
  // Categories
  CATEGORIES: '/categories/',
  
  // Professionals
  PROFESSIONALS: '/professionals/',
  PROFESSIONAL_FOLLOW: (id: number) => `/professionals/${id}/follow/`,
  PROFESSIONAL_ARTICLES: (id: number) => `/professionals/${id}/articles/`,
  PROFESSIONAL_RESEARCH: (id: number) => `/professionals/${id}/research/`,
  PROFESSIONAL_AVAILABILITY: (id: number) => `/professionals/${id}/availability/`,
  
  // Conversations
  CONVERSATIONS: '/conversations/',
  CONVERSATION_MESSAGES: (id: string) => `/conversations/${id}/messages/`,
  
  // Messages
  MESSAGES: '/messages/',
  MESSAGE_READ: (id: string) => `/messages/${id}/read/`,
  MESSAGE_DELETE: (id: string) => `/messages/${id}/`,
  INITIATE_CONVERSATION: '/messages/initiate/',
  
  // Articles
  ARTICLES: '/articles/',
  ARTICLE_LIKE: (id: number) => `/articles/${id}/like/`,
  
  // Research
  RESEARCH: '/research/',
  RESEARCH_LIKE: (id: number) => `/research/${id}/like/`,

  // Bookings
  BOOKINGS: '/bookings/',
  BOOKING_CREATE: '/bookings/create/',
  BOOKING_DETAIL: (id: number) => `/bookings/${id}/`,

  // Notifications
  NOTIFICATIONS: '/notifications/',
  NOTIFICATION_MARK_READ: (id: number) => `/notifications/${id}/read/`,
  NOTIFICATIONS_MARK_ALL_READ: '/notifications/mark-all-read/',
  NOTIFICATION_DELETE: (id: number) => `/notifications/${id}/`,
  NOTIFICATION_COUNT: '/notifications/unread-count/',

  // User Stats
  USER_STATS: '/users/stats/',
  USER_CONSULTATIONS_COUNT: '/users/consultations-count/',
};
