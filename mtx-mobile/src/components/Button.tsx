import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle, TextStyle, Platform } from 'react-native';
import { ReactNode } from 'react';
import { Button as PaperButton } from 'react-native-paper';

interface ButtonProps {
  onPress: () => void;
  title?: string;
  children?: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export function Button({
  onPress,
  title,
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const getButtonColor = () => {
    switch (variant) {
      case 'primary':
        return '#0ea5e9';
      case 'secondary':
        return '#64748b';
      case 'outline':
      case 'ghost':
        return 'transparent';
      case 'danger':
        return '#ef4444';
      default:
        return '#0ea5e9';
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'primary':
      case 'secondary':
      case 'danger':
        return '#ffffff';
      case 'outline':
      case 'ghost':
        return '#0ea5e9';
      default:
        return '#ffffff';
    }
  };

  const getBorderWidth = () => {
    return variant === 'outline' ? 1 : 0;
  };

  const getLabelStyle = (): TextStyle => {
    const baseSize = size === 'sm' ? 14 : size === 'lg' ? 18 : 16;
    return { fontSize: baseSize };
  };

  const getContainerStyle = (): ViewStyle => {
    const containerStyle: ViewStyle = {
      backgroundColor: getButtonColor(),
      borderWidth: getBorderWidth(),
      borderColor: '#0ea5e9',
      minWidth: 44,
      minHeight: size === 'sm' ? 32 : size === 'lg' ? 52 : 44,
      paddingHorizontal: size === 'sm' ? 12 : size === 'lg' ? 24 : 16,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 4,
    };
    return containerStyle;
  };

  // Use native PaperButton on native, simple TouchableOpacity on web
  if (Platform.OS === 'web') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        style={[
          styles.webButton,
          getContainerStyle(),
          fullWidth && styles.fullWidth,
          isDisabled && styles.webButtonDisabled,
          style,
        ]}
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator color={getTextColor()} size="small" />
        ) : (
          <Text style={[styles.webLabel, getLabelStyle(), { color: getTextColor() }]}>
            {title || children}
          </Text>
        )}
      </TouchableOpacity>
    );
  }

  // Use PaperButton on native
  const getMode = () => {
    switch (variant) {
      case 'outline':
        return 'outlined';
      case 'ghost':
        return 'text';
      default:
        return 'contained';
    }
  };

  return (
    <PaperButton
      mode={getMode()}
      onPress={onPress}
      disabled={isDisabled}
      loading={loading}
      compact={size === 'sm'}
      style={[
        fullWidth && styles.fullWidth,
        style,
      ]}
      contentStyle={[
        styles.buttonContent,
        size === 'sm' && styles.buttonContentSmall,
        size === 'lg' && styles.buttonContentLarge,
      ]}
      labelStyle={[
        styles.buttonLabel,
        getLabelStyle(),
        { color: getTextColor() },
      ]}
      buttonColor={getButtonColor()}
    >
      {title || children}
    </PaperButton>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  buttonContent: {
    minWidth: 44,
    minHeight: 44,
  },
  buttonContentSmall: {
    minHeight: 32,
    paddingHorizontal: 12,
  },
  buttonContentLarge: {
    minHeight: 52,
    paddingHorizontal: 24,
  },
  buttonLabel: {
    fontFamily: 'System',
    fontWeight: '600',
  },
  // Web-specific styles
  webButton: {
    borderRadius: 4,
  },
  webButtonDisabled: {
    opacity: 0.5,
  },
  webLabel: {
    fontFamily: 'System',
    fontWeight: '600',
  },
});
