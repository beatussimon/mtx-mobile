import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

interface AvatarProps {
  source?: { uri: string } | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showVerification?: boolean;
  verificationLevel?: 'gold' | 'green' | null;
  onPress?: () => void;
}

const sizeMap = {
  sm: 32,
  md: 48,
  lg: 64,
  xl: 96,
};

export function Avatar({ source, name, size = 'md', showVerification, verificationLevel, onPress }: AvatarProps) {
  const avatarSize = sizeMap[size];
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const getVerificationColor = () => {
    switch (verificationLevel) {
      case 'gold':
        return '#F59E0B';
      case 'green':
        return '#10B981';
      default:
        return '#6B7280';
    }
  };

  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.container, { width: avatarSize + 12, height: avatarSize + 12 }]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {source?.uri ? (
          <Image source={source} style={[styles.avatar, { width: avatarSize, height: avatarSize }]} />
        ) : (
          <View style={[styles.placeholder, { width: avatarSize, height: avatarSize }]}>
            <Text style={[styles.initials, { fontSize: avatarSize * 0.4 }]}>{initials}</Text>
          </View>
        )}
        {showVerification && (
          <View style={[styles.verification, { backgroundColor: getVerificationColor() }]}>
            <Text style={styles.verificationIcon}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, { width: avatarSize + 12, height: avatarSize + 12 }]}>
      {source?.uri ? (
        <Image source={source} style={[styles.avatar, { width: avatarSize, height: avatarSize }]} />
      ) : (
        <View style={[styles.placeholder, { width: avatarSize, height: avatarSize }]}>
          <Text style={[styles.initials, { fontSize: avatarSize * 0.4 }]}>{initials}</Text>
        </View>
      )}
      {showVerification && (
        <View style={[styles.verification, { backgroundColor: getVerificationColor() }]}>
          <Text style={styles.verificationIcon}>✓</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  placeholder: {
    borderRadius: 9999,
    backgroundColor: '#0EA5E9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  verification: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  verificationIcon: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
