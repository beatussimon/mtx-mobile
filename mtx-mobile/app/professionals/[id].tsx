import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useProfessional, useProfessionalArticles, useProfessionalResearch, useFollowProfessional } from '../../src/hooks/useProfessionals';
import { useAuthStore } from '../../src/store';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { Loader, Skeleton } from '../../src/components/Loader';
import { Professional } from '../../src/types/api';

// Tab types
type TabType = 'about' | 'articles' | 'research' | 'reviews';

// Colors
const colors = {
  primary: '#0ea5e9',
  primary50: '#f0f9ff',
  primary600: '#0284c7',
  secondary50: '#f8fafc',
  secondary100: '#f1f5f9',
  secondary200: '#e2e8f0',
  secondary400: '#94a3b8',
  secondary500: '#64748b',
  secondary600: '#475569',
  secondary700: '#334155',
  secondary900: '#0f172a',
  amber500: '#f59e0b',
  emerald500: '#10b981',
  white: '#ffffff',
};

// Verification badge component
function VerificationBadge({ level }: { level: 'gold' | 'green' | null }) {
  if (!level) return null;
  
  return (
    <View style={styles.verificationBadge}>
      <Ionicons
        name={level === 'gold' ? 'checkmark-circle' : 'shield-checkmark'}
        size={16}
        color={level === 'gold' ? colors.amber500 : colors.emerald500}
      />
      <Text style={[
        styles.verificationText,
        level === 'gold' ? styles.verificationGold : styles.verificationGreen,
      ]}>
        {level}
      </Text>
    </View>
  );
}

// Rating stars component
function RatingStars({ rating, reviewCount }: { rating: number; reviewCount?: number }) {
  return (
    <View style={styles.ratingStars}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons
          key={star}
          name={star <= Math.round(rating) ? 'star' : 'star-outline'}
          size={16}
          color={star <= Math.round(rating) ? colors.amber500 : '#D1D5DB'}
        />
      ))}
      {reviewCount !== undefined && (
        <Text style={styles.reviewCount}>({reviewCount})</Text>
      )}
    </View>
  );
}

// Stats component
function StatsRow({ professional }: { professional: Professional }) {
  return (
    <View style={styles.statsRow}>
      <View style={styles.statItem}>
        <Text style={styles.statNumber}>
          {professional.follower_count.toLocaleString()}
        </Text>
        <Text style={styles.statLabel}>Followers</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={styles.statNumber}>
          {professional.article_count}
        </Text>
        <Text style={styles.statLabel}>Articles</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={styles.statNumber}>
          {professional.research_count}
        </Text>
        <Text style={styles.statLabel}>Research</Text>
      </View>
    </View>
  );
}

// Tab button component
function TabButton({ 
  name, 
  icon, 
  isActive, 
  onPress 
}: { 
  name: string; 
  icon: string; 
  isActive: boolean; 
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.tabButton,
        isActive ? styles.tabButtonActive : styles.tabButtonInactive,
      ]}
    >
      <Ionicons
        name={icon as any}
        size={18}
        color={isActive ? colors.primary : '#6b7280'}
      />
      <Text style={[
        styles.tabButtonText,
        isActive ? styles.tabButtonTextActive : styles.tabButtonTextInactive,
      ]}>
        {name}
      </Text>
    </TouchableOpacity>
  );
}

// About tab content
function AboutTab({ professional }: { professional: Professional }) {
  return (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>Bio</Text>
        <Text style={styles.aboutText}>
          {professional.bio || 'No bio available.'}
        </Text>
      </View>

      {professional.skills && professional.skills.length > 0 && (
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>Skills</Text>
          <View style={styles.skillsList}>
            {professional.skills.map((skill, index) => (
              <View key={index} style={styles.skillBadge}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {professional.location && (
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>Location</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={16} color="#6b7280" />
            <Text style={styles.locationText}>{professional.location}</Text>
          </View>
        </View>
      )}

      {professional.linkedin_url || professional.twitter_url || professional.github_url || professional.website_url ? (
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>Links</Text>
          <View style={styles.linksRow}>
            {professional.linkedin_url && (
              <TouchableOpacity style={styles.linkButton}>
                <Ionicons name="logo-linkedin" size={20} color={colors.primary} />
              </TouchableOpacity>
            )}
            {professional.twitter_url && (
              <TouchableOpacity style={styles.linkButton}>
                <Ionicons name="logo-twitter" size={20} color={colors.primary} />
              </TouchableOpacity>
            )}
            {professional.github_url && (
              <TouchableOpacity style={styles.linkButton}>
                <Ionicons name="logo-github" size={20} color={colors.primary} />
              </TouchableOpacity>
            )}
            {professional.website_url && (
              <TouchableOpacity style={styles.linkButton}>
                <Ionicons name="globe-outline" size={20} color={colors.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

// Articles tab content
function ArticlesTab({ articles, loading, onPress }: { articles: any[]; loading: boolean; onPress: (id: number) => void }) {
  if (loading) {
    return (
      <View style={styles.tabContent}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} style={styles.articleSkeleton} />
        ))}
      </View>
    );
  }

  if (!articles || articles.length === 0) {
    return (
      <View style={styles.emptyTab}>
        <Ionicons name="document-text-outline" size={48} color="#D1D5DB" />
        <Text style={styles.emptyText}>No articles yet</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {articles.map((article) => (
        <TouchableOpacity
          key={article.id}
          style={styles.articleCard}
          onPress={() => onPress(article.id)}
        >
          <Text style={styles.articleTitle} numberOfLines={2}>
            {article.title}
          </Text>
          <Text style={styles.articleSummary} numberOfLines={2}>
            {article.summary || article.content}
          </Text>
          <View style={styles.articleMeta}>
            <View style={styles.articleMetaRow}>
              <Ionicons name="time-outline" size={14} color="#9ca3af" />
              <Text style={styles.articleDate}>
                {new Date(article.created_at).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.articleMetaRow}>
              {article.like_count !== undefined && (
                <View style={styles.articleMetaRow}>
                  <Ionicons name="heart-outline" size={14} color="#9ca3af" />
                  <Text style={styles.articleMetaText}>{article.like_count}</Text>
                </View>
              )}
              <View style={styles.articleMetaRow}>
                <Ionicons name="chatbubble-outline" size={14} color="#9ca3af" />
                <Text style={styles.articleMetaText}>{article.comment_count || 0}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// Research tab content
function ResearchTab({ research, loading, onPress }: { research: any[]; loading: boolean; onPress: (id: number) => void }) {
  if (loading) {
    return (
      <View style={styles.tabContent}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} style={styles.researchSkeleton} />
        ))}
      </View>
    );
  }

  if (!research || research.length === 0) {
    return (
      <View style={styles.emptyTab}>
        <Ionicons name="school-outline" size={48} color="#D1D5DB" />
        <Text style={styles.emptyText}>No research yet</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {research.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.researchCard}
          onPress={() => onPress(item.id)}
        >
          <View style={styles.researchHeader}>
            <View style={styles.researchIcon}>
              <Ionicons name="document-text" size={20} color="#F59E0B" />
            </View>
            <View style={styles.researchInfo}>
              <Text style={styles.researchTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.researchSummary} numberOfLines={2}>
                {item.abstract || item.summary || item.content}
              </Text>
            </View>
          </View>
          <View style={styles.researchMeta}>
            <Ionicons name="time-outline" size={14} color="#9ca3af" />
            <Text style={styles.researchDate}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
            {item.citation_count !== undefined && (
              <Text style={styles.citationCount}>
                {item.citation_count} citations
              </Text>
            )}
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// Reviews tab content
function ReviewsTab({ reviews, loading }: { reviews: any[]; loading: boolean }) {
  if (loading) {
    return (
      <View style={styles.tabContent}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} style={styles.reviewSkeleton} />
        ))}
      </View>
    );
  }

  if (!reviews || reviews.length === 0) {
    return (
      <View style={styles.emptyTab}>
        <Ionicons name="star-outline" size={48} color="#D1D5DB" />
        <Text style={styles.emptyText}>No reviews yet</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {reviews.map((review) => (
        <View key={review.id} style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <Avatar
              source={review.user?.avatar ? { uri: review.user.avatar } : null}
              name={review.user?.username || 'User'}
              size="sm"
            />
            <View style={styles.reviewInfo}>
              <Text style={styles.reviewAuthor}>
                {review.user?.username || 'Anonymous'}
              </Text>
              <RatingStars rating={review.rating} />
            </View>
            <Text style={styles.reviewDate}>
              {new Date(review.created_at).toLocaleDateString()}
            </Text>
          </View>
          <Text style={styles.reviewText}>{review.comment || review.content}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

// Main professional detail screen
export default function ProfessionalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const professionalId = parseInt(id, 10);
  const [activeTab, setActiveTab] = useState<TabType>('about');
  const [refreshing, setRefreshing] = useState(false);

  const { tier } = useAuthStore();

  const { data: professional, isLoading, error, refetch } = useProfessional(professionalId);
  const { data: articles, isLoading: articlesLoading } = useProfessionalArticles(professionalId);
  const { data: research, isLoading: researchLoading } = useProfessionalResearch(professionalId);
  
  const followMutation = useFollowProfessional();
  const isFollowing = professional?.is_following || false;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleFollow = () => {
    if (followMutation.isPending) return;
    followMutation.mutate(professionalId);
  };

  const handleBookConsultation = () => {
    // Navigate to booking flow
    router.push(`/consultations/book?professionalId=${professionalId}`);
  };

  const handleShare = async () => {
    // Share functionality
    const shareUrl = `https://mtx.app/professionals/${professionalId}`;
    console.log('Share:', shareUrl);
  };

  const handleMessage = () => {
    // Start conversation with professional
    router.push(`/messages/new?professionalId=${professionalId}`);
  };

  const handleArticlePress = (articleId: number) => {
    router.push(`/articles/${articleId}`);
  };

  const handleResearchPress = (researchId: number) => {
    router.push(`/research/${researchId}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Loader fullScreen text="Loading professional..." />
      </View>
    );
  }

  // Error state
  if (error || !professional) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>
            Failed to load professional
          </Text>
          <Text style={styles.errorText}>
            Please try again later
          </Text>
          <Button
            title="Retry"
            onPress={() => refetch()}
            variant="outline"
          />
        </View>
      </View>
    );
  }

  // Check if user can book consultation (tier-gated)
  const canBookConsultation = tier === 'plus' || tier === 'premium';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Professional Profile</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
            <Ionicons name="share-outline" size={22} color="#1f2937" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="ellipsis-vertical" size={22} color="#1f2937" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.profileRow}>
            <Avatar
              source={professional.photo ? { uri: professional.photo } : null}
              name={professional.user?.first_name || 'Professional'}
              size="xl"
              showVerification
              verificationLevel={professional.verification_level}
            />
            <View style={styles.profileInfo}>
              <View style={styles.profileNameRow}>
                <Text style={styles.profileName}>
                  {professional.user?.first_name} {professional.user?.last_name}
                </Text>
                {professional.is_verified && (
                  <VerificationBadge level={professional.verification_level} />
                )}
              </View>
              <Text style={styles.profileUsername}>
                @{professional.user?.username}
              </Text>
              <View style={styles.profileFieldRow}>
                <Text style={styles.profileSubfield}>
                  {professional.subfield}
                </Text>
                {professional.field && (
                  <>
                    <Ionicons name="chevron-forward" size={14} color="#9ca3af" />
                    <Text style={styles.profileField}>
                      {professional.field.name}
                    </Text>
                  </>
                )}
              </View>
              <RatingStars rating={professional.average_rating || 0} reviewCount={professional.review_count} />
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <Button
              title={isFollowing ? 'Following' : 'Follow'}
              variant={isFollowing ? 'outline' : 'primary'}
              onPress={handleFollow}
            />
            <Button
              title="Message"
              variant="outline"
              onPress={handleMessage}
            />
          </View>

          {/* Tier-gated Book Consultation Button */}
          <View style={styles.bookingSection}>
            {canBookConsultation ? (
              <Button
                title="Book Consultation"
                onPress={handleBookConsultation}
                size="lg"
              />
            ) : (
              <TouchableOpacity
                style={styles.upgradeButton}
                onPress={() => router.push('/upgrade')}
              >
                <Ionicons name="lock-closed-outline" size={16} color="#6b7280" />
                <Text style={styles.upgradeText}>
                  Book Consultation (Upgrade to Plus)
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Stats */}
        <StatsRow professional={professional} />

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScroll}
          >
            <TabButton
              name="About"
              icon="person-outline"
              isActive={activeTab === 'about'}
              onPress={() => setActiveTab('about')}
            />
            <TabButton
              name="Articles"
              icon="document-text-outline"
              isActive={activeTab === 'articles'}
              onPress={() => setActiveTab('articles')}
            />
            <TabButton
              name="Research"
              icon="school-outline"
              isActive={activeTab === 'research'}
              onPress={() => setActiveTab('research')}
            />
            <TabButton
              name="Reviews"
              icon="star-outline"
              isActive={activeTab === 'reviews'}
              onPress={() => setActiveTab('reviews')}
            />
          </ScrollView>

          {/* Tab Content */}
          <View style={styles.tabContentContainer}>
            {activeTab === 'about' && <AboutTab professional={professional} />}
            {activeTab === 'articles' && (
              <ArticlesTab 
                articles={articles || []} 
                loading={articlesLoading} 
                onPress={handleArticlePress}
              />
            )}
            {activeTab === 'research' && (
              <ResearchTab 
                research={research || []} 
                loading={researchLoading}
                onPress={handleResearchPress}
              />
            )}
            {activeTab === 'reviews' && (
              <ReviewsTab 
                reviews={professional.reviews || []} 
                loading={false}
              />
            )}
          </View>
        </View>

        {/* Bottom padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary100,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.secondary900,
  },
  headerActions: {
    flexDirection: 'row',
  },
  headerButton: {
    padding: 8,
  },
  profileHeader: {
    padding: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.secondary900,
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
  },
  verificationText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 2,
    textTransform: 'capitalize',
  },
  verificationGold: {
    color: colors.amber500,
  },
  verificationGreen: {
    color: colors.emerald500,
  },
  profileUsername: {
    fontSize: 13,
    color: colors.secondary500,
    marginTop: 2,
  },
  profileFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  profileSubfield: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  profileField: {
    fontSize: 13,
    color: colors.secondary500,
  },
  ratingStars: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  reviewCount: {
    fontSize: 12,
    color: colors.secondary500,
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  bookingSection: {
    marginTop: 12,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary100,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  upgradeText: {
    color: colors.secondary500,
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: colors.secondary50,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.secondary100,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.secondary900,
  },
  statLabel: {
    fontSize: 12,
    color: colors.secondary500,
  },
  tabsContainer: {
    marginTop: 8,
  },
  tabsScroll: {
    paddingHorizontal: 16,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
  },
  tabButtonActive: {
    borderBottomColor: colors.primary,
  },
  tabButtonInactive: {
    borderBottomColor: 'transparent',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    textTransform: 'capitalize',
  },
  tabButtonTextActive: {
    color: colors.primary,
  },
  tabButtonTextInactive: {
    color: colors.secondary500,
  },
  tabContentContainer: {
    minHeight: 400,
  },
  tabContent: {
    padding: 16,
  },
  aboutCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.secondary100,
  },
  aboutTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary900,
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    color: colors.secondary600,
    lineHeight: 24,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: colors.primary50,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  skillText: {
    fontSize: 12,
    color: colors.primary600,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: colors.secondary600,
    marginLeft: 8,
  },
  linksRow: {
    flexDirection: 'row',
    gap: 12,
  },
  linkButton: {
    padding: 8,
    backgroundColor: colors.secondary100,
    borderRadius: 20,
  },
  articleSkeleton: {
    height: 96,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: colors.secondary100,
  },
  articleCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.secondary100,
  },
  articleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary900,
    marginBottom: 8,
  },
  articleSummary: {
    fontSize: 13,
    color: colors.secondary500,
    marginBottom: 12,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  articleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  articleDate: {
    fontSize: 12,
    color: colors.secondary400,
    marginLeft: 4,
  },
  articleMetaText: {
    fontSize: 12,
    color: colors.secondary400,
    marginLeft: 4,
  },
  researchSkeleton: {
    height: 96,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: colors.secondary100,
  },
  researchCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.secondary100,
  },
  researchHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  researchIcon: {
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 8,
    marginRight: 12,
  },
  researchInfo: {
    flex: 1,
  },
  researchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary900,
    marginBottom: 4,
  },
  researchSummary: {
    fontSize: 13,
    color: colors.secondary500,
  },
  researchMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  researchDate: {
    fontSize: 12,
    color: colors.secondary400,
    marginLeft: 4,
  },
  citationCount: {
    fontSize: 12,
    color: colors.secondary400,
    marginLeft: 16,
  },
  reviewSkeleton: {
    height: 80,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: colors.secondary100,
  },
  reviewCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.secondary100,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewInfo: {
    flex: 1,
    marginLeft: 12,
  },
  reviewAuthor: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.secondary900,
  },
  reviewDate: {
    fontSize: 11,
    color: colors.secondary400,
  },
  reviewText: {
    fontSize: 13,
    color: colors.secondary600,
  },
  emptyTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 14,
    color: colors.secondary500,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.secondary900,
    marginTop: 16,
  },
  errorText: {
    fontSize: 14,
    color: colors.secondary500,
    marginTop: 8,
  },
  bottomPadding: {
    height: 32,
  },
});
