import { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCategories } from '../../src/hooks/useProfessionals';
import { Loader, Skeleton } from '../../src/components/Loader';

// Category interface
interface Category {
  id: number;
  name: string;
  description?: string;
  image?: string;
  professional_count: number;
}

// Category icons mapping
const categoryIcons: Record<string, string> = {
  'Technology': 'code-slash',
  'Business': 'business',
  'Health': 'heart',
  'Education': 'school',
  'Finance': 'wallet',
  'Marketing': 'megaphone',
  'Design': 'color-palette',
  'Science': 'flask',
  'Engineering': 'construct',
  'Arts': 'paintbrush',
};

// Get icon for a category
function getCategoryIcon(name: string): string {
  const key = Object.keys(categoryIcons).find((k) =>
    name.toLowerCase().includes(k.toLowerCase())
  );
  return key ? categoryIcons[key] : 'folder';
}

// Get background color for a category
function getCategoryColor(name: string): string {
  const colors: Record<string, string> = {
    'Technology': '#e0f2fe',
    'Business': '#f0fdf4',
    'Health': '#fef2f2',
    'Education': '#f0fdf4',
    'Finance': '#f0fdf4',
    'Marketing': '#faf5ff',
    'Design': '#fef3c7',
    'Science': '#f0fdf4',
    'Engineering': '#f0fdf4',
    'Arts': '#fef3c7',
  };
  const key = Object.keys(colors).find((k) =>
    name.toLowerCase().includes(k.toLowerCase())
  );
  return key ? colors[key] : '#f1f5f9';
}

function CategoryCard({
  category,
  onPress,
}: {
  category: Category;
  onPress: () => void;
}) {
  const iconName = getCategoryIcon(category.name);
  const bgColor = getCategoryColor(category.name);

  return (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.categoryContent}>
        {/* Icon */}
        <View style={[styles.categoryIcon, { backgroundColor: bgColor }]}>
          <Ionicons name={iconName as any} size={28} color="#64748b" />
        </View>

        {/* Info */}
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryName}>{category.name}</Text>
          {category.description && (
            <Text style={styles.categoryDescription} numberOfLines={1}>
              {category.description}
            </Text>
          )}
          <View style={styles.categoryMeta}>
            <Ionicons name="people-outline" size={14} color="#64748b" />
            <Text style={styles.categoryCount}>
              {' '}
              {category.professional_count} professional
              {category.professional_count !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        {/* Arrow */}
        <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
      </View>
    </TouchableOpacity>
  );
}

function SearchBar({
  value,
  onChangeText,
  onClear,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
}) {
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search-outline" size={20} color="#6b7280" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search categories..."
        placeholderTextColor="#94a3b8"
        style={styles.searchInput}
      />
      {value.length > 0 ? (
        <TouchableOpacity onPress={onClear} style={styles.clearButton}>
          <Ionicons name="close-circle" size={20} color="#9ca3af" />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

function FeaturedCategoryCard({
  category,
  onPress,
}: {
  category: Category;
  onPress: () => void;
}) {
  const iconName = getCategoryIcon(category.name);
  const bgColor = getCategoryColor(category.name);

  const width = 140;

  return (
    <TouchableOpacity
      style={[styles.featuredCard, { width }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.featuredIcon, { backgroundColor: bgColor }]}>
        <Ionicons name={iconName as any} size={24} color="#64748b" />
      </View>
      <Text style={styles.featuredName} numberOfLines={2}>
        {category.name}
      </Text>
      <Text style={styles.featuredCount}>
        {category.professional_count} experts
      </Text>
    </TouchableOpacity>
  );
}

function CategorySkeleton() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonRow}>
        <Skeleton style={styles.skeletonIcon} />
        <View style={styles.skeletonInfo}>
          <Skeleton style={styles.skeletonTitle} />
          <Skeleton style={styles.skeletonSubtitle} />
        </View>
      </View>
    </View>
  );
}

function EmptyState({ searchQuery }: { searchQuery: string }) {
  return (
    <View style={styles.emptyContainer}>
      <Ionicons
        name={searchQuery ? 'search' : 'folder-open-outline'}
        size={64}
        color="#d1d5db"
      />
      <Text style={styles.emptyTitle}>
        {searchQuery ? 'No categories found' : 'No categories yet'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery
          ? 'Try different keywords'
          : 'Check back later for new categories'}
      </Text>
    </View>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.errorSubtitle}>
        Unable to load categories. Please try again.
      </Text>
      <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
        <Text style={styles.retryButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function CategoriesScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Fetch categories
  const { data: categoriesData, isLoading, isError, refetch } = useCategories();

  // Normalize categories - handle both array and paginated response formats
  const categories: Category[] = Array.isArray(categoriesData)
    ? categoriesData
    : categoriesData?.results || [];

  // Filter categories based on search
  const filteredCategories = categories.filter((category: Category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Featured categories (top 5 by professional count)
  const featuredCategories = categories
    .slice()
    .sort((a: Category, b: Category) => b.professional_count - a.professional_count)
    .slice(0, 5);

  // Handle pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Handle category press
  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/professionals',
      params: { category: String(category.id), categoryName: category.name },
    });
  };

  // Handle search
  const handleSearch = (text: string) => {
    setSearchQuery(text);
  };

  // Clear search
  const clearSearch = () => {
    setSearchQuery('');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Categories</Text>
        <Text style={styles.headerSubtitle}>
          Browse professionals by category
        </Text>
      </View>

      {/* Search Bar */}
      <SearchBar
        value={searchQuery}
        onChangeText={handleSearch}
        onClear={clearSearch}
      />

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <CategorySkeleton key={i} />
          ))}
        </View>
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={filteredCategories}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            featuredCategories.length > 0 && !searchQuery ? (
              <View style={styles.featuredSection}>
                <Text style={styles.sectionTitle}>Featured Categories</Text>
                <FlatList
                  horizontal
                  data={featuredCategories}
                  keyExtractor={(item) => item.id.toString()}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.featuredList}
                  renderItem={({ item }) => (
                    <FeaturedCategoryCard
                      category={item}
                      onPress={() => handleCategoryPress(item)}
                    />
                  )}
                />
              </View>
            ) : null
          }
          ListHeaderComponentStyle={styles.listHeader}
          ListFooterComponent={
            <Text style={styles.footerText}>
              {filteredCategories.length} categor
              {filteredCategories.length !== 1 ? 'ies' : 'y'} total
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.listItem}>
              <CategoryCard
                category={item}
                onPress={() => handleCategoryPress(item)}
              />
            </View>
          )}
          ListEmptyComponent={<EmptyState searchQuery={searchQuery} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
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
    marginTop: -12,
    marginBottom: 16,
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
  loadingContainer: {
    padding: 24,
  },
  list: {
    paddingBottom: 24,
  },
  listHeader: {
    marginBottom: 16,
  },
  listItem: {
    marginHorizontal: 24,
    marginBottom: 12,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#94a3b8',
    paddingVertical: 16,
  },
  featuredSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 12,
    paddingHorizontal: 24,
  },
  featuredList: {
    paddingHorizontal: 24,
  },
  featuredCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  featuredIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  featuredName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    textAlign: 'center',
  },
  featuredCount: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  categoryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 16,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  categoryDescription: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  categoryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  categoryCount: {
    fontSize: 12,
    color: '#64748b',
  },
  skeletonCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skeletonIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  skeletonInfo: {
    flex: 1,
    marginLeft: 16,
  },
  skeletonTitle: {
    width: '60%',
    height: 16,
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonSubtitle: {
    width: '40%',
    height: 12,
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
    textAlign: 'center',
    paddingHorizontal: 40,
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
    backgroundColor: '#0ea5e9',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
});
