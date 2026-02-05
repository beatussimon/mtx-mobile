import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';

// Define paginated response type
interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

interface GetArticlesParams {
  category?: number;
  q?: string;
  is_featured?: boolean;
  page?: number;
}

export function useArticles(params?: GetArticlesParams) {
  return useInfiniteQuery({
    queryKey: ['articles', params],
    queryFn: async ({ pageParam = 1 }) => {
      try {
        return await api.getArticles({ ...params, page: pageParam });
      } catch (error) {
        // In dev mode, return dummy articles
        if (__DEV__) {
          console.log('[DEV] Backend unavailable, using dummy articles');
          return {
            count: 2,
            next: null,
            previous: null,
            results: [
              {
                id: 1,
                title: 'Getting Started with Machine Learning',
                content: 'Machine learning is transforming how we approach problems...',
                image: null,
                category: { name: 'Technology' },
                author: { user: { username: 'Dr. Smith' }, photo: null },
                publish_date: new Date().toISOString(),
                like_count: 42,
                comments_count: 15,
              },
              {
                id: 2,
                title: 'The Future of Quantum Computing',
                content: 'Quantum computing promises to revolutionize computation...',
                image: null,
                category: { name: 'Science' },
                author: { user: { username: 'Prof. Johnson' }, photo: null },
                publish_date: new Date().toISOString(),
                like_count: 78,
                comments_count: 32,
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

export function useArticle(id: number) {
  return useQuery({
    queryKey: ['article', id],
    queryFn: () => api.getArticle(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
}

export function useLikeArticle() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.likeArticle(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['article', id] });
      queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
  });
}

export function useSaveArticle() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.saveArticle(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['article', id] });
      queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
  });
}

export function useArticleComments(id: number) {
  return useQuery({
    queryKey: ['articleComments', id],
    queryFn: () => api.getArticleComments(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}
