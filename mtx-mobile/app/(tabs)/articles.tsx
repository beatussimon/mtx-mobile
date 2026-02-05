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
import { useArticles } from '../../src/hooks/useArticles';
import { useCategories } from '../../src/hooks/useProfessionals';
import type { Article } from '../../src/types/api';

export default function ArticlesScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Use the articles hook for data fetching
  const { 
    data: articlesData, 
    isLoading, 
    isError, 
    error, 
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useArticles({ 
    category: selectedCategory || undefined
  });

  // Use categories hook
  const { data: categoriesData } = useCategories();

  // Flatten articles from paginated response
  const articles = articlesData?.pages.flatMap((page: any) => page.results || []) || [];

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
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
        <TouchableOpacity
          key="all"
          style={[
            styles.categoryButton, 
            !selectedCategory && styles.selectedCategory
          ]}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={[
            styles.categoryText, 
            !selectedCategory && styles.selectedCategoryText
          ]}>
            All
          </Text>
        </TouchableOpacity>
        {categories.map((category: any) => (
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

  const renderArticleCard = ({ item }: { item: any }) => {
    const authorName = item.author?.user?.username || item.author?.username || 'Unknown Author';
    const authorAvatar = item.author?.user?.avatar || item.author?.photo || null;
    
    return (
      <TouchableOpacity
        style={styles.articleCard}
        onPress={() => router.push(`/articles/${item.id}`)}
      >
        {item.image && (
          <View style={styles.articleImage}>
            <Skeleton style={styles.articleImageSkeleton} />
          </View>
        )}
        <View style={styles.articleContent}>
          {item.category && (
            <Text style={styles.articleCategory}>{item.category.name}</Text>
          )}
          <Text style={styles.articleTitle} numberOfLines={2}>
            {item.title}
          </Text>
          {item.content && (
            <Text style={styles.articleSummary} numberOfLines={2}>
              {item.content}
            </Text>
          )}
          <View style={styles.articleMeta}>
            <View style={styles.articleAuthor}>
              <Avatar
                source={authorAvatar ? { uri: authorAvatar } : null}
                name={authorName}
                size="sm"
              />
              <Text style={styles.articleAuthorText}>{authorName}</Text>
            </View>
            <Text style={styles.articleDate}>
              {new Date(item.publish_date).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.articleStats}>
            {item.like_count !== undefined && (
              <View style={styles.articleStat}>
                <Ionicons name="heart-outline" size={16} color="#6b7280" />
                <Text style={styles.articleStatText}>{item.like_count}</Text>
              </View>
            )}
            {item.comments_count !== undefined && (
              <View style={styles.articleStat}>
                <Ionicons name="chatbubble-outline" size={16} color="#6b7280" />
                <Text style={styles.articleStatText}>{item.comments_count}</Text>
              </View>
            )}
            {item.shares !== undefined && (
              <View style={styles.articleStat}>
                <Ionicons name="share-outline" size={16} color="#6b7280" />
                <Text style={styles.articleStatText}>{item.shares}</Text>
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
            <Skeleton style={styles.skeletonCategory} />
            <Skeleton style={styles.skeletonTitle} />
            <Skeleton style={styles.skeletonSummary} />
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
      <Ionicons name="document-text-outline" size={64} color="#d1d5db" />
      <Text style={styles.emptyTitle}>No articles yet</Text>
      <Text style={styles.emptySubtitle}>Check back later for new content</Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
      <Text style={styles.errorTitle}>Unable to load articles</Text>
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
        <Text style={styles.headerTitle}>Articles</Text>
        <Text style={styles.headerSubtitle}>Discover insights from experts</Text>
      </View>

      {/* Categories */}
      {isLoading ? renderCategorySkeleton() : renderCategories()}

      {/* Articles List */}
      {isLoading && articles.length === 0 ? (
        renderSkeleton()
      ) : isError && articles.length === 0 ? (
        renderErrorState()
      ) : (
        <FlatList
          data={articles}
          renderItem={renderArticleCard}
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
  articleCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 16,
    overflow: 'hidden',
  },
  articleImage: {
    width: '100%',
    height: 200,
  },
  articleImageSkeleton: {
    width: '100%',
    height: '100%',
  },
  articleContent: {
    padding: 16,
  },
  articleCategory: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0ea5e9',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  articleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 8,
  },
  articleSummary: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 12,
    lineHeight: 20,
  },
  articleMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  articleAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  articleAuthorText: {
    fontSize: 14,
    color: '#475569',
    marginLeft: 8,
  },
  articleDate: {
    fontSize: 12,
    color: '#94a3b8',
  },
  articleStats: {
    flexDirection: 'row',
    gap: 16,
  },
  articleStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  articleStatText: {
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
  skeletonCategory: {
    width: 60,
    height: 12,
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonTitle: {
    width: '100%',
    height: 20,
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonSummary: {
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
