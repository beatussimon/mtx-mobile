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
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useResearchDetail, useLikeResearch, useSaveResearch } from '../../src/hooks/useResearch';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { Loader } from '../../src/components/Loader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Colors
const colors = {
  primary: '#0ea5e9',
  primary50: '#f0f9ff',
  secondary50: '#f8fafc',
  secondary100: '#f1f5f9',
  secondary500: '#64748b',
  secondary600: '#475569',
  secondary700: '#334155',
  secondary800: '#1e293b',
  secondary900: '#0f172a',
  green100: '#dcfce7',
  green700: '#15803d',
  amber100: '#fef3c7',
  amber700: '#b45309',
  white: '#ffffff',
  red50: '#fef2f2',
};

// Status Badge
function StatusBadge({ status }: { status: string }) {
  const statusColors: Record<string, { bg: string; text: string }> = {
    published: { bg: colors.green100, text: colors.green700 },
    draft: { bg: colors.amber100, text: colors.amber700 },
    archived: { bg: colors.secondary100, text: colors.secondary600 },
  };
  
  const colorScheme = statusColors[status] || statusColors.draft;
  
  return (
    <View style={[styles.statusBadge, { backgroundColor: colorScheme.bg }]}>
      <Text style={[styles.statusText, { color: colorScheme.text }]}>{status}</Text>
    </View>
  );
}

// Research Header
function ResearchHeader({ research, onBack }: { research: any; onBack: () => void }) {
  return (
    <View style={styles.researchHeader}>
      {research.image ? (
        <Image
          source={{ uri: research.image }}
          style={styles.researchImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.researchImage, { backgroundColor: colors.secondary800 }]}>
          <Ionicons name="library-outline" size={64} color="white" />
        </View>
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
      
      {/* Research info */}
      <View style={styles.researchInfo}>
        <View style={styles.researchInfoRow}>
          <StatusBadge status={research.status} />
          {research.category && (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{research.category.name}</Text>
            </View>
          )}
        </View>
        <Text style={styles.researchTitle} numberOfLines={4}>
          {research.title}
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

// Metadata Section
function MetadataSection({ research }: { research: any }) {
  const metadata = [
    { icon: 'calendar-outline', label: 'Published', value: new Date(research.publish_date).toLocaleDateString() },
    { icon: 'eye-outline', label: 'Views', value: research.views || 0 },
    { icon: 'heart-outline', label: 'Citations', value: research.citations_count || 0 },
  ];
  
  return (
    <View style={styles.metadataContainer}>
      {metadata.map((item, index) => (
        <View key={index} style={styles.metadataItem}>
          <View style={styles.metadataIcon}>
            <Ionicons name={item.icon as any} size={20} color="#6b7280" />
          </View>
          <Text style={styles.metadataValue}>{item.value}</Text>
          <Text style={styles.metadataLabel}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

// Action Buttons
function ActionButtons({ 
  research, 
  onLike, 
  onSave,
  onShare,
  onDownload 
}: { 
  research: any; 
  onLike: () => void;
  onSave: () => void;
  onShare: () => void;
  onDownload: () => void;
}) {
  return (
    <View style={styles.actionButtonsContainer}>
      <TouchableOpacity
        style={styles.actionButtonRow}
        onPress={onLike}
      >
        <View style={[
          styles.actionIcon,
          research.is_liked ? { backgroundColor: colors.red50 } : { backgroundColor: colors.secondary50 }
        ]}>
          <Ionicons
            name={research.is_liked ? 'heart' : 'heart-outline'}
            size={22}
            color={research.is_liked ? '#ef4444' : '#6b7280'}
          />
        </View>
        <Text style={styles.actionText}>{research.like_count}</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.actionButtonRow}
        onPress={onShare}
      >
        <View style={styles.actionIcon}>
          <Ionicons name="share-outline" size={22} color="#6b7280" />
        </View>
        <Text style={styles.actionText}>Share</Text>
      </TouchableOpacity>
      
      {research.document && (
        <TouchableOpacity
          style={styles.actionButtonRow}
          onPress={onDownload}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.primary50 }]}>
            <Ionicons name="download-outline" size={22} color={colors.primary} />
          </View>
          <Text style={[styles.actionText, { color: colors.primary }]}>PDF</Text>
        </TouchableOpacity>
      )}
      
      <TouchableOpacity onPress={onSave}>
        <View style={styles.actionIcon}>
          <Ionicons name="bookmark-outline" size={22} color="#6b7280" />
        </View>
      </TouchableOpacity>
    </View>
  );
}

// Abstract Section
function AbstractSection({ abstract }: { abstract: string }) {
  return (
    <View style={styles.abstractContainer}>
      <Text style={styles.abstractTitle}>Abstract</Text>
      <Text style={styles.abstractText}>
        {abstract}
      </Text>
    </View>
  );
}

// Tags Section
function TagsSection({ tags }: { tags: string[] }) {
  if (!tags || tags.length === 0) {
    return null;
  }
  
  return (
    <View style={styles.tagsContainer}>
      <Text style={styles.tagsTitle}>Keywords</Text>
      <View style={styles.tagsList}>
        {tags.map((tag, index) => (
          <View key={index} style={styles.tagBadge}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// References Section
function ReferencesSection({ references }: { references: string[] }) {
  if (!references || references.length === 0) {
    return null;
  }
  
  return (
    <View style={styles.referencesContainer}>
      <Text style={styles.referencesTitle}>References</Text>
      {references.map((ref, index) => (
        <View key={index} style={styles.referenceItem}>
          <Text style={styles.referenceIndex}>[{index + 1}]</Text>
          <Text style={styles.referenceText}>{ref}</Text>
        </View>
      ))}
    </View>
  );
}

// Related Research
function RelatedResearch({ papers, onPress }: { papers: any[]; onPress: (id: number) => void }) {
  if (!papers || papers.length === 0) {
    return null;
  }
  
  return (
    <View style={styles.relatedContainer}>
      <Text style={styles.relatedTitle}>
        Related Research
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {papers.map((paper) => (
          <TouchableOpacity
            key={paper.id}
            style={styles.relatedCard}
            onPress={() => onPress(paper.id)}
          >
            {paper.image && (
              <Image
                source={{ uri: paper.image }}
                style={styles.relatedImage}
                resizeMode="cover"
              />
            )}
            <View style={styles.relatedCardContent}>
              <Text style={styles.relatedCardTitle} numberOfLines={2}>
                {paper.title}
              </Text>
              <View style={styles.relatedCardAuthor}>
                <Avatar
                  source={paper.author?.photo ? { uri: paper.author.photo } : null}
                  name={paper.author?.username || 'Author'}
                  size="sm"
                />
                <Text style={styles.relatedCardAuthorText} numberOfLines={1}>
                  {paper.author?.username}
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
      <Text style={styles.errorTitle}>Unable to load research</Text>
      <Text style={styles.errorText}>
        The research paper you're looking for doesn't exist or has been removed.
      </Text>
      <Button title="Go Back" onPress={onRetry} />
    </View>
  );
}

export default function ResearchDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const researchId = parseInt(params.id as string, 10);
  
  const [isFollowing, setIsFollowing] = useState(false);
  
  const { data: research, isLoading, isError } = useResearchDetail(researchId);
  
  const likeMutation = useLikeResearch();
  const saveMutation = useSaveResearch();
  
  const handleBack = () => {
    router.back();
  };
  
  const handleLike = () => {
    if (research) {
      likeMutation.mutate(researchId);
    }
  };
  
  const handleSave = () => {
    if (research) {
      saveMutation.mutate(researchId);
    }
  };
  
  const handleShare = () => {
    // TODO: Implement share functionality
  };
  
  const handleDownload = async () => {
    if (research?.document) {
      try {
        await Linking.openURL(research.document);
      } catch (error) {
        console.error('Failed to open document:', error);
      }
    }
  };
  
  const handleFollow = () => {
    setIsFollowing(!isFollowing);
  };
  
  const handleRelatedPress = (id: number) => {
    router.push(`/research/${id}`);
  };
  
  if (isLoading) {
    return <Loader fullScreen text="Loading research paper..." />;
  }
  
  if (isError || !research) {
    return <ErrorState onRetry={() => router.back()} />;
  }
  
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <ResearchHeader research={research} onBack={handleBack} />
      
      {/* Author Info */}
      <AuthorInfo
        author={research.author}
        onFollow={handleFollow}
        isFollowing={isFollowing}
      />
      
      {/* Metadata */}
      <MetadataSection research={research} />
      
      {/* Action Buttons */}
      <ActionButtons
        research={research}
        onLike={handleLike}
        onSave={handleSave}
        onShare={handleShare}
        onDownload={handleDownload}
      />
      
      {/* Abstract */}
      {research.abstract && (
        <AbstractSection abstract={research.abstract} />
      )}
      
      {/* Tags */}
      <TagsSection tags={research.tags || []} />
      
      {/* References */}
      {research.references && (
        <ReferencesSection references={research.references} />
      )}
      
      {/* Related Research */}
      {research.related_research && (
        <RelatedResearch
          papers={research.related_research}
          onPress={handleRelatedPress}
        />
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
  researchHeader: {
    position: 'relative',
    height: 224,
    backgroundColor: colors.secondary900,
  },
  researchImage: {
    width: '100%',
    height: 224,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 8,
  },
  researchInfo: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  researchInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statusBadge: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  categoryBadge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  categoryText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
  },
  researchTitle: {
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
  metadataContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary100,
  },
  metadataItem: {
    alignItems: 'center',
  },
  metadataIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondary50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  metadataValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.secondary900,
  },
  metadataLabel: {
    fontSize: 12,
    color: colors.secondary500,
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
  abstractContainer: {
    padding: 16,
    backgroundColor: colors.secondary50,
  },
  abstractTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary900,
    marginBottom: 12,
  },
  abstractText: {
    fontSize: 14,
    color: colors.secondary700,
    lineHeight: 24,
  },
  tagsContainer: {
    padding: 16,
  },
  tagsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary900,
    marginBottom: 12,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagBadge: {
    backgroundColor: colors.secondary100,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 12,
    color: colors.secondary700,
  },
  referencesContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.secondary100,
  },
  referencesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary900,
    marginBottom: 12,
  },
  referenceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  referenceIndex: {
    fontSize: 12,
    color: colors.secondary500,
    width: 24,
  },
  referenceText: {
    fontSize: 12,
    color: colors.secondary700,
    flex: 1,
  },
  relatedContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.secondary100,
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
