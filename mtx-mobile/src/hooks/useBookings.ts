import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';

// Booking types
export interface Booking {
  id: number;
  expert: {
    id: number;
    user: {
      username: string;
    };
    photo: string | null;
    field?: {
      name: string;
    };
    subfield?: string;
  };
  client: {
    id: number;
    username: string;
  };
  consultation_type: 'video' | 'audio' | 'chat';
  start_time: string;
  end_time: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  notes?: string;
  total_cost: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

interface GetBookingsParams {
  status?: string;
  page?: number;
}

export function useBookings(params?: GetBookingsParams) {
  return useInfiniteQuery({
    queryKey: ['bookings', params],
    queryFn: ({ pageParam = 1 }) => api.getBookings({ ...params, page: pageParam }),
    getNextPageParam: (lastPage: PaginatedResponse<unknown>) => {
      if (lastPage.next) {
        const url = new URL(lastPage.next);
        const page = url.searchParams.get('page');
        return page ? parseInt(page, 10) : undefined;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
  });
}

export function useBooking(id: number) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => api.getBooking(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.cancelBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useRescheduleBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { start_time: string; end_time: string } }) =>
      api.rescheduleBooking(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}
