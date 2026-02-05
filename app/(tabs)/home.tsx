import { useRef, useState } from 'react';
import { 
  View, Text, ScrollView, TouchableOpacity, Dimensions, 
  FlatList, Image, Modal, StatusBar, SafeAreaView, StyleSheet 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store';
import { useTierInfo } from '../../src/hooks/useAuth';
import { useProfessionals, useCategories } from '../../src/hooks/useProfessionals';
import { useConversations } from '../../src/hooks/useMessages';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/Button';
import { Loader, Skeleton } from '../../src/components/Loader';
import { Avatar } from '../../src/components/Avatar';
import { GlobalSearch } from '../../src/components/GlobalSearch';
import { useQuery } from '@tanstack/react-query';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Colors
const colors = {
  primary: '#0ea5e9',
  primaryLight: '#e0f2fe',
  primary100: '#e0f2fe',
  white: '#ffffff',
  background: '#f8fafc',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#94a3b8',
  border: '#e2e8f0',
  success: '#22c55e',
  warning: '#f59e0b',
};

// Types for dashboard data
interface Article {
  id: number;
  title: string;
  author_name?: string;
  category_name?: string;
  image_url?: string;
  likes_count?: number;
}

interface Research {
  id: number;
  title: string;
  author_name?: string;
  category_name?: string;
}

function WelcomeSection({ 
  user, 
  tierInfo, 
  onSearchPress 
}: { 
  user: { username: string } | null; 
  tierInfo: { display_tier?: string } | undefined; 
  onSearchPress: () => void;
}) {
  const timeOfDay = new Date().getHours();
  const greeting = timeOfDay < 12 ? 'Good morning' : timeOfDay < 18 ? 'Good afternoon' : 'Good evening';
  
  return (
    <View style={styles.welcomeContainer}>
      <View style={styles.welcomeHeader}>
        <View>
          <Text style={styles.greetingText}>{greeting}</Text>
          <Text style={styles.welcomeTitle}>
            {user?.username || 'Welcome back'}
          </Text>
          {tierInfo?.display_tier && (
            <View style={styles.tierBadge}>
              <Text style={styles.tierText}>{tierInfo.display_tier} Member</Text>
            </View>
          )}
        </View>
        <TouchableOpacity 
          style={styles.searchButton}
          onPress={onSearchPress}
        >
          <Ionicons name="search-outline" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function QuickStats({ 
  consultationsCount, 
  messagesCount, 
  tierInfo 
}: { 
  consultationsCount: number;
  messagesCount: number;
  tierInfo: { display_tier?: string } | undefined;
}) {
  const router = useRouter();
  
  return (
    <View style={styles.quickStatsContainer}>
      <View style={styles.quickStatsCard}>
        <View style={styles.statsRow}>
          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => router.push('/(tabs)/consultations')}
          >
            <View style={[styles.statIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="calendar-outline" size={24} color={colors.primary} />
            </View>
            <Text style={styles.statNumber}>{consultationsCount}</Text>
            <Text style={styles.statLabel}>Consultations</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => router.push('/messages')}
          >
            <View style={[styles.statIcon, { backgroundColor: '#d1fae5' }]}>
              <Ionicons name="chatbubble-outline" size={24} color={colors.success} />
            </View>
            <Text style={styles.statNumber}>{messagesCount}</Text>
            <Text style={styles.statLabel}>Messages</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => {}}
          >
            <View style={[styles.statIcon, { backgroundColor: '#fef3c7' }]}>
              <Ionicons name="star-outline" size={24} color={colors.warning} />
            </View>
            <Text style={styles.statNumber}>{tierInfo?.display_tier || 'Free'}</Text>
            <Text style={styles.statLabel}>Tier</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function FeaturedProfessionalCarousel({ 
  professionals, 
  isLoading 
}: { 
  professionals: any[]; 
  isLoading: boolean;
}) {
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);

  if (isLoading) {
    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Featured Professionals</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.loadingScroll}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.loadingCard}>
              <Skeleton style={styles.loadingAvatar} />
              <Skeleton style={styles.loadingName} />
              <Skeleton style={styles.loadingSpecialty} />
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Professionals</Text>
        <TouchableOpacity onPress={() => router.push('/professionals')}>
          <Text style={styles.seeAllText}>See all</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        ref={flatListRef}
        data={professionals?.slice(0, 5) || []}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => `featured-${item.id}`}
        contentContainerStyle={styles.carouselContent}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.professionalCard}
            onPress={() => router.push(`/professionals/${item.id}`)}
          >
            <View style={styles.professionalContent}>
              <Avatar 
                source={item.avatar ? { uri: item.avatar } : null}
                name={item.username || item.full_name || 'Professional'}
                size="lg"
                showVerification={item.is_verified}
                verificationLevel={item.verification_level === 'gold' ? 'gold' : item.verification_level === 'green' ? 'green' : null}
              />
              <Text style={styles.professionalName} numberOfLines={1}>
                {item.username || item.full_name}
              </Text>
              <Text style={styles.professionalSpecialty} numberOfLines={1}>
                {item.specialty || item.category_name || 'Expert'}
              </Text>
              {item.rating && (
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color={colors.warning} />
                  <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

function RecentArticles({ articles, isLoading }: { articles: Article[]; isLoading: boolean }) {
  const router = useRouter();

  if (isLoading) {
    return (
      <View style={styles.sectionContainer}>
        <Skeleton style={styles.sectionTitleSkeleton} />
        <View style={styles.loadingArticles}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.loadingArticleCard}>
              <Skeleton style={styles.loadingArticleTitle} />
              <Skeleton style={styles.loadingArticleSubtitle} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Latest Articles</Text>
        <TouchableOpacity onPress={() => router.push('/articles')}>
          <Text style={styles.seeAllText}>See all</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.articlesList}>
        {articles?.slice(0, 3).map((article) => (
          <TouchableOpacity 
            key={article.id}
            style={styles.articleCard}
            onPress={() => router.push(`/articles/${article.id}`)}
          >
            <View style={styles.articleContent}>
              {article.image_url && (
                <Image 
                  source={{ uri: article.image_url }} 
                  style={styles.articleImage}
                  resizeMode="cover"
                />
              )}
              <View style={styles.articleInfo}>
                <Text style={styles.articleTitle} numberOfLines={2}>
                  {article.title}
                </Text>
                <View style={styles.articleMeta}>
                  {article.category_name && (
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>{article.category_name}</Text>
                    </View>
                  )}
                  {article.likes_count !== undefined && (
                    <View style={styles.likesContainer}>
                      <Ionicons name="heart-outline" size={12} color={colors.textMuted} />
                      <Text style={styles.likesText}>{article.likes_count}</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function RecentResearch({ research, isLoading }: { research: Research[]; isLoading: boolean }) {
  const router = useRouter();

  if (isLoading) {
    return (
      <View style={styles.sectionContainer}>
        <Skeleton style={styles.sectionTitleSkeleton} />
        <View style={styles.loadingResearch}>
          {[1, 2].map((i) => (
            <View key={i} style={styles.loadingResearchCard}>
              <Skeleton style={styles.loadingResearchTitle} />
              <Skeleton style={styles.loadingResearchSubtitle} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Latest Research</Text>
        <TouchableOpacity onPress={() => router.push('/research')}>
          <Text style={styles.seeAllText}>See all</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.researchList}>
        {research?.slice(0, 2).map((item) => (
          <TouchableOpacity 
            key={item.id}
            style={styles.researchCard}
            onPress={() => router.push(`/research/${item.id}`)}
          >
            <View style={styles.researchContent}>
              <View style={styles.researchIcon}>
                <Ionicons name="library-outline" size={24} color={colors.textMuted} />
              </View>
              <View style={styles.researchInfo}>
                <Text style={styles.researchTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <View style={styles.researchMeta}>
                  {item.category_name && (
                    <View style={styles.researchCategoryBadge}>
                      <Text style={styles.researchCategoryText}>{item.category_name}</Text>
                    </View>
                  )}
                  {item.author_name && (
                    <Text style={styles.researchAuthor}>by {item.author_name}</Text>
                  )}
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function QuickActions({ tierInfo }: { tierInfo: { can_initiate_consultation?: boolean } | undefined }) {
  const router = useRouter();
  
  const actions = [
    { 
      icon: 'search-outline', 
      label: 'Find Experts', 
      route: '/professionals',
      color: colors.primary,
      restricted: false,
    },
    { 
      icon: 'calendar-outline', 
      label: 'Book Session', 
      route: '/(tabs)/consultations',
      color: colors.success,
      restricted: !tierInfo?.can_initiate_consultation,
    },
    { 
      icon: 'book-outline', 
      label: 'Articles', 
      route: '/articles',
      color: '#8b5cf6',
      restricted: false,
    },
    { 
      icon: 'flask-outline', 
      label: 'Research', 
      route: '/research',
      color: colors.warning,
      restricted: false,
    },
  ];

  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsGrid}>
        {actions.map((action, index) => (
          <TouchableOpacity 
            key={index}
            style={[
              styles.actionCard,
              action.restricted && { opacity: 0.6 },
            ]}
            onPress={() => {
              if (!action.restricted) {
                router.push(action.route as any);
              }
            }}
            activeOpacity={action.restricted ? 1 : 0.7}
          >
            <View style={styles.actionContent}>
              <View 
                style={[styles.actionIcon, { backgroundColor: `${action.color}20` }]}
              >
                <Ionicons name={action.icon as any} size={20} color={action.color} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
              {action.restricted && (
                <Text style={styles.upgradeRequired}>Upgrade required</Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  
  const { data: tierInfo, isLoading: tierLoading } = useTierInfo();
  const { data: professionalsData, isLoading: professionalsLoading } = useProfessionals({ featured: true });
  const { data: conversations, isLoading: conversationsLoading } = useConversations();
  const { data: categories } = useCategories();

  // Fetch recent articles and research
  const { data: articles, isLoading: articlesLoading } = useQuery({
    queryKey: ['recentArticles'],
    queryFn: () => api.getArticles({ is_featured: true }),
    staleTime: 10 * 60 * 1000,
  });

  const { data: research, isLoading: researchLoading } = useQuery({
    queryKey: ['recentResearch'],
    queryFn: () => api.getResearch({ status: 'published' }),
    staleTime: 10 * 60 * 1000,
  });

  // Fetch user consultations count from API
  const { data: consultationsData } = useQuery({
    queryKey: ['consultationsCount'],
    queryFn: () => api.getUserConsultationsCount(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const consultationsCount = consultationsData?.count || 0;

  const isLoading = tierLoading || professionalsLoading || conversationsLoading || articlesLoading || researchLoading;

  // Flatten professionals from paginated response
  const professionals = professionalsData?.pages.flatMap((page: any) => page.results || []) || [];

  if (isLoading && !user) {
    return <Loader fullScreen text="Loading..." />;
  }

  const unreadMessages = conversations?.reduce((acc: number, conv: any) => acc + (conv.unread_count || 0), 0) || 0;

  // Handle search button press
  const handleSearchPress = () => {
    setSearchModalVisible(true);
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          {/* Welcome Section */}
          <WelcomeSection user={user} tierInfo={tierInfo} onSearchPress={handleSearchPress} />

          {/* Quick Stats */}
          <QuickStats 
            consultationsCount={consultationsCount}
            messagesCount={unreadMessages}
            tierInfo={tierInfo}
          />

          {/* Quick Actions */}
          <QuickActions tierInfo={tierInfo} />

          {/* Featured Professionals */}
          <FeaturedProfessionalCarousel 
            professionals={professionals}
            isLoading={professionalsLoading}
          />

          {/* Recent Articles */}
          <RecentArticles 
            articles={articles?.results || []}
            isLoading={articlesLoading}
          />

          {/* Recent Research */}
          <RecentResearch 
            research={research?.results || []}
            isLoading={researchLoading}
          />

          {/* Bottom padding for tab bar */}
          <View style={styles.bottomPadding} />
        </ScrollView>
      </SafeAreaView>

      {/* Search Modal */}
      <Modal
        visible={searchModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Search</Text>
            <TouchableOpacity
              onPress={() => setSearchModalVisible(false)}
              style={styles.modalClose}
            >
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <GlobalSearch />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  welcomeContainer: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 16,
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greetingText: {
    color: colors.primaryLight,
    fontSize: 14,
  },
  welcomeTitle: {
    color: colors.white,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  tierBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  tierText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  searchButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 8,
  },
  quickStatsContainer: {
    paddingHorizontal: 24,
    marginTop: -16,
  },
  quickStatsCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  sectionContainer: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  sectionTitleSkeleton: {
    height: 22,
    width: 180,
    borderRadius: 4,
    marginBottom: 12,
  },
  seeAllText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    width: (SCREEN_WIDTH - 48 - 12) / 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  actionContent: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  upgradeRequired: {
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
  },
  carouselContent: {
    gap: 12,
  },
  professionalCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    width: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.border,
  },
  professionalContent: {
    alignItems: 'center',
  },
  professionalName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 8,
    textAlign: 'center',
  },
  professionalSpecialty: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  ratingText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  loadingScroll: {
    gap: 12,
  },
  loadingCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    width: 160,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loadingAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignSelf: 'center',
    marginBottom: 12,
    backgroundColor: '#e2e8f0',
  },
  loadingName: {
    height: 16,
    width: 120,
    borderRadius: 4,
    alignSelf: 'center',
    marginBottom: 8,
    backgroundColor: '#e2e8f0',
  },
  loadingSpecialty: {
    height: 12,
    width: 80,
    borderRadius: 4,
    alignSelf: 'center',
    backgroundColor: '#e2e8f0',
  },
  articlesList: {
    gap: 12,
  },
  articleCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.border,
  },
  articleContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  articleImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
    marginRight: 12,
  },
  articleInfo: {
    flex: 1,
  },
  articleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  categoryText: {
    fontSize: 12,
    color: colors.primary,
  },
  likesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likesText: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: 4,
  },
  loadingArticles: {
    gap: 12,
  },
  loadingArticleCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loadingArticleTitle: {
    height: 16,
    width: '100%',
    borderRadius: 4,
    marginBottom: 8,
    backgroundColor: '#e2e8f0',
  },
  loadingArticleSubtitle: {
    height: 12,
    width: '75%',
    borderRadius: 4,
    backgroundColor: '#e2e8f0',
  },
  researchList: {
    gap: 12,
  },
  researchCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.border,
  },
  researchContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  researchIcon: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
  },
  researchInfo: {
    flex: 1,
  },
  researchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  researchMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  researchCategoryBadge: {
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  researchCategoryText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  researchAuthor: {
    fontSize: 12,
    color: colors.textMuted,
  },
  loadingResearch: {
    gap: 12,
  },
  loadingResearchCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loadingResearchTitle: {
    height: 16,
    width: '100%',
    borderRadius: 4,
    marginBottom: 8,
    backgroundColor: '#e2e8f0',
  },
  loadingResearchSubtitle: {
    height: 12,
    width: '75%',
    borderRadius: 4,
    backgroundColor: '#e2e8f0',
  },
  bottomPadding: {
    height: 80,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  modalClose: {
    padding: 8,
  },
});
