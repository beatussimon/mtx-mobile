/**
 * Tests for Auth Store
 */

import { useAuthStore, AuthState } from '../../src/store';
import type { User, UserProfile } from '../../src/types/api';

describe('Auth Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      profile: null,
      loading: false,
      tier: null,
    });
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = useAuthStore.getState();
      
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.profile).toBeNull();
      expect(state.loading).toBe(false);
      expect(state.tier).toBeNull();
    });
  });

  describe('setUser', () => {
    it('should set user and update isAuthenticated', () => {
      const mockUser: User = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        first_name: 'Test',
        last_name: 'User',
        date_joined: '2024-01-01',
        verification_level: null,
      };
      
      useAuthStore.getState().setUser(mockUser);
      
      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
    });

    it('should set isAuthenticated to false when user is null', () => {
      const mockUser: User = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        first_name: 'Test',
        last_name: 'User',
        date_joined: '2024-01-01',
        verification_level: null,
      };
      
      useAuthStore.getState().setUser(mockUser);
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
      
      useAuthStore.getState().setUser(null);
      expect(useAuthStore.getState().user).toBeNull();
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
    });
  });

  describe('setToken', () => {
    it('should set token', () => {
      const token = 'test-token-123';
      
      useAuthStore.getState().setToken(token);
      
      expect(useAuthStore.getState().token).toBe(token);
    });

    it('should handle null token', () => {
      useAuthStore.getState().setToken('test-token');
      expect(useAuthStore.getState().token).toBe('test-token');
      
      useAuthStore.getState().setToken(null);
      expect(useAuthStore.getState().token).toBeNull();
    });
  });

  describe('setProfile', () => {
    it('should set profile', () => {
      const mockProfile: UserProfile = {
        id: 1,
        user: {} as User,
        tier: 'basic',
        bio: 'Test bio',
        avatar: 'https://example.com/avatar.jpg',
        interests: 'testing',
        last_seen: '2024-01-01',
        theme: 'light',
        created_at: '2024-01-01',
        updated_at: '2024-01-01',
        is_basic: true,
        is_plus: false,
        is_premium: false,
        can_initiate_consultation: false,
        can_post_content: true,
        can_sell_items: false,
        display_tier: 'Basic',
      };
      
      useAuthStore.getState().setProfile(mockProfile);
      
      expect(useAuthStore.getState().profile).toEqual(mockProfile);
    });
  });

  describe('setLoading', () => {
    it('should set loading state', () => {
      expect(useAuthStore.getState().loading).toBe(false);
      
      useAuthStore.getState().setLoading(true);
      expect(useAuthStore.getState().loading).toBe(true);
      
      useAuthStore.getState().setLoading(false);
      expect(useAuthStore.getState().loading).toBe(false);
    });
  });

  describe('setTier', () => {
    it('should set tier', () => {
      expect(useAuthStore.getState().tier).toBeNull();
      
      useAuthStore.getState().setTier('premium');
      expect(useAuthStore.getState().tier).toBe('premium');
    });
  });

  describe('logout', () => {
    it('should clear all state on logout', () => {
      // Set up some state
      const mockUser: User = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        first_name: 'Test',
        last_name: 'User',
        date_joined: '2024-01-01',
        verification_level: null,
      };
      
      useAuthStore.setState({
        user: mockUser,
        token: 'test-token',
        isAuthenticated: true,
        profile: {} as UserProfile,
        loading: true,
        tier: 'premium',
      });
      
      // Perform logout
      useAuthStore.getState().logout();
      
      // Verify all state is cleared
      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.profile).toBeNull();
      expect(state.loading).toBe(false);
      expect(state.tier).toBeNull();
    });
  });
});
