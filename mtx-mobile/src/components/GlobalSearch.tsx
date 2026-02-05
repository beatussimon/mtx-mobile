import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDebounce } from '../hooks/useDebounce';
import { api } from '../api/client';

interface SearchResult {
  id: number;
  type: 'article' | 'research' | 'professional' | 'category';
  name?: string;
  title?: string;
  summary?: string;
  content?: string;
  author_name?: string;
  category_name?: string;
}

interface RecentSearch {
  id: string;
  query: string;
  type: string;
  timestamp: number;
}

interface Category {
  id: number;
  name: string;
  icon: string;
}

const CATEGORIES: Category[] = [
  { id: 1, name: 'Technology', icon: 'code-slash' },
  { id: 2, name: 'Science', icon: 'flask' },
  { id: 3, name: 'Business', icon: 'business' },
  { id: 4, name: 'Health', icon: 'medkit' },
  { id: 5, name: 'Education', icon: 'school' },
];

export function GlobalSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [categories] = useState<Category[]>(CATEGORIES);

  useEffect(() => {
    loadRecentSearches();
  }, []);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      return;
    }
    search(debouncedQuery);
  }, [debouncedQuery]);

  const loadRecentSearches = () => {
    try {
      const stored = localStorage.getItem('recentSearches');
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load recent searches:', e);
    }
  };

  const saveRecentSearch = (search: RecentSearch) => {
    try {
      const updated = [search, ...recentSearches.filter(s => s.query !== search.query)].slice(0, 10);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save recent search:', e);
    }
  };

  const clearAllRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  const search = async (searchQuery: string) => {
    setIsLoading(true);
    try {
      const response = await api.getArticles({ is_featured: true });
      // Simulate search results
      const mockResults: SearchResult[] = response.results?.map((item: any) => ({
        id: item.id,
        type: 'article',
        title: item.title,
        summary: item.summary,
        author_name: item.author?.username,
        category_name: item.category?.name,
      })) || [];
      setResults(mockResults);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (item: SearchResult) => {
    const search: RecentSearch = {
      id: `${item.type}-${item.id}`,
      query: item.title || item.name || '',
      type: item.type,
      timestamp: Date.now(),
    };
    saveRecentSearch(search);
    switch (item.type) {
      case 'article':
        router.push(`/articles/${item.id}`);
        break;
      case 'research':
        router.push(`/research/${item.id}`);
        break;
      case 'professional':
        router.push(`/professionals/${item.id}`);
        break;
    }
  };

  const handleRecentPress = (item: RecentSearch) => {
    setQuery(item.query);
    const result: SearchResult = {
      id: parseInt(item.id.replace(`${item.type}-`, '')) || 0,
      type: item.type as SearchResult['type'],
      title: item.query,
    };
    handleSearch(result);
  };

  const handleDeleteRecent = (id: string) => {
    const updated = recentSearches.filter(s => s.id !== id);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const onClear = () => {
    setQuery('');
    setResults([]);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'article':
        return 'document-text';
      case 'research':
        return 'library';
      case 'professional':
        return 'person';
      default:
        return 'search';
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'article':
        return '#dbeafe';
      case 'research':
        return '#fef3c7';
      case 'professional':
        return '#dcfce7';
      default:
        return '#f3f4f6';
    }
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color="#6b7280" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search articles, research, experts..."
          placeholderTextColor="#94a3b8"
          style={styles.searchInput}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={onClear} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color="#9ca3af" />
          </TouchableOpacity>
        )}
      </View>

      {query.length < 2 ? (
        <View style={styles.suggestionsContainer}>
          {/* Category Suggestions */}
          {categories.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Browse Categories</Text>
              <View style={styles.categoryContainer}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={styles.categoryButton}
                    onPress={() => router.push(`/(tabs)/categories?category=${category.id}`)}
                  >
                    <View style={styles.categoryIcon}>
                      <Ionicons name={category.icon as any} size={18} color="#3b82f6" />
                    </View>
                    <Text style={styles.categoryText}>{category.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Searches</Text>
                <TouchableOpacity onPress={clearAllRecent}>
                  <Text style={styles.clearAllText}>Clear all</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.recentContainer}>
                {recentSearches.map((search) => (
                  <TouchableOpacity
                    key={search.id}
                    style={styles.recentItem}
                    onPress={() => handleRecentPress(search)}
                  >
                    <Ionicons name="time-outline" size={20} color="#6b7280" />
                    <Text style={styles.recentText}>{search.query}</Text>
                    <Text style={styles.recentTypeText}>{search.type}</Text>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => handleDeleteRecent(search.id)}
                    >
                      <Ionicons name="close-outline" size={18} color="#9ca3af" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Quick Links */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Links</Text>
            <View style={styles.quickLinksContainer}>
              <TouchableOpacity
                style={styles.quickLinkButton}
                onPress={() => router.push('/professionals')}
              >
                <Ionicons name="people-outline" size={18} color="#3b82f6" />
                <Text style={styles.quickLinkText}>Find Experts</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLinkButton}
                onPress={() => router.push('/articles')}
              >
                <Ionicons name="document-text-outline" size={18} color="#8b5cf6" />
                <Text style={styles.quickLinkText}>Articles</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLinkButton}
                onPress={() => router.push('/research')}
              >
                <Ionicons name="library-outline" size={18} color="#f59e0b" />
                <Text style={styles.quickLinkText}>Research</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.resultsContainer}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#0ea5e9" />
              <Text style={styles.loadingText}>Searching...</Text>
            </View>
          ) : results.length > 0 ? (
            <FlatList
              data={results}
              keyExtractor={(item) => `${item.type}-${item.id}`}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.resultItem}
                  onPress={() => handleSearch(item)}
                >
                  <View style={[styles.resultIcon, { backgroundColor: getBgColor(item.type) }]}>
                    <Ionicons name={getIcon(item.type) as any} size={20} color="#6b7280" />
                  </View>
                  <View style={styles.resultContent}>
                    <Text style={styles.resultTitle} numberOfLines={1}>
                      {item.title || item.name}
                    </Text>
                    {(item.author_name || item.category_name) && (
                      <Text style={styles.resultSubtitle} numberOfLines={1}>
                        {item.author_name && `by ${item.author_name}`}
                        {item.author_name && item.category_name && ' • '}
                        {item.category_name}
                      </Text>
                    )}
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                </TouchableOpacity>
              )}
              contentContainerStyle={styles.resultsList}
            />
          ) : (
            <View style={styles.noResultsContainer}>
              <Ionicons name="search-outline" size={64} color="#d1d5db" />
              <Text style={styles.noResultsTitle}>No results found</Text>
              <Text style={styles.noResultsSubtitle}>Try different keywords</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
    marginHorizontal: 16,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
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
  suggestionsContainer: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
    marginBottom: 12,
  },
  clearAllText: {
    fontSize: 14,
    color: '#0ea5e9',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  categoryIcon: {
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    color: '#374151',
  },
  recentContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  recentText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    marginLeft: 12,
  },
  recentTypeText: {
    fontSize: 12,
    color: '#9ca3af',
    marginRight: 8,
    textTransform: 'capitalize',
  },
  deleteButton: {
    padding: 4,
  },
  quickLinksContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  quickLinkText: {
    fontSize: 14,
    color: '#1d4ed8',
    marginLeft: 8,
  },
  resultsContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#6b7280',
  },
  resultsList: {
    paddingHorizontal: 16,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultContent: {
    flex: 1,
    marginLeft: 12,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0f172a',
  },
  resultSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 16,
  },
  noResultsSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
});

// Mock for localStorage in React Native
const localStorage = {
  getItem: (key: string): string | null => {
    try {
      return globalThis.localStorage?.getItem(key) || null;
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      globalThis.localStorage?.setItem(key, value);
    } catch (e) {
      console.error('localStorage setItem error:', e);
    }
  },
  removeItem: (key: string): void => {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch (e) {
      console.error('localStorage removeItem error:', e);
    }
  },
};
