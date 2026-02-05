import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { Message as ApiMessage, Conversation as ApiConversation } from '../types/api';

export interface Message {
  id: string | number;
  sender_id?: string;
  sender?: { id: number; username: string };
  receiver_id?: string;
  content: string;
  created_at?: string;
  timestamp?: string;
  read?: boolean;
  is_read?: boolean;
}

export interface Conversation {
  id: number;
  participants: { id: number; username: string }[];
  participant_id?: string;
  participant_name?: string;
  participant_avatar?: string;
  subject: string;
  last_message?: { content: string; timestamp: string };
  last_message_time?: string;
  unread_count: number;
  consultation_status?: { can_send_messages?: boolean };
}

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      try {
        return await api.getConversations();
      } catch (error) {
        // In dev mode, return dummy conversations
        if (__DEV__) {
          console.log('[DEV] Backend unavailable, using dummy conversations');
          return [
            {
              id: 1,
              other_user: { id: 2, username: 'Dr. Smith', avatar: null },
              subject: 'ML Consultation',
              last_message: { content: 'Sure, let me check my schedule...', timestamp: new Date(Date.now() - 3600000).toISOString() },
              unread_count: 1,
            },
            {
              id: 2,
              other_user: { id: 3, username: 'Prof. Johnson', avatar: null },
              subject: 'Research Discussion',
              last_message: { content: 'Thanks for your interest!', timestamp: new Date(Date.now() - 86400000).toISOString() },
              unread_count: 0,
            },
          ];
        }
        throw error;
      }
    },
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      try {
        return await api.getMessages(conversationId);
      } catch (error) {
        // In dev mode, return dummy messages
        if (__DEV__) {
          console.log('[DEV] Backend unavailable, using dummy messages');
          return [
            {
              id: 1,
              sender: { id: 1, username: 'demo_user' },
              content: 'Hi, I would like to discuss your research on ML.',
              timestamp: new Date(Date.now() - 7200000).toISOString(),
              is_read: true,
            },
            {
              id: 2,
              sender: { id: 2, username: 'Dr. Smith' },
              content: 'Hello! I would be happy to discuss it with you. What specific aspects are you interested in?',
              timestamp: new Date(Date.now() - 3600000).toISOString(),
              is_read: false,
            },
          ];
        }
        throw error;
      }
    },
    enabled: !!conversationId,
    staleTime: 10 * 1000, // 10 seconds
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: string; content: string }) => {
      return api.sendMessage(conversationId, { content });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useMarkMessageAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (messageId: string) => {
      return api.markMessageAsRead(messageId);
    },
    onSuccess: (_, messageId) => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (messageId: string) => {
      return api.deleteMessage(messageId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}
