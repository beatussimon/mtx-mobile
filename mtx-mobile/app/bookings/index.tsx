import { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useBookings, Booking } from '../../src/hooks/useBookings';
import { useCancelBooking } from '../../src/hooks/useBookings';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { Loader } from '../../src/components/Loader';

// Tab types
type BookingTab = 'upcoming' | 'completed' | 'cancelled';

// Status badge colors
const getStatusColor = (status: Booking['status']) => {
  switch (status) {
    case 'pending':
      return { bg: '#fef3c7', text: '#b45309' };
    case 'accepted':
      return { bg: '#dcfce7', text: '#15803d' };
    case 'completed':
      return { bg: '#dbeafe', text: '#1d4ed8' };
    case 'cancelled':
      return { bg: '#fee2e2', text: '#dc2626' };
    case 'rejected':
      return { bg: '#fee2e2', text: '#dc2626' };
    default:
      return { bg: '#f3f4f6', text: '#4b5563' };
  }
};

// Consultation type icon
const getConsultationIcon = (type: Booking['consultation_type']) => {
  switch (type) {
    case 'video':
      return 'videocam';
    case 'audio':
      return 'call';
    case 'chat':
      return 'chatbubble';
    default:
      return 'chatbubble';
  }
};

// Get color for consultation type
const getConsultationTypeColor = (type: Booking['consultation_type']): string => {
  switch (type) {
    case 'video':
      return '#3b82f6';
    case 'audio':
      return '#10b981';
    case 'chat':
      return '#8b5cf6';
    default:
      return '#6b7280';
  }
};

// Colors
const colors = {
  primary: '#0ea5e9',
  primary600: '#0284c7',
  secondary50: '#f8fafc',
  secondary100: '#f1f5f9',
  secondary200: '#e2e8f0',
  secondary500: '#64748b',
  secondary600: '#475569',
  secondary700: '#334155',
  secondary900: '#0f172a',
  white: '#ffffff',
};

// Format date
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

// Format time
const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

// Tab Selector Component
function TabSelector({ activeTab, onTabChange }: {
  activeTab: BookingTab;
  onTabChange: (tab: BookingTab) => void;
}) {
  const tabs: { key: BookingTab; label: string }[] = [
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <View style={styles.tabContainer}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.tabButton,
            activeTab === tab.key && styles.tabButtonActive,
          ]}
          onPress={() => onTabChange(tab.key)}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === tab.key ? styles.tabTextActive : styles.tabTextInactive,
            ]}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// Booking Card Component
function BookingCard({
  booking,
  onJoin,
  onReschedule,
  onCancel,
  showActions = true,
}: {
  booking: Booking;
  onJoin: () => void;
  onReschedule: () => void;
  onCancel: () => void;
  showActions?: boolean;
}) {
  const isUpcoming = booking.status === 'pending' || booking.status === 'accepted';
  const canJoin = isUpcoming && booking.consultation_type !== 'chat';
  const consultationIcon = getConsultationIcon(booking.consultation_type);
  const typeColor = getConsultationTypeColor(booking.consultation_type);
  const statusColors = getStatusColor(booking.status);

  return (
    <View style={styles.bookingCard}>
      {/* Header */}
      <View style={styles.bookingHeader}>
        <Avatar
          source={booking.expert.photo ? { uri: booking.expert.photo } : null}
          name={booking.expert.user.username}
          size="lg"
        />
        <View style={styles.bookingInfo}>
          <View style={styles.bookingTitleRow}>
            <Text style={styles.bookingTitle} numberOfLines={1}>
              {booking.expert.user.username}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
              <Text style={[styles.statusText, { color: statusColors.text }]}>{booking.status}</Text>
            </View>
          </View>
          <Text style={styles.bookingSubtitle} numberOfLines={1}>
            {booking.expert.field?.name || booking.expert.subfield || 'Professional'}
          </Text>
        </View>
      </View>

      {/* Date & Time */}
      <View style={styles.bookingMeta}>
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={16} color="#6b7280" />
          <Text style={styles.metaText}>
            {formatDate(booking.start_time)}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={16} color="#6b7280" />
          <Text style={styles.metaText}>
            {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
          </Text>
        </View>
      </View>

      {/* Consultation Type */}
      <View style={styles.bookingType}>
        <View style={[
          styles.typeBadge,
          booking.consultation_type === 'video' ? styles.typeBadgeVideo :
          booking.consultation_type === 'audio' ? styles.typeBadgeAudio :
          styles.typeBadgeChat,
        ]}>
          <Ionicons name={consultationIcon as any} size={14} color={typeColor} />
          <Text style={styles.typeText}>
            {booking.consultation_type} Consultation
          </Text>
        </View>
        {booking.total_cost > 0 && (
          <Text style={styles.costText}>
            ${booking.total_cost.toFixed(2)}
          </Text>
        )}
      </View>

      {/* Actions */}
      {showActions && isUpcoming && (
        <View style={styles.bookingActions}>
          {canJoin && (
            <View style={styles.actionButton}>
              <Button
                title="Join"
                variant="primary"
                size="sm"
                onPress={onJoin}
              />
            </View>
          )}
          <View style={styles.actionButton}>
            <Button
              title="Reschedule"
              variant="outline"
              size="sm"
              onPress={onReschedule}
            />
          </View>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onCancel}
          >
            <Ionicons name="close-outline" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// Booking Skeleton
function BookingSkeleton() {
  return (
    <View style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View style={styles.skeletonAvatar} />
        <View style={styles.skeletonInfo}>
          <View style={styles.skeletonTitle} />
          <View style={styles.skeletonSubtitle} />
        </View>
      </View>
      <View style={styles.skeletonMeta} />
      <View style={styles.skeletonActions} />
    </View>
  );
}

// Empty State Component
function EmptyState({ tab }: { tab: BookingTab }) {
  const content: Record<BookingTab, { icon: string; title: string; description: string }> = {
    upcoming: {
      icon: 'calendar-outline',
      title: 'No upcoming bookings',
      description: 'Book a consultation with a professional to get started.',
    },
    completed: {
      icon: 'checkmark-circle-outline',
      title: 'No completed bookings',
      description: 'Your completed bookings will appear here.',
    },
    cancelled: {
      icon: 'close-circle-outline',
      title: 'No cancelled bookings',
      description: 'Your cancelled bookings will appear here.',
    },
  };

  return (
    <View style={styles.emptyContainer}>
      <Ionicons name={content[tab].icon as any} size={64} color="#d1d5db" />
      <Text style={styles.emptyTitle}>
        {content[tab].title}
      </Text>
      <Text style={styles.emptyDescription}>
        {content[tab].description}
      </Text>
    </View>
  );
}

export default function BookingsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<BookingTab>('upcoming');
  const [refreshing, setRefreshing] = useState(false);

  // Map tab to API status
  const statusMap: Record<BookingTab, string | undefined> = {
    upcoming: undefined, // Will filter client-side for pending/accepted
    completed: 'completed',
    cancelled: 'cancelled',
  };

  // Fetch bookings
  const { data: bookingsData, isLoading, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useBookings({ status: statusMap[activeTab] !== undefined ? statusMap[activeTab] : undefined });

  // Cancel booking mutation
  const cancelMutation = useCancelBooking();

  // Flatten bookings from paginated response
  const allBookings = (bookingsData?.pages.flatMap((page) => page.results || []) || []) as Booking[];

  // Filter bookings for "upcoming" tab
  const upcomingBookings = allBookings.filter(
    (booking) => booking.status === 'pending' || booking.status === 'accepted'
  );

  // Use filtered bookings based on active tab
  const displayBookings = activeTab === 'upcoming' ? upcomingBookings : allBookings;

  // Handle pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Handle load more
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Handle join consultation
  const handleJoin = (booking: Booking) => {
    // Navigate to consultation room
    router.push({
      pathname: '/messages/[id]',
      params: { id: booking.id.toString() },
    });
  };

  // Handle reschedule
  const handleReschedule = (booking: Booking) => {
    router.push({
      pathname: '/bookings/create',
      params: { expertId: booking.expert.id, bookingId: booking.id, reschedule: 'true' },
    });
  };

  // Handle cancel
  const handleCancel = (booking: Booking) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'Keep Booking', style: 'cancel' },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: () => {
            cancelMutation.mutate(booking.id);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          My Bookings
        </Text>
        <Text style={styles.headerSubtitle}>
          Manage your consultations
        </Text>

        {/* Tab Selector */}
        <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />
      </View>

      {/* Results count */}
      {displayBookings.length > 0 && (
        <Text style={styles.resultsCount}>
          {displayBookings.length} booking{displayBookings.length !== 1 ? 's' : ''}
        </Text>
      )}

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          {[1, 2, 3, 4].map((i) => (
            <BookingSkeleton key={i} />
          ))}
        </View>
      ) : isError ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
          <Text style={styles.errorTitle}>
            Something went wrong
          </Text>
          <Text style={styles.errorText}>
            Unable to load bookings. Please try again.
          </Text>
          <Button title="Try Again" onPress={() => refetch()} />
        </View>
      ) : displayBookings.length === 0 ? (
        <EmptyState tab={activeTab} />
      ) : (
        <FlatList
          data={displayBookings}
          keyExtractor={(item: Booking) => `booking-${item.id}`}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onJoin={() => handleJoin(item)}
              onReschedule={() => handleReschedule(item)}
              onCancel={() => handleCancel(item)}
            />
          )}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.secondary50,
  },
  header: {
    backgroundColor: colors.white,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.secondary900,
    paddingHorizontal: 24,
    marginTop: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.secondary500,
    paddingHorizontal: 24,
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginHorizontal: 24,
    marginTop: 16,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.secondary100,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    textAlign: 'center',
    fontWeight: '500',
    fontSize: 13,
  },
  tabTextActive: {
    color: colors.white,
  },
  tabTextInactive: {
    color: colors.secondary600,
  },
  resultsCount: {
    fontSize: 12,
    color: colors.secondary500,
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  loadingContainer: {
    paddingTop: 8,
  },
  bookingCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 24,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.secondary100,
  },
  bookingHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bookingInfo: {
    flex: 1,
    marginLeft: 16,
  },
  bookingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary900,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  bookingSubtitle: {
    fontSize: 12,
    color: colors.secondary500,
    marginTop: 2,
  },
  bookingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.secondary100,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metaText: {
    fontSize: 12,
    color: colors.secondary700,
    marginLeft: 8,
  },
  bookingType: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  typeBadgeVideo: {
    backgroundColor: '#eff6ff',
  },
  typeBadgeAudio: {
    backgroundColor: '#f0fdf4',
  },
  typeBadgeChat: {
    backgroundColor: '#faf5ff',
  },
  typeText: {
    fontSize: 11,
    color: colors.secondary700,
    marginLeft: 6,
    textTransform: 'capitalize',
  },
  costText: {
    fontSize: 12,
    color: colors.secondary500,
    marginLeft: 'auto',
  },
  bookingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.secondary100,
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  cancelButton: {
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    padding: 10,
  },
  skeletonAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.secondary200,
  },
  skeletonInfo: {
    flex: 1,
    marginLeft: 16,
  },
  skeletonTitle: {
    height: 20,
    width: 128,
    borderRadius: 4,
    backgroundColor: colors.secondary200,
    marginBottom: 8,
  },
  skeletonSubtitle: {
    height: 16,
    width: 96,
    borderRadius: 4,
    backgroundColor: colors.secondary100,
  },
  skeletonMeta: {
    height: 16,
    width: 160,
    borderRadius: 4,
    backgroundColor: colors.secondary100,
    marginTop: 16,
  },
  skeletonActions: {
    height: 32,
    width: '100%',
    borderRadius: 8,
    backgroundColor: colors.secondary100,
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.secondary900,
    marginTop: 16,
  },
  emptyDescription: {
    fontSize: 14,
    color: colors.secondary500,
    textAlign: 'center',
    marginTop: 8,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.secondary900,
    marginTop: 16,
  },
  errorText: {
    fontSize: 14,
    color: colors.secondary500,
    textAlign: 'center',
    marginTop: 8,
  },
  listContent: {
    paddingBottom: 100,
  },
  footerLoader: {
    paddingVertical: 16,
  },
});
