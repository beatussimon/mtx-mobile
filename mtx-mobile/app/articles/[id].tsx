import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useArticle, useLikeArticle, useSaveArticle, useArticleComments } from '../../src/hooks/useArticles';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { Loader } from '../../src/components/Loader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Colors
const colors = {
  primary: '#0ea5e9',
  primary100: '#e0f2fe',
  primary500: '#0ea5e9',
  secondary50: '#f8fafc',
  secondary100: '#f1f5f9',
  secondary400: '#94a3b8',
  secondary500: '#64748b',
  secondary600: '#475569',
  secondary700: '#334155',
  secondary800: '#1e293b',
  secondary900: '#0f172a',
  red50: '#fef2f2',
  white: '#ffffff',
  black: '#000000',
};

// Article Header
function ArticleHeader({ article, onBack }: { article: any; onBack: () => void }) {
  return (
    <View style={styles.articleHeader}>
      {article.image ? (
        <Image
          source={{ uri: article.image }}
          style={styles.articleImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.articleImage, { backgroundColor: colors.primary100 }]} />
      )}
      
      {/* Gradient overlay */}
      <View style={styles.gradientOverlay} />
      
      {/* Back button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBack}
      >
        <Ionicons name="arrow-back" size={24} color="white" />
      </TouchableOpacity>
      
      {/* Article info on image */}
      <View style={styles.articleInfoOverlay}>
        {article.category && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{article.category.name}</Text>
          </View>
        )}
        <Text style={styles.articleTitle} numberOfLines={3}>
          {article.title}
        </Text>
      </View>
    </View>
  );
}

// Author Info
function AuthorInfo({ 
  author, 
  onFollow,
  isFollowing 
}: { 
  author: any; 
  onFollow: () => void;
  isFollowing: boolean;
}) {
  return (
    <View style={styles.authorContainer}>
      <View style={styles.authorContent}>
        <Avatar
          source={author.photo ? { uri: author.photo } : null}
          name={author.user.username}
          size="lg"
          showVerification={author.is_verified}
          verificationLevel={author.verification_level}
        />
        <View style={styles.authorInfo}>
          <View style={styles.authorNameRow}>
            <Text style={styles.authorName} numberOfLines={1}>
              {author.user.username}
            </Text>
            {author.verification_level === 'gold' && (
              <Ionicons name="star" size={14} color="#f59e0b" style={{ marginLeft: 4 }} />
            )}
          </View>
          {author.field && (
            <Text style={styles.authorField}>{author.field.name}</Text>
          )}
        </View>
      </View>
      <Button
        title={isFollowing ? 'Following' : 'Follow'}
        variant={isFollowing ? 'outline' : 'primary'}
        size="sm"
        onPress={onFollow}
      />
    </View>
  );
}

// Action Buttons
function ActionButtons({ 
  article, 
  onLike, 
  onSave,
  onShare 
}: { 
  article: any; 
  onLike: () => void;
  onSave: () => void;
  onShare: () => void;
}) {
  return (
    <View style={styles.actionButtonsContainer}>
      <TouchableOpacity
        style={styles.actionButtonRow}
        onPress={onLike}
      >
        <View style={[
          styles.actionIcon,
          article.is_liked ? { backgroundColor: colors.red50 } : { backgroundColor: colors.secondary50 }
        ]}>
          <Ionicons
            name={article.is_liked ? 'heart' : 'heart-outline'}
            size={22}
            color={article.is_liked ? '#ef4444' : '#6b7280'}
          />
        </View>
        <Text style={styles.actionText}>{article.like_count}</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.actionButtonRow}
      >
        <View style={styles.actionIcon}>
          <Ionicons name="chatbubble-outline" size={22} color="#6b7280" />
        </View>
        <Text style={styles.actionText}>{article.comments_count || 0}</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.actionButtonRow}
        onPress={onShare}
      >
        <View style={styles.actionIcon}>
          <Ionicons name="share-outline" size={22} color="#6b7280" />
        </View>
        <Text style={styles.actionText}>{article.shares || 0}</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={onSave}>
        <View style={styles.actionIcon}>
          <Ionicons name="bookmark-outline" size={22} color="#6b7280" />
        </View>
      </TouchableOpacity>
    </View>
  );
}

// Article Content
function ArticleContent({ content }: { content: string }) {
  return (
    <View style={styles.articleContent}>
      <Text style={styles.articleText}>
        {content}
      </Text>
    </View>
  );
}

// Comments Section
function CommentsSection({ comments, isLoading }: { comments: any[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <View style={styles.commentsLoading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }
  
  if (!comments || comments.length === 0) {
    return (
      <View style={styles.noComments}>
        <Ionicons name="chatbubble-ellipses-outline" size={48} color="#d1d5db" />
        <Text style={styles.noCommentsText}>No comments yet</Text>
        <Text style={styles.noCommentsSubtext}>Be the first to share your thoughts</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.commentsContainer}>
      <Text style={styles.commentsTitle}>
        Comments ({comments.length})
      </Text>
      {comments.map((comment, index) => (
        <View 
          key={comment.id || index}
          style={styles.commentItem}
        >
          <Avatar
            source={comment.author?.photo ? { uri: comment.author.photo } : null}
            name={comment.author?.username || 'User'}
            size="sm"
          />
          <View style={styles.commentContent}>
            <View style={styles.commentHeader}>
              <Text style={styles.commentAuthor}>
                {comment.author?.username || 'Anonymous'}
              </Text>
              <Text style={styles.commentDate}>
                {new Date(comment.created_at).toLocaleDateString()}
              </Text>
            </View>
            <Text style={styles.commentText}>
              {comment.content}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

// Related Articles
function RelatedArticles({ articles, onPress }: { articles: any[]; onPress: (id: number) => void }) {
  if (!articles || articles.length === 0) {
    return null;
  }
  
  return (
    <View style={styles.relatedContainer}>
      <Text style={styles.relatedTitle}>
        Related Articles
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {articles.map((article) => (
          <TouchableOpacity
            key={article.id}
            style={styles.relatedCard}
            onPress={() => onPress(article.id)}
          >
            {article.image && (
              <Image
                source={{ uri: article.image }}
                style={styles.relatedImage}
                resizeMode="cover"
              />
            )}
            <View style={styles.relatedCardContent}>
              <Text style={styles.relatedCardTitle} numberOfLines={2}>
                {article.title}
              </Text>
              <View style={styles.relatedCardAuthor}>
                <Avatar
                  source={article.author?.photo ? { uri: article.author.photo } : null}
                  name={article.author?.username || 'Author'}
                  size="sm"
                />
                <Text style={styles.relatedCardAuthorText} numberOfLines={1}>
                  {article.author?.username}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

// Error State
function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
      <Text style={styles.errorTitle}>Unable to load article</Text>
      <Text style={styles.errorText}>
        The article you're looking for doesn't exist or has been removed.
      </Text>
      <Button title="Go Back" onPress={onRetry} />
    </View>
  );
}

export default function ArticleDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const articleId = parseInt(params.id as string, 10);
  
  const [isFollowing, setIsFollowing] = useState(false);
  
  const { data: article, isLoading, isError } = useArticle(articleId);
  const { data: comments, isLoading: commentsLoading } = useArticleComments(articleId);
  
  const likeMutation = useLikeArticle();
  const saveMutation = useSaveArticle();
  
  const handleBack = () => {
    router.back();
  };
  
  const handleLike = () => {
    if (article) {
      likeMutation.mutate(articleId);
    }
  };
  
  const handleSave = () => {
    if (article) {
      saveMutation.mutate(articleId);
    }
  };
  
  const handleShare = () => {
    // TODO: Implement share functionality
  };
  
  const handleFollow = () => {
    setIsFollowing(!isFollowing);
  };
  
  const handleRelatedPress = (id: number) => {
    router.push(`/articles/${id}`);
  };
  
  if (isLoading) {
    return <Loader fullScreen text="Loading article..." />;
  }
  
  if (isError || !article) {
    return <ErrorState onRetry={() => router.back()} />;
  }
  
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Image */}
      <ArticleHeader article={article} onBack={handleBack} />
      
      {/* Author Info */}
      <AuthorInfo
        author={article.author}
        onFollow={handleFollow}
        isFollowing={isFollowing}
      />
      
      {/* Action Buttons */}
      <ActionButtons
        article={article}
        onLike={handleLike}
        onSave={handleSave}
        onShare={handleShare}
      />
      
      {/* Article Content */}
      <ArticleContent content={article.content} />
      
      {/* Comments Section */}
      <View style={styles.commentsDivider}>
        <CommentsSection comments={comments || []} isLoading={commentsLoading} />
      </View>
      
      {/* Related Articles */}
      {article.related_articles && (
        <View style={styles.relatedDivider}>
          <RelatedArticles
            articles={article.related_articles}
            onPress={handleRelatedPress}
          />
        </View>
      )}
      
      {/* Bottom padding for tab bar */}
      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  articleHeader: {
    position: 'relative',
    height: 256,
  },
  articleImage: {
    width: '100%',
    height: 256,
  },
  gradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: 8,
  },
  articleInfoOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  categoryBadge: {
    backgroundColor: colors.primary500,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  categoryText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  articleTitle: {
    color: colors.white,
    fontSize: 24,
    fontWeight: 'bold',
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary100,
  },
  authorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorInfo: {
    marginLeft: 12,
    flex: 1,
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary900,
  },
  authorField: {
    fontSize: 12,
    color: colors.secondary500,
    marginTop: 2,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary100,
  },
  actionButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 12,
    color: colors.secondary600,
    marginLeft: 8,
  },
  articleContent: {
    padding: 16,
  },
  articleText: {
    fontSize: 14,
    color: colors.secondary800,
    lineHeight: 24,
  },
  commentsLoading: {
    padding: 16,
  },
  noComments: {
    padding: 16,
    alignItems: 'center',
  },
  noCommentsText: {
    color: colors.secondary500,
    textAlign: 'center',
    marginTop: 8,
    fontSize: 14,
  },
  noCommentsSubtext: {
    color: colors.secondary400,
    textAlign: 'center',
    marginTop: 4,
    fontSize: 12,
  },
  commentsContainer: {
    padding: 16,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary900,
    marginBottom: 16,
  },
  commentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  commentContent: {
    flex: 1,
    marginLeft: 12,
    backgroundColor: colors.secondary50,
    borderRadius: 12,
    padding: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  commentAuthor: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.secondary900,
  },
  commentDate: {
    fontSize: 11,
    color: colors.secondary400,
  },
  commentText: {
    fontSize: 13,
    color: colors.secondary700,
    marginTop: 4,
  },
  commentsDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.secondary100,
  },
  relatedDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.secondary100,
  },
  relatedContainer: {
    padding: 16,
  },
  relatedTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary900,
    marginBottom: 12,
  },
  relatedCard: {
    width: 256,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.secondary100,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  relatedImage: {
    width: '100%',
    height: 128,
  },
  relatedCardContent: {
    padding: 12,
  },
  relatedCardTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.secondary900,
  },
  relatedCardAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  relatedCardAuthorText: {
    fontSize: 12,
    color: colors.secondary500,
    marginLeft: 8,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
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
  bottomPadding: {
    height: 80,
  },
});
