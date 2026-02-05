import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { api } from '../api/client';
import { useAuthStore, AuthState } from '../store';
import type { LoginCredentials, RegisterData, UserProfile } from '../types/api';

// Development mode flag - set to true to allow dummy login when backend is unavailable
const DEV_MODE = process.env.EXPO_PUBLIC_DEV_MODE === 'true' || __DEV__;

// Dummy user for development
const DUMMY_USER = {
  id: 1,
  username: 'demo_user',
  email: 'demo@example.com',
  first_name: 'Demo',
  last_name: 'User',
};

const DUMMY_TIER = {
  tier: 'premium',
  display_tier: 'Premium',
  can_initiate_consultation: true,
  consultations_remaining: 10,
};

export function useLogin() {
  const setUser = useAuthStore((state: AuthState) => state.setUser);
  const setProfile = useAuthStore((state: AuthState) => state.setProfile);
  const setTier = useAuthStore((state: AuthState) => state.setTier);
  const setLoading = useAuthStore((state: AuthState) => state.setLoading);
  
  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      setLoading(true);
      
      // In development mode, try real API first, fall back to dummy
      if (DEV_MODE) {
        try {
          return await api.login(credentials.username, credentials.password);
        } catch (error) {
          // Allow any credentials in dev mode for testing
          console.log('[DEV] Backend unavailable, using dummy login');
          // @ts-ignore - return dummy response
          return {
            user: DUMMY_USER,
            access: 'dummy_access_token',
            refresh: 'dummy_refresh_token',
          };
        }
      }
      
      return api.login(credentials.username, credentials.password);
    },
    onSuccess: (data: any) => {
      setUser(data.user);
      
      // In dev mode with dummy data, set dummy tier
      if (DEV_MODE && !data.access) {
        setTier(DUMMY_TIER);
      } else {
        // Fetch user profile
        api.getCurrentUser().then((profile) => {
          setProfile(profile as unknown as UserProfile);
        }).catch((err: Error) => {
          console.error('Failed to fetch user profile:', err.message);
        });
      }
      
      // Navigate to tabs on successful login
      router.replace('/(tabs)/home');
    },
    onError: (error: Error) => {
      setLoading(false);
      console.error('Login mutation error:', error.message);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
}

export function useRegister() {
  const setUser = useAuthStore((state: AuthState) => state.setUser);
  const setProfile = useAuthStore((state: AuthState) => state.setProfile);
  const setTier = useAuthStore((state: AuthState) => state.setTier);
  const setLoading = useAuthStore((state: AuthState) => state.setLoading);
  
  return useMutation({
    mutationFn: async (data: RegisterData) => {
      setLoading(true);
      
      // In development mode, try real API first, fall back to dummy
      if (DEV_MODE) {
        try {
          return await api.register(data);
        } catch (error) {
          // Allow any registration in dev mode for testing
          console.log('[DEV] Backend unavailable, using dummy registration');
          // @ts-ignore - return dummy response
          return {
            user: {
              ...DUMMY_USER,
              username: data.username,
              email: data.email,
            },
            access: 'dummy_access_token',
            refresh: 'dummy_refresh_token',
          };
        }
      }
      
      return api.register(data);
    },
    onSuccess: (data: any) => {
      setUser(data.user);
      
      // In dev mode with dummy data, set dummy tier
      if (DEV_MODE && !data.access) {
        setTier(DUMMY_TIER);
      } else {
        api.getCurrentUser().then((profile) => {
          setProfile(profile as unknown as UserProfile);
        }).catch((err: Error) => {
          console.error('Failed to fetch user profile:', err.message);
        });
      }
      
      // Navigate to tabs on successful registration
      router.replace('/(tabs)/home');
    },
    onError: (error: Error) => {
      setLoading(false);
      console.error('Registration mutation error:', error.message);
    },
    onSettled: () => {
      setLoading(false);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const logoutStore = useAuthStore((state: AuthState) => state.logout);
  
  return useMutation({
    mutationFn: async () => {
      await api.logout();
    },
    onSuccess: () => {
      logoutStore();
      queryClient.clear();
      // Navigate to login screen
      router.replace('/(auth)/login');
    },
    onError: (error: Error) => {
      // Even on error, clear local state
      logoutStore();
      queryClient.clear();
      router.replace('/(auth)/login');
      console.error('Logout error:', error.message);
    },
  });
}

export function useCurrentUser() {
  const isAuthenticated = useAuthStore((state: AuthState) => state.isAuthenticated);
  const setProfile = useAuthStore((state: AuthState) => state.setProfile);
  
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      try {
        const user = await api.getCurrentUser();
        setProfile(user as unknown as UserProfile);
        return user;
      } catch (error) {
        // In dev mode, return dummy user
        if (DEV_MODE) {
          console.log('[DEV] Backend unavailable, using dummy user');
          setProfile(DUMMY_USER as unknown as UserProfile);
          return DUMMY_USER;
        }
        throw error;
      }
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useTierInfo() {
  const isAuthenticated = useAuthStore((state: AuthState) => state.isAuthenticated);
  const setTier = useAuthStore((state: AuthState) => state.setTier);
  
  return useQuery({
    queryKey: ['tierInfo'],
    queryFn: async () => {
      try {
        const data = await api.getTierInfo();
        setTier(data.tier);
        return data;
      } catch (error) {
        // In dev mode, return dummy tier
        if (DEV_MODE) {
          console.log('[DEV] Backend unavailable, using dummy tier info');
          setTier(DUMMY_TIER.tier);
          return DUMMY_TIER;
        }
        throw error;
      }
    },
    enabled: isAuthenticated,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const setProfile = useAuthStore((state: AuthState) => state.setProfile);
  
  return useMutation({
    mutationFn: async (data: {
      bio?: string;
      avatar?: string;
      interests?: string;
      theme?: 'light' | 'dark';
    }) => {
      return api.updateProfile(data);
    },
    onSuccess: (data) => {
      setProfile(data as unknown as UserProfile);
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
    },
    onError: (error: Error) => {
      console.error('Update profile error:', error.message);
    },
  });
}
