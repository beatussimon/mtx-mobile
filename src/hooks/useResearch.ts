import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';

// Define paginated response type
interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

interface GetResearchParams {
  category?: number;
  q?: string;
  status?: string;
  page?: number;
}

export function useResearch(params?: GetResearchParams) {
  return useInfiniteQuery({
    queryKey: ['research', params],
    queryFn: async ({ pageParam = 1 }) => {
      try {
        return await api.getResearch({ ...params, page: pageParam });
      } catch (error) {
        // In dev mode, return dummy research
        if (__DEV__) {
          console.log('[DEV] Backend unavailable, using dummy research');
          return {
            count: 2,
            next: null,
            previous: null,
            results: [
              {
                id: 1,
                title: 'Advances in Neural Network Architectures',
                abstract: 'This paper explores new architectures for deep learning...',
                author: { user: { username: 'Dr. Smith' }, photo: null },
                category: { name: 'AI' },
                status: 'published',
                publish_date: new Date().toISOString(),
                like_count: 156,
                download_count: 89,
              },
              {
                id: 2,
                title: 'Quantum Error Correction Methods',
                abstract: 'Novel approaches to error correction in quantum systems...',
                author: { user: { username: 'Prof. Johnson' }, photo: null },
                category: { name: 'Physics' },
                status: 'published',
                publish_date: new Date().toISOString(),
                like_count: 234,
                download_count: 167,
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

export function useResearchDetail(id: number) {
  return useQuery({
    queryKey: ['research', id],
    queryFn: () => api.getResearchDetail(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
}

export function useLikeResearch() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.likeResearch(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['research', id] });
      queryClient.invalidateQueries({ queryKey: ['research'] });
    },
  });
}

export function useSaveResearch() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.saveResearch(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['research', id] });
      queryClient.invalidateQueries({ queryKey: ['research'] });
    },
  });
}
