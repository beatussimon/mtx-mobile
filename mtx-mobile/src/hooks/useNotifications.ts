import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { Notification, NotificationFilters } from '../types/api';

// Define paginated response type
interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

interface GetNotificationsParams extends NotificationFilters {
  page?: number;
}

export function useNotifications(params?: GetNotificationsParams) {
  return useInfiniteQuery({
    queryKey: ['notifications', params],
    queryFn: async ({ pageParam = 1 }) => {
      try {
        return await api.getNotifications({ ...params, page: pageParam });
      } catch (error) {
        // In dev mode, return dummy notifications
        if (__DEV__) {
          console.log('[DEV] Backend unavailable, using dummy notifications');
          return {
            count: 3,
            next: null,
            previous: null,
            results: [
              {
                id: 1,
                type: 'like',
                verb: 'liked your article',
                message: 'Dr. Smith liked your article',
                is_read: false,
                timestamp: new Date(Date.now() - 3600000).toISOString(),
              },
              {
                id: 2,
                type: 'follow',
                verb: 'started following you',
                message: 'Prof. Johnson started following you',
                is_read: false,
                timestamp: new Date(Date.now() - 86400000).toISOString(),
              },
              {
                id: 3,
                type: 'comment',
                verb: 'commented on your research',
                message: 'Dr. Williams commented on your research',
                is_read: true,
                timestamp: new Date(Date.now() - 172800000).toISOString(),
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
    staleTime: 30 * 1000, // 30 seconds - notifications change frequently
  });
}

export function useNotificationCount() {
  return useQuery({
    queryKey: ['notificationCount'],
    queryFn: async () => {
      try {
        return await api.getNotificationCount();
      } catch (error) {
        // In dev mode, return dummy count
        if (__DEV__) {
          console.log('[DEV] Backend unavailable, using dummy notification count');
          return { count: 2 };
        }
        throw error;
      }
    },
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.markNotificationAsRead(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notificationCount'] });
      // Update the specific notification in the cache
      queryClient.setQueryData(['notifications'], (old: PaginatedResponse<Notification> | undefined) => {
        if (!old) return old;
        return {
          ...old,
          results: old.results.map((n) =>
            n.id === id ? { ...n, is_read: true } : n
          ),
        };
      });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.markAllNotificationsAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notificationCount'] });
      // Update all notifications to read in the cache
      queryClient.setQueryData(['notifications'], (old: PaginatedResponse<Notification> | undefined) => {
        if (!old) return old;
        return {
          ...old,
          results: old.results.map((n) => ({ ...n, is_read: true })),
        };
      });
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.deleteNotification(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notificationCount'] });
      // Remove the deleted notification from the cache
      queryClient.setQueryData(['notifications'], (old: PaginatedResponse<Notification> | undefined) => {
        if (!old) return old;
        return {
          ...old,
          results: old.results.filter((n) => n.id !== id),
          count: old.count - 1,
        };
      });
    },
  });
}
