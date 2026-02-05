import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../src/components/Avatar';
import { Loader } from '../src/components/Loader';
import { useNotifications, useMarkAllNotificationsAsRead, useDeleteNotification } from '../src/hooks/useNotifications';
import type { Notification } from '../src/types/api';

const NOTIFICATION_TYPES = [
  { id: 'all', label: 'All' },
  { id: 'message', label: 'Messages' },
  { id: 'article', label: 'Articles' },
  { id: 'research', label: 'Research' },
  { id: 'booking', label: 'Bookings' },
];

export default function NotificationsScreen() {
  const [activeTab, setActiveTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);

  // Use the notifications hook for data fetching
  const { 
    data: notificationsData, 
    isLoading, 
    isError, 
    error, 
    refetch 
  } = useNotifications({ 
    type: activeTab === 'all' ? undefined : (activeTab as any)
  });

  const markAllAsRead = useMarkAllNotificationsAsRead();
  const deleteNotification = useDeleteNotification();

  // Flatten notifications from paginated response
  const notifications = notificationsData?.pages.flatMap((page: any) => page.results || []) || [];

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleRetry = () => {
    refetch();
  };

  const unreadCount = notifications.filter((n: Notification) => !n.is_read).length;

  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return 'Just now';
      if (minutes < 60) return `${minutes}m ago`;
      if (hours < 24) return `${hours}h ago`;
      if (days < 7) return `${days}d ago`;
      return date.toLocaleDateString();
    } catch {
      return '';
    }
  };

  const getNotificationIcon = (verb: string) => {
    if (verb?.includes('like')) return 'heart';
    if (verb?.includes('comment')) return 'chatbubble';
    if (verb?.includes('follow')) return 'person-add';
    if (verb?.includes('message')) return 'mail';
    if (verb?.includes('booking')) return 'calendar';
    return 'notifications';
  };

  const handleNotificationPress = (notification: Notification) => {
    // Navigate based on notification type
    const data = notification.data || {};
    if (data.conversation_id) {
      require('expo-router').router.push(`/messages/${data.conversation_id}`);
    } else if (data.article_id) {
      require('expo-router').router.push(`/articles/${data.article_id}`);
    } else if (data.research_id) {
      require('expo-router').router.push(`/research/${data.research_id}`);
    } else if (data.booking_id) {
      require('expo-router').router.push(`/bookings/${data.booking_id}`);
    } else if (data.professional_id) {
      require('expo-router').router.push(`/professionals/${data.professional_id}`);
    }
  };

  const handleMarkAllAsRead = async () => {
    setIsMarkingAllRead(true);
    try {
      await markAllAsRead.mutateAsync();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    } finally {
      setIsMarkingAllRead(false);
    }
  };

  const handleDeleteNotification = async (id: number) => {
    try {
      await deleteNotification.mutateAsync(id);
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const renderNotification = ({ item }: { item: any }) => {
    const icon = getNotificationIcon(item.type || item.verb || '');
    const actorName = item.actor?.first_name && item.actor?.last_name 
      ? `${item.actor.first_name} ${item.actor.last_name}`
      : item.actor?.username || 'Someone';
    const actorAvatar = item.actor?.photo || null;
    
    return (
      <TouchableOpacity
        style={[styles.notificationItem, !item.is_read && styles.unreadItem]}
        onPress={() => handleNotificationPress(item)}
        onLongPress={() => handleDeleteNotification(item.id)}
      >
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <Avatar
            source={actorAvatar ? { uri: actorAvatar } : null}
            name={actorName}
            size="md"
          />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.contentHeader}>
            <View style={styles.contentMain}>
              <Text style={styles.actorName}>{actorName}</Text>
              <Text style={styles.notificationMessage}>{item.message}</Text>
            </View>
            <View style={styles.timeContainer}>
              <Text style={styles.timestamp}>{formatTimestamp(item.created_at)}</Text>
              {!item.is_read && <View style={styles.unreadDot} />}
            </View>
          </View>

          {item.data?.preview_text && (
            <View style={styles.previewContainer}>
              <Text style={styles.previewText} numberOfLines={2}>
                {item.data.preview_text}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const messages = {
    all: {
      icon: 'notifications-outline',
      title: 'No notifications yet',
      subtitle: "We'll notify you when something happens",
    },
    message: {
      icon: 'mail-outline',
      title: 'No messages',
      subtitle: "You don't have any messages yet",
    },
    article: {
      icon: 'document-text-outline',
      title: 'No article notifications',
      subtitle: "You're all caught up on articles",
    },
    research: {
      icon: 'library-outline',
      title: 'No research updates',
      subtitle: "You're all caught up on research",
    },
    booking: {
      icon: 'calendar-outline',
      title: 'No booking updates',
      subtitle: "You're all caught up on bookings",
    },
  };

  if (isLoading && !refreshing) {
    return <Loader fullScreen text="Loading notifications..." />;
  }

  if (isError && !refreshing) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
        <Text style={styles.errorTitle}>Unable to load notifications</Text>
        <Text style={styles.errorSubtitle}>
          {error?.message || 'Please check your connection and try again'}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <TouchableOpacity
              style={styles.markAllReadButton}
              onPress={handleMarkAllAsRead}
              disabled={isMarkingAllRead}
            >
              <Text
                style={[
                  styles.markAllReadText,
                  isMarkingAllRead && styles.markingAllReadText,
                ]}
              >
                {isMarkingAllRead ? 'Marking...' : `${unreadCount} unread`}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabsContainer}
          contentContainerStyle={styles.tabsContent}
        >
          {NOTIFICATION_TYPES.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.activeTab]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text
                style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Notifications List */}
      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name={messages[activeTab as keyof typeof messages].icon as any}
              size={64}
              color="#d1d5db"
            />
            <Text style={styles.emptyTitle}>
              {messages[activeTab as keyof typeof messages].title}
            </Text>
            <Text style={styles.emptySubtitle}>
              {messages[activeTab as keyof typeof messages].subtitle}
            </Text>
          </View>
        }
        ListFooterComponent={
          notifications.length > 0 ? (
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {notifications.length === 1
                  ? '1 notification'
                  : `${notifications.length} notifications`}
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  markAllReadButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e0f2fe',
    borderRadius: 16,
  },
  markAllReadText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0284c7',
  },
  markingAllReadText: {
    color: '#64748b',
  },
  tabsContainer: {
    marginHorizontal: 16,
  },
  tabsContent: {
    paddingHorizontal: 8,
    paddingBottom: 12,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#f1f5f9',
  },
  activeTab: {
    backgroundColor: '#0ea5e9',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  activeTabText: {
    color: '#ffffff',
  },
  list: {
    paddingVertical: 8,
  },
  notificationItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    backgroundColor: '#ffffff',
  },
  unreadItem: {
    backgroundColor: '#f8fafc',
  },
  avatarContainer: {
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  contentMain: {
    flex: 1,
    marginRight: 8,
  },
  actorName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  notificationMessage: {
    fontSize: 14,
    color: '#475569',
    marginTop: 2,
  },
  timeContainer: {
    alignItems: 'flex-end',
    minWidth: 60,
  },
  timestamp: {
    fontSize: 12,
    color: '#94a3b8',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0ea5e9',
    marginTop: 4,
  },
  previewContainer: {
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 8,
  },
  previewText: {
    fontSize: 13,
    color: '#64748b',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 16,
  },
  errorSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#0ea5e9',
    borderRadius: 8,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#94a3b8',
  },
});
