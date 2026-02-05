import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/store';

export default function HomeScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !isAuthenticated) {
      router.replace('/(auth)/login');
    }
  }, [isMounted, isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.username || 'User'}</Text>
        </View>
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => router.push('/notifications')}
        >
          <Ionicons name="notifications-outline" size={24} color="#0f172a" />
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push('/professionals')}
          >
            <Ionicons name="people-outline" size={28} color="#0ea5e9" />
            <Text style={styles.quickActionText}>Find Experts</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push('/articles')}
          >
            <Ionicons name="document-text-outline" size={28} color="#8b5cf6" />
            <Text style={styles.quickActionText}>Articles</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push('/research')}
          >
            <Ionicons name="library-outline" size={28} color="#f59e0b" />
            <Text style={styles.quickActionText}>Research</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => router.push('/bookings')}
          >
            <Ionicons name="calendar-outline" size={28} color="#10b981" />
            <Text style={styles.quickActionText}>Bookings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Featured Content */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Articles</Text>
          <TouchableOpacity onPress={() => router.push('/articles')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.featuredCard}>
              <View style={styles.featuredImage} />
              <View style={styles.featuredContent}>
                <Text style={styles.featuredCategory}>Technology</Text>
                <Text style={styles.featuredTitle}>The Future of AI in Healthcare</Text>
                <Text style={styles.featuredAuthor}>by Dr. Sarah Johnson</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Popular Professionals */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Experts</Text>
          <TouchableOpacity onPress={() => router.push('/professionals')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        {[1, 2, 3].map((i) => (
          <View key={i} style={styles.professionalCard}>
            <View style={styles.professionalAvatar} />
            <View style={styles.professionalInfo}>
              <Text style={styles.professionalName}>Dr. Michael Chen</Text>
              <Text style={styles.professionalField}>Data Science</Text>
              <View style={styles.professionalStats}>
                <Ionicons name="star" size={14} color="#f59e0b" />
                <Text style={styles.professionalRating}>4.9</Text>
                <Text style={styles.professionalFollowers}>• 2.3k followers</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.followButton}>
              <Text style={styles.followButtonText}>Follow</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: '#ffffff',
  },
  greeting: {
    fontSize: 14,
    color: '#64748b',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  notificationButton: {
    padding: 8,
  },
  section: {
    paddingVertical: 24,
    paddingHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0f172a',
  },
  seeAllText: {
    fontSize: 14,
    color: '#0ea5e9',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionCard: {
    width: '47%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  quickActionText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
    color: '#0f172a',
  },
  featuredCard: {
    width: 280,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginRight: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  featuredImage: {
    width: '100%',
    height: 140,
    backgroundColor: '#e0f2fe',
  },
  featuredContent: {
    padding: 16,
  },
  featuredCategory: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0284c7',
    marginBottom: 4,
  },
  featuredTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  featuredAuthor: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  professionalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  professionalAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#e0f2fe',
  },
  professionalInfo: {
    flex: 1,
    marginLeft: 16,
  },
  professionalName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  professionalField: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  professionalStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  professionalRating: {
    fontSize: 14,
    color: '#0f172a',
    marginLeft: 4,
    fontWeight: '500',
  },
  professionalFollowers: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 4,
  },
  followButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#e0f2fe',
    borderRadius: 20,
  },
  followButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0284c7',
  },
});
