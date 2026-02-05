import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';

// Define paginated response type
interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      try {
        return await api.getCategories();
      } catch (error) {
        // In dev mode, return dummy categories
        if (__DEV__) {
          console.log('[DEV] Backend unavailable, using dummy categories');
          return [
            { id: 1, name: 'Technology' },
            { id: 2, name: 'Science' },
            { id: 3, name: 'Health' },
            { id: 4, name: 'Business' },
            { id: 5, name: 'Education' },
          ];
        }
        throw error;
      }
    },
    staleTime: 30 * 60 * 1000,
  });
}

interface GetProfessionalsParams {
  category?: string;
  q?: string;
  verification?: string;
  featured?: boolean;
  page?: number;
}

export function useProfessionals(params?: GetProfessionalsParams) {
  return useInfiniteQuery({
    queryKey: ['professionals', params],
    queryFn: async ({ pageParam = 1 }) => {
      try {
        return await api.getProfessionals({ ...params, page: pageParam });
      } catch (error) {
        // In dev mode, return dummy professionals
        if (__DEV__) {
          console.log('[DEV] Backend unavailable, using dummy professionals');
          return {
            count: 3,
            next: null,
            previous: null,
            results: [
              {
                id: 1,
                user: { username: 'Dr. Smith', first_name: 'John', last_name: 'Smith' },
                photo: null,
                field: { name: 'Computer Science' },
                subfield: 'AI & Machine Learning',
                verification_level: 'gold',
                average_rating: 4.8,
                follower_count: 1500,
                allow_instant_messaging: true,
              },
              {
                id: 2,
                user: { username: 'Prof. Johnson', first_name: 'Sarah', last_name: 'Johnson' },
                photo: null,
                field: { name: 'Physics' },
                subfield: 'Quantum Physics',
                verification_level: 'green',
                average_rating: 4.5,
                follower_count: 980,
                allow_instant_messaging: true,
              },
              {
                id: 3,
                user: { username: 'Dr. Williams', first_name: 'Michael', last_name: 'Williams' },
                photo: null,
                field: { name: 'Medicine' },
                subfield: 'Cardiology',
                verification_level: 'gold',
                average_rating: 4.9,
                follower_count: 2100,
                allow_instant_messaging: false,
              },
            ],
          };
        }
        throw error;
      }
    },
    getNextPageParam: (lastPage: PaginatedResponse<unknown>) => {
      if (lastPage.next) {
        const url = new URL(lastPage.next);
        const page = url.searchParams.get('page');
        return page ? parseInt(page, 10) : undefined;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProfessional(id: number) {
  return useQuery({
    queryKey: ['professional', id],
    queryFn: () => api.getProfessional(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
}

export function useFollowProfessional() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.followProfessional(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['professional', id] });
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
    },
  });
}

export function useProfessionalArticles(id: number) {
  return useQuery({
    queryKey: ['professionalArticles', id],
    queryFn: () => api.getProfessionalArticles(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProfessionalResearch(id: number) {
  return useQuery({
    queryKey: ['professionalResearch', id],
    queryFn: () => api.getProfessionalResearch(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProfessionalAvailability(id: number, params?: {
  show_all?: boolean;
  include_booked?: boolean;
}) {
  return useQuery({
    queryKey: ['professionalAvailability', id, params],
    queryFn: () => api.getProfessionalAvailability(id, params),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: {
      expert: number;
      consultation_type: 'video' | 'audio' | 'chat';
      start_time: string;
      end_time: string;
      notes?: string;
    }) => api.createBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useBooking(id: number) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => api.getBooking(id),
    enabled: !!id,
  });
}

export function useUserBookings() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: () => api.getUserBookings(),
    staleTime: 5 * 60 * 1000,
  });
}
