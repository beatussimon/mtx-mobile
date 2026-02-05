import { useState } from 'react';
import { FlatList, View, Text, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../../src/components/Avatar';
import { CardSkeleton } from '../../src/components/Loader';
import { useConversations } from '../../src/hooks/useMessages';

export default function MessagesIndex() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { 
    data: conversationsData, 
    isLoading, 
    isError, 
    error, 
    refetch 
  } = useConversations();

  const conversations = conversationsData || [];

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleRetry = () => {
    refetch();
  };

  const formatRelativeTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return 'now';
      if (minutes < 60) return `${minutes}m`;
      if (hours < 24) return `${hours}h`;
      if (days < 7) return `${days}d`;
      return date.toLocaleDateString();
    } catch {
      return '';
    }
  };

  const renderConversation = ({ item }: { item: any }) => {
    const other = item.other_user || item.participants?.find((p: any) => p.id !== item.current_user_id);
    const otherName = other?.username || 'Unknown User';
    const otherAvatar = other?.avatar || other?.photo || null;
    const lastMessageTime = item.last_message?.timestamp || item.updated_at;
    
    return (
      <TouchableOpacity
        style={styles.conversationItem}
        onPress={() => router.push(`/messages/${item.id}`)}
      >
        <Avatar
          source={otherAvatar ? { uri: otherAvatar } : null}
          name={otherName}
          size="md"
        />
        <View style={styles.conversationContent}>
          <View style={styles.conversationHeader}>
            <Text style={styles.conversationName}>{otherName}</Text>
            <Text style={styles.conversationTime}>
              {lastMessageTime ? formatRelativeTime(lastMessageTime) : ''}
            </Text>
          </View>
          <Text style={styles.conversationSubject} numberOfLines={1}>
            {item.subject}
          </Text>
        </View>
        {item.unread_count > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unread_count}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      {[1, 2, 3].map((i) => (
        <CardSkeleton key={i} />
      ))}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>💬</Text>
      <Text style={styles.emptyTitle}>No messages yet</Text>
      <Text style={styles.emptySubtitle}>Start a conversation with an expert</Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
      <Text style={styles.errorTitle}>Unable to load messages</Text>
      <Text style={styles.errorSubtitle}>
        {error?.message || 'Please check your connection and try again'}
      </Text>
      <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
        <Text style={styles.retryText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>
      <FlatList
        data={conversations}
        renderItem={renderConversation}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListHeaderComponent={isLoading ? renderLoading() : null}
        ListEmptyComponent={!isLoading ? (isError ? renderErrorState() : renderEmptyState()) : null}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#0f172a' },
  list: { paddingVertical: 8 },
  loadingContainer: { padding: 16, gap: 12 },
  conversationItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', backgroundColor: '#ffffff' },
  conversationContent: { flex: 1, marginLeft: 12 },
  conversationHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  conversationName: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  conversationTime: { fontSize: 12, color: '#9ca3af' },
  conversationSubject: { fontSize: 14, color: '#475569', marginTop: 2 },
  unreadBadge: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#0ea5e9', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  unreadText: { color: '#ffffff', fontSize: 12, fontWeight: 'bold' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#0f172a' },
  emptySubtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorTitle: { fontSize: 18, fontWeight: '600', color: '#0f172a', marginTop: 16 },
  errorSubtitle: { fontSize: 14, color: '#64748b', marginTop: 4, textAlign: 'center' },
  retryButton: { marginTop: 16, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: '#0ea5e9', borderRadius: 8 },
  retryText: { fontSize: 14, fontWeight: '600', color: '#ffffff' },
});
