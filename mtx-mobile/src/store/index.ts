import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserProfile } from '@/types/api';

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  profile: UserProfile | null;
  loading: boolean;
  tier: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setTier: (tier: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => {
      return {
        user: null,
        token: null,
        isAuthenticated: false,
        profile: null,
        loading: false,
        tier: null,
        setUser: (user) => set({ user, isAuthenticated: !!user }),
        setToken: (token) => set({ token }),
        setProfile: (profile) => set({ profile }),
        setLoading: (loading) => set({ loading }),
        setTier: (tier) => set({ tier }),
        logout: () => set({ user: null, token: null, isAuthenticated: false, profile: null, loading: false, tier: null }),
      };
    },
    {
      name: 'auth-storage',
    }
  )
);
