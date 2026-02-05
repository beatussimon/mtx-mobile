import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { Loader } from '../../src/components/Loader';
import { useAuthStore } from '../../src/store';
import { useTierInfo } from '../../src/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../src/api/client';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, isAuthenticated, logout } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);

  // Fetch tier info
  const { data: tierInfo } = useTierInfo();
  
  // Fetch user stats from API
  const { data: userStats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['userStats'],
    queryFn: () => api.getUserStats(),
    staleTime: 5 * 60 * 1000,
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetchStats();
    setRefreshing(false);
  };

  if (!isAuthenticated) {
    return <Loader fullScreen text="Loading profile..." />;
  }

  const displayTier = tierInfo?.display_tier || profile?.display_tier || 'Basic';
  const followerCount = userStats?.follower_count || 0;
  const followingCount = userStats?.following_count || 0;
  const postsCount = userStats?.posts_count || 0;

  const menuItems = [
    { icon: 'person-outline', title: 'Edit Profile', onPress: () => router.push('/profile-edit') },
    { icon: 'shield-checkmark-outline', title: 'Privacy & Security', onPress: () => {} },
    { icon: 'notifications-outline', title: 'Notifications', onPress: () => router.push('/notifications') },
    { icon: 'calendar-outline', title: 'My Bookings', onPress: () => router.push('/bookings') },
    { icon: 'card-outline', title: 'Payment Methods', onPress: () => {} },
    { icon: 'help-circle-outline', title: 'Help & Support', onPress: () => {} },
    { icon: 'information-circle-outline', title: 'About', onPress: () => {} },
  ];

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity style={styles.settingsButton} onPress={() => {}}>
          <Ionicons name="settings-outline" size={24} color="#0f172a" />
        </TouchableOpacity>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <Avatar
          source={profile?.avatar ? { uri: profile.avatar } : null}
          name={`${user?.first_name || ''} ${user?.last_name || ''}`}
          size="xl"
          showVerification
        />
        <Text style={styles.userName}>
          {user?.first_name} {user?.last_name}
        </Text>
        <Text style={styles.userHandle}>@{user?.username}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{statsLoading ? '-' : followerCount}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{statsLoading ? '-' : followingCount}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{statsLoading ? '-' : postsCount}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
        </View>

        <Button
          title="Edit Profile"
          variant="outline"
          style={styles.editButton}
          onPress={() => router.push('/profile-edit')}
        />
      </View>

      {/* Membership Card */}
      <View style={styles.membershipCard}>
        <View style={styles.membershipHeader}>
          <Ionicons name="star" size={24} color="#f59e0b" />
          <View style={styles.membershipInfo}>
            <Text style={styles.membershipTitle}>{displayTier} Plan</Text>
            <Text style={styles.membershipSubtitle}>Upgrade for more features</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.upgradeButton}
          onPress={() => router.push('/tier-management')}
        >
          <Text style={styles.upgradeButtonText}>
            {displayTier === 'Premium' ? 'Manage' : 'Upgrade'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={item.onPress}
          >
            <View style={styles.menuItemLeft}>
              <Ionicons name={item.icon as any} size={22} color="#6b7280" />
              <Text style={styles.menuItemText}>{item.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <TouchableOpacity style={styles.logoutButton} onPress={() => logout()}>
          <Ionicons name="log-out-outline" size={22} color="#ef4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>

      {/* Version Info */}
      <Text style={styles.versionText}>Version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: '#ffffff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  settingsButton: {
    padding: 8,
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    margin: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 16,
  },
  userHandle: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    paddingHorizontal: 16,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e2e8f0',
  },
  editButton: {
    marginTop: 24,
    width: '100%',
  },
  membershipCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  membershipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  membershipInfo: {
    marginLeft: 16,
  },
  membershipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  membershipSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  upgradeButton: {
    backgroundColor: '#0ea5e9',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  upgradeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  menuContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    color: '#0f172a',
    marginLeft: 16,
  },
  logoutContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ef4444',
    marginLeft: 12,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#94a3b8',
    paddingBottom: 24,
  },
});
