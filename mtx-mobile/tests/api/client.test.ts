/**
 * Tests for API client configuration
 */

import { API_BASE_URL } from '../../src/utils/api-constants';

describe('API Configuration', () => {
  describe('API Constants', () => {
    it('should have correct base URL configured', () => {
      expect(API_BASE_URL).toBe('http://127.0.0.1:8000/api/v1');
    });

    it('should have correct auth endpoints', () => {
      const { AUTH_ENDPOINTS } = require('../../src/utils/api-constants');
      
      expect(AUTH_ENDPOINTS.LOGIN).toBe('/v1/auth/login/');
      expect(AUTH_ENDPOINTS.REGISTER).toBe('/v1/auth/register/');
      expect(AUTH_ENDPOINTS.TOKEN_REFRESH).toBe('/v1/auth/token/refresh/');
      expect(AUTH_ENDPOINTS.USER_ME).toBe('/v1/auth/user/me/');
      expect(AUTH_ENDPOINTS.TIER_INFO).toBe('/v1/users/tier-info/');
      expect(AUTH_ENDPOINTS.UPDATE_PROFILE).toBe('/v1/users/profile/update/');
    });

    it('should have correct storage keys', () => {
      const { STORAGE_KEYS } = require('../../src/utils/api-constants');
      
      expect(STORAGE_KEYS.ACCESS_TOKEN).toBe('access_token');
      expect(STORAGE_KEYS.REFRESH_TOKEN).toBe('refresh_token');
      expect(STORAGE_KEYS.USER_DATA).toBe('user_data');
    });
  });

  describe('API Endpoints Helper Functions', () => {
    it('should generate correct professional endpoints', () => {
      const { API_ENDPOINTS } = require('../../src/utils/api-constants');
      
      expect(API_ENDPOINTS.PROFESSIONALS).toBe('/v1/professionals/');
      expect(API_ENDPOINTS.PROFESSIONAL_FOLLOW(1)).toBe('/v1/professionals/1/follow/');
      expect(API_ENDPOINTS.PROFESSIONAL_ARTICLES(1)).toBe('/v1/professionals/1/articles/');
      expect(API_ENDPOINTS.PROFESSIONAL_RESEARCH(1)).toBe('/v1/professionals/1/research/');
      expect(API_ENDPOINTS.PROFESSIONAL_AVAILABILITY(1)).toBe('/v1/professionals/1/availability/');
    });

    it('should generate correct conversation endpoints', () => {
      const { API_ENDPOINTS } = require('../../src/utils/api-constants');
      
      expect(API_ENDPOINTS.CONVERSATIONS).toBe('/v1/conversations/');
      expect(API_ENDPOINTS.CONVERSATION_MESSAGES('123')).toBe('/v1/conversations/123/messages/');
    });

    it('should generate correct message endpoints', () => {
      const { API_ENDPOINTS } = require('../../src/utils/api-constants');
      
      expect(API_ENDPOINTS.MESSAGES).toBe('/v1/messages/');
      expect(API_ENDPOINTS.MESSAGE_READ('456')).toBe('/v1/messages/456/read/');
      expect(API_ENDPOINTS.MESSAGE_DELETE('456')).toBe('/v1/messages/456/');
    });

    it('should generate correct article endpoints', () => {
      const { API_ENDPOINTS } = require('../../src/utils/api-constants');
      
      expect(API_ENDPOINTS.ARTICLES).toBe('/v1/articles/');
      expect(API_ENDPOINTS.ARTICLE_LIKE(1)).toBe('/v1/articles/1/like/');
    });

    it('should generate correct research endpoints', () => {
      const { API_ENDPOINTS } = require('../../src/utils/api-constants');
      
      expect(API_ENDPOINTS.RESEARCH).toBe('/v1/research/');
      expect(API_ENDPOINTS.RESEARCH_LIKE(1)).toBe('/v1/research/1/like/');
    });
  });
});

describe('Type Definitions', () => {
  it('should export required types', () => {
    const types = require('../../src/types/api');
    
    expect(typeof types.User).toBe('object');
    expect(typeof types.UserProfile).toBe('object');
    expect(typeof types.LoginCredentials).toBe('object');
    expect(typeof types.RegisterData).toBe('object');
    expect(typeof types.AuthResponse).toBe('object');
  });
});
