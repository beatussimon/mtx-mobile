import { View, ActivityIndicator, StyleSheet, Text, ViewStyle } from 'react-native';

interface LoaderProps {
  size?: 'small' | 'large';
  color?: string;
  text?: string;
  fullScreen?: boolean;
}

export function Loader({ size = 'large', color = '#0ea5e9', text, fullScreen = false }: LoaderProps) {
  const content = (
    <View style={styles.content}>
      <ActivityIndicator size={size} color={color} />
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );
  
  if (fullScreen) {
    return <View style={[styles.fullScreen, styles.container]}>{content}</View>;
  }
  
  return content;
}

interface SkeletonProps {
  style?: ViewStyle;
  className?: string;
}

export function Skeleton({ style, className }: SkeletonProps) {
  return <View style={[styles.skeleton, style]} className={className} />;
}

export function CardSkeleton() {
  return (
    <View style={styles.cardSkeleton}>
      <View style={styles.cardSkeletonHeader}>
        <Skeleton style={styles.cardSkeletonAvatar} />
        <View style={styles.cardSkeletonHeaderText}>
          <Skeleton style={styles.cardSkeletonTitle} />
          <Skeleton style={styles.cardSkeletonSubtitle} />
        </View>
      </View>
      <Skeleton style={styles.cardSkeletonLine1} />
      <Skeleton style={styles.cardSkeletonLine2} />
    </View>
  );
}

export function MessageSkeleton() {
  return (
    <View style={styles.messageSkeleton}>
      <Skeleton style={styles.messageSkeletonAvatar} />
      <View style={styles.messageSkeletonContent}>
        <View style={styles.messageSkeletonHeader}>
          <Skeleton style={styles.messageSkeletonTitle} />
        </View>
        <Skeleton style={styles.messageSkeletonText} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
  },
  fullScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 8,
    fontSize: 14,
    color: '#64748b',
  },
  skeleton: {
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
  },
  cardSkeleton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardSkeletonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardSkeletonAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  cardSkeletonHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  cardSkeletonTitle: {
    height: 20,
    width: 128,
    borderRadius: 4,
    marginBottom: 8,
  },
  cardSkeletonSubtitle: {
    height: 16,
    width: 96,
    borderRadius: 4,
  },
  cardSkeletonLine1: {
    height: 16,
    width: '100%',
    borderRadius: 4,
    marginBottom: 8,
  },
  cardSkeletonLine2: {
    height: 16,
    width: '75%',
    borderRadius: 4,
  },
  messageSkeleton: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  messageSkeletonAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  messageSkeletonContent: {
    marginLeft: 8,
    flex: 1,
  },
  messageSkeletonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  messageSkeletonTitle: {
    height: 12,
    width: 80,
    borderRadius: 4,
  },
  messageSkeletonText: {
    height: 40,
    width: 192,
    borderRadius: 8,
  },
});
