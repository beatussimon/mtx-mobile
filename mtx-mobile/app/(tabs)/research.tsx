import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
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
import { useResearch } from '../../src/hooks/useResearch';
import { useCategories } from '../../src/hooks/useProfessionals';

export default function ResearchScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Use the research hook for data fetching
  const { 
    data: researchData, 
    isLoading, 
    isError, 
    error, 
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useResearch({ 
    category: selectedCategory || undefined,
    status: selectedStatus || undefined
  });

  // Use categories hook
  const { data: categoriesData } = useCategories();

  // Flatten research from paginated response
  const research = researchData?.pages.flatMap((page: any) => page.results || []) || [];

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

  const renderCategorySkeleton = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} style={styles.categorySkeleton} />
      ))}
    </ScrollView>
  );

  const renderCategories = () => {
    const categories = Array.isArray(categoriesData) ? categoriesData : [];
    const statuses = [
      { id: null, label: 'All' },
      { id: 'published', label: 'Published' },
      { id: 'draft', label: 'Drafts' },
      { id: 'archived', label: 'Archived' },
    ];
    
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
        {statuses.map((status) => (
          <TouchableOpacity
            key={status.id || 'all'}
            style={[
              styles.categoryButton, 
              selectedStatus === status.id && styles.selectedCategory
            ]}
            onPress={() => setSelectedStatus(status.id)}
          >
            <Text style={[
              styles.categoryText, 
              selectedStatus === status.id && styles.selectedCategoryText
            ]}>
              {status.label}
            </Text>
          </TouchableOpacity>
        ))}
        <View style={styles.categoryDivider} />
        {categories.slice(0, 3).map((category: any) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton, 
              selectedCategory === category.id && styles.selectedCategory
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text style={[
              styles.categoryText, 
              selectedCategory === category.id && styles.selectedCategoryText
            ]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'draft':
        return styles.statusDraft;
      case 'published':
        return styles.statusPublished;
      case 'reviewed':
        return styles.statusReviewed;
      default:
        return styles.statusDraft;
    }
  };

  const renderResearchCard = ({ item }: { item: any }) => {
    const authorName = item.author?.user?.username || item.author?.username || 'Unknown Author';
    const authorAvatar = item.author?.user?.avatar || item.author?.photo || null;
    
    return (
      <TouchableOpacity
        style={styles.researchCard}
        onPress={() => router.push(`/research/${item.id}`)}
      >
        {item.image && (
          <View style={styles.researchImage}>
            <Skeleton style={styles.researchImageSkeleton} />
          </View>
        )}
        <View style={styles.researchContent}>
          <View style={styles.researchHeader}>
            <Text style={styles.researchCategory}>{item.category?.name || 'Research'}</Text>
            <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
          <Text style={styles.researchTitle} numberOfLines={2}>
            {item.title}
          </Text>
          {item.abstract && (
            <Text style={styles.researchAbstract} numberOfLines={3}>
              {item.abstract}
            </Text>
          )}
          <View style={styles.researchMeta}>
            <View style={styles.researchAuthor}>
              <Avatar
                source={authorAvatar ? { uri: authorAvatar } : null}
                name={authorName}
                size="sm"
              />
              <Text style={styles.researchAuthorText}>{authorName}</Text>
            </View>
            <Text style={styles.researchDate}>
              {new Date(item.publish_date).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.researchStats}>
            {item.like_count !== undefined && (
              <View style={styles.researchStat}>
                <Ionicons name="heart-outline" size={16} color="#6b7280" />
                <Text style={styles.researchStatText}>{item.like_count}</Text>
              </View>
            )}
            {item.citation_count !== undefined && (
              <View style={styles.researchStat}>
                <Ionicons name="book-outline" size={16} color="#6b7280" />
                <Text style={styles.researchStatText}>{item.citation_count}</Text>
              </View>
            )}
            {item.download_count !== undefined && (
              <View style={styles.researchStat}>
                <Ionicons name="download-outline" size={16} color="#6b7280" />
                <Text style={styles.researchStatText}>{item.download_count}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.skeletonCard}>
          <Skeleton style={styles.skeletonImage} />
          <View style={styles.skeletonContent}>
            <View style={styles.skeletonHeader}>
              <Skeleton style={styles.skeletonCategory} />
              <Skeleton style={styles.skeletonStatus} />
            </View>
            <Skeleton style={styles.skeletonTitle} />
            <Skeleton style={styles.skeletonAbstract} />
            <View style={styles.skeletonMeta}>
              <Skeleton style={styles.skeletonAuthor} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="library-outline" size={64} color="#d1d5db" />
      <Text style={styles.emptyTitle}>No research yet</Text>
      <Text style={styles.emptySubtitle}>Check back later for new research papers</Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
      <Text style={styles.errorTitle}>Unable to load research</Text>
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
        <Text style={styles.headerTitle}>Research</Text>
        <Text style={styles.headerSubtitle}>Explore academic research</Text>
      </View>

      {/* Categories */}
      {isLoading ? renderCategorySkeleton() : renderCategories()}

      {/* Research List */}
      {isLoading && research.length === 0 ? (
        renderSkeleton()
      ) : isError && research.length === 0 ? (
        renderErrorState()
      ) : (
        <FlatList
          data={research}
          renderItem={renderResearchCard}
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
    paddingVertical: 24,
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
  categoriesContainer: {
    paddingVertical: 12,
    paddingHorizontal: 24,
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
  categoryDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#e2e8f0',
    marginRight: 8,
    alignSelf: 'center',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  selectedCategoryText: {
    color: '#ffffff',
  },
  list: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  researchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 16,
    overflow: 'hidden',
  },
  researchImage: {
    width: '100%',
    height: 200,
  },
  researchImageSkeleton: {
    width: '100%',
    height: '100%',
  },
  researchContent: {
    padding: 16,
  },
  researchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  researchCategory: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f59e0b',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDraft: {
    backgroundColor: '#fef3c7',
  },
  statusPublished: {
    backgroundColor: '#dcfce7',
  },
  statusReviewed: {
    backgroundColor: '#dbeafe',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  researchTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 8,
  },
  researchAbstract: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 12,
    lineHeight: 20,
  },
  researchMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  researchAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  researchAuthorText: {
    fontSize: 14,
    color: '#475569',
    marginLeft: 8,
  },
  researchDate: {
    fontSize: 12,
    color: '#94a3b8',
  },
  researchStats: {
    flexDirection: 'row',
    gap: 16,
  },
  researchStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  researchStatText: {
    fontSize: 14,
    color: '#6b7280',
  },
  skeletonContainer: {
    paddingHorizontal: 24,
  },
  skeletonCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 16,
    overflow: 'hidden',
  },
  skeletonImage: {
    width: '100%',
    height: 200,
  },
  skeletonContent: {
    padding: 16,
  },
  skeletonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  skeletonCategory: {
    width: 60,
    height: 12,
    borderRadius: 4,
  },
  skeletonStatus: {
    width: 50,
    height: 20,
    borderRadius: 10,
  },
  skeletonTitle: {
    width: '100%',
    height: 20,
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonAbstract: {
    width: '75%',
    height: 16,
    borderRadius: 4,
    marginBottom: 12,
  },
  skeletonMeta: {
    marginTop: 8,
  },
  skeletonAuthor: {
    width: 100,
    height: 16,
    borderRadius: 4,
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
