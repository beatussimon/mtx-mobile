import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { Loader, Skeleton } from '../../src/components/Loader';
import { useProfessionals, useCategories } from '../../src/hooks/useProfessionals';
import type { Professional as ProfessionalType } from '../../src/types/api';

export default function ProfessionalsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Use the professionals hook for data fetching
  const { 
    data: professionalsData, 
    isLoading, 
    isError, 
    error, 
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useProfessionals({ 
    category: selectedCategory || undefined,
    q: searchQuery || undefined
  });

  // Use categories hook
  const { data: categoriesData } = useCategories();

  // Flatten professionals from paginated response
  const professionals = professionalsData?.pages.flatMap((page: any) => page.results || []) || [];

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleRetry = () => {
    refetch();
  };

  const renderSearchBar = () => (
    <View style={styles.searchBar}>
      <Ionicons name="search-outline" size={20} color="#6b7280" />
      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search professionals..."
        placeholderTextColor="#94a3b8"
        style={styles.searchInput}
      />
      {searchQuery.length > 0 && (
        <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
          <Ionicons name="close-circle" size={20} color="#9ca3af" />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderCategorySkeleton = () => (
    <View style={styles.categoryContainer}>
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} style={styles.categorySkeleton} />
      ))}
    </View>
  );

  const renderCategories = () => {
    const categories = Array.isArray(categoriesData) ? categoriesData : [];
    return (
      <View style={styles.categoryContainer}>
        <TouchableOpacity
          key="all"
          style={[
            styles.categoryButton, 
            (!selectedCategory) && styles.selectedCategory
          ]}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={[
            styles.categoryText, 
            (!selectedCategory) && styles.selectedCategoryText
          ]}>
            All
          </Text>
        </TouchableOpacity>
        {categories.map((category: any) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton, 
              selectedCategory === category.name && styles.selectedCategory
            ]}
            onPress={() => setSelectedCategory(category.name)}
          >
            <Text style={[
              styles.categoryText, 
              selectedCategory === category.name && styles.selectedCategoryText
            ]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderProfessionalCard = ({ item }: { item: ProfessionalType }) => {
    const handlePress = () => {
      router.push(`/professionals/${item.id}`);
    };

    return (
      <TouchableOpacity style={styles.card} onPress={handlePress}>
        <View style={styles.cardHeader}>
          <Avatar
            source={item.photo ? { uri: item.photo } : null}
            name={`${item.user.first_name} ${item.user.last_name}`}
            size="lg"
            showVerification={item.verification_level === 'gold'}
            verificationLevel={item.verification_level as 'gold' | 'green' | null}
          />
          <View style={styles.cardHeaderInfo}>
            <View style={styles.cardHeaderTop}>
              <Text style={styles.professionalName} numberOfLines={1}>
                {item.user.username}
              </Text>
              {item.verification_level === 'gold' && (
                <View style={styles.goldBadge}>
                  <Text style={styles.goldBadgeText}>⭐ Gold</Text>
                </View>
              )}
            </View>
            <Text style={styles.professionalField} numberOfLines={1}>
              {item.subfield || item.field?.name || 'Expert'}
            </Text>
            <View style={styles.statsRow}>
              {item.average_rating > 0 && (
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color="#f59e0b" />
                  <Text style={styles.ratingText}>{item.average_rating.toFixed(1)}</Text>
                </View>
              )}
              <View style={styles.followersContainer}>
                <Ionicons name="people-outline" size={14} color="#6b7280" />
                <Text style={styles.followersText}>{item.follower_count} followers</Text>
              </View>
            </View>
          </View>
        </View>

        {item.field && (
          <View style={styles.badgesRow}>
            <View style={styles.fieldBadge}>
              <Text style={styles.fieldBadgeText}>{item.field.name}</Text>
            </View>
            {item.allow_instant_messaging && (
              <View style={styles.availableBadge}>
                <Text style={styles.availableBadgeText}>Available</Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.cardActions}>
          <View style={styles.primaryAction}>
            <Button
              title="Book"
              onPress={handlePress}
              variant="primary"
              size="sm"
            />
          </View>
          <TouchableOpacity
            style={styles.secondaryAction}
            onPress={handlePress}
          >
            <Text style={styles.secondaryActionText}>View Profile</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={styles.skeletonCard}>
          <View style={styles.skeletonHeader}>
            <Skeleton style={styles.skeletonAvatar} />
            <View style={styles.skeletonHeaderText}>
              <Skeleton style={styles.skeletonTitle} />
              <Skeleton style={styles.skeletonSubtitle} />
              <View style={styles.skeletonStatsRow}>
                <Skeleton style={styles.skeletonStat} />
                <Skeleton style={styles.skeletonStat} />
              </View>
            </View>
          </View>
          <View style={styles.skeletonActions}>
            <Skeleton style={styles.skeletonButton} />
            <Skeleton style={styles.skeletonButton} />
          </View>
        </View>
      ))}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search" size={64} color="#d1d5db" />
      <Text style={styles.emptyTitle}>
        {searchQuery ? 'No experts found' : 'No professionals yet'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery
          ? 'Try different keywords'
          : 'Check back later for new professionals'}
      </Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
      <Text style={styles.errorTitle}>Unable to load professionals</Text>
      <Text style={styles.errorSubtitle}>
        {error?.message || 'Please check your connection and try again'}
      </Text>
      <Button title="Try Again" style={styles.errorButton} onPress={handleRetry} />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Browse Experts</Text>
        <Text style={styles.headerSubtitle}>
          Find and connect with verified professionals
        </Text>
      </View>

      {/* Search Bar */}
      {renderSearchBar()}

      {/* Categories */}
      {isLoading ? renderCategorySkeleton() : renderCategories()}

      {/* Results Count */}
      {professionals.length > 0 && (
        <Text style={styles.resultsCount}>
          {professionals.length} professional{professionals.length !== 1 ? 's' : ''} found
        </Text>
      )}

      {/* Professional List */}
      {isLoading && professionals.length === 0 ? (
        renderSkeleton()
      ) : isError && professionals.length === 0 ? (
        renderErrorState()
      ) : (
        <FlatList
          data={professionals}
          renderItem={renderProfessionalCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          ListEmptyComponent={renderEmptyState()}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={styles.loadingFooter}>
                <ActivityIndicator size="small" color="#0ea5e9" />
              </View>
            ) : null
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 24,
    marginVertical: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#0f172a',
  },
  clearButton: {
    padding: 4,
  },
  categoryContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  categorySkeleton: {
    width: 80,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
  },
  selectedCategory: {
    backgroundColor: '#0ea5e9',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  selectedCategoryText: {
    color: '#ffffff',
  },
  resultsCount: {
    fontSize: 14,
    color: '#64748b',
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  list: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardHeaderInfo: {
    flex: 1,
    marginLeft: 16,
  },
  cardHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  professionalName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
    marginRight: 8,
  },
  goldBadge: {
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  goldBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#92400e',
  },
  professionalField: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#0f172a',
    marginLeft: 4,
    fontWeight: '500',
  },
  followersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  followersText: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 4,
  },
  badgesRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  fieldBadge: {
    backgroundColor: '#e0f2fe',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fieldBadgeText: {
    fontSize: 12,
    color: '#0369a1',
  },
  availableBadge: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  availableBadgeText: {
    fontSize: 12,
    color: '#15803d',
  },
  cardActions: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    gap: 8,
  },
  primaryAction: {
    flex: 1,
  },
  secondaryAction: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  skeletonContainer: {
    paddingHorizontal: 24,
  },
  skeletonCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    padding: 16,
    marginBottom: 12,
  },
  skeletonHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  skeletonAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  skeletonHeaderText: {
    flex: 1,
    marginLeft: 16,
  },
  skeletonTitle: {
    height: 20,
    width: 128,
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonSubtitle: {
    height: 16,
    width: 96,
    borderRadius: 4,
  },
  skeletonStatsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  skeletonStat: {
    height: 16,
    width: 64,
    borderRadius: 4,
  },
  skeletonActions: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 8,
  },
  skeletonButton: {
    height: 36,
    width: 96,
    borderRadius: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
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
  errorButton: {
    marginTop: 16,
  },
  loadingFooter: {
    paddingVertical: 16,
    alignItems: 'center',
  },
});
