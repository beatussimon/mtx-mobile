import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller, Control, FieldError } from 'react-hook-form';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../../src/store';
import { useUpdateProfile } from '../../src/hooks/useAuth';
import { Avatar } from '../../src/components/Avatar';
import { Button } from '../../src/components/Button';
import { Loader } from '../../src/components/Loader';

interface ProfileFormData {
  first_name: string;
  last_name: string;
  bio: string;
  location: string;
  website: string;
  twitter: string;
  linkedin: string;
  github: string;
}

const SOCIAL_ICONS = {
  website: '🌐',
  twitter: '🐦',
  linkedin: '💼',
  github: '💻',
};

// Colors
const colors = {
  primary: '#0ea5e9',
  primary600: '#0284c7',
  secondary50: '#f8fafc',
  secondary100: '#f1f5f9',
  secondary200: '#e2e8f0',
  secondary300: '#cbd5e1',
  secondary400: '#94a3b8',
  secondary500: '#64748b',
  secondary600: '#475569',
  secondary700: '#334155',
  secondary900: '#0f172a',
  white: '#ffffff',
  black: '#000000',
  red500: '#ef4444',
};

export default function ProfileEditScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  
  const [avatarUri, setAvatarUri] = useState<string | null>(profile?.avatar || null);
  const [isUploading, setIsUploading] = useState(false);
  
  const { control, handleSubmit, formState: { errors } } = useForm<ProfileFormData>({
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      bio: profile?.bio || '',
      location: '',
      website: '',
      twitter: '',
      linkedin: '',
      github: '',
    },
  });

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant permission to access your photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant permission to access your camera.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Change Profile Photo',
      'Choose how you want to change your photo',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Library', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const onSubmit = async (data: ProfileFormData) => {
    // Filter out empty social links
    const socialLinks: Record<string, string> = {};
    if (data.website) socialLinks.website = data.website;
    if (data.twitter) socialLinks.twitter = data.twitter;
    if (data.linkedin) socialLinks.linkedin = data.linkedin;
    if (data.github) socialLinks.github = data.github;

    const updateData: {
      bio?: string;
      avatar?: string;
      location?: string;
      social_links?: Record<string, string>;
    } = {
      bio: data.bio,
      location: data.location,
      avatar: avatarUri || undefined,
    };

    if (Object.keys(socialLinks).length > 0) {
      updateData.social_links = socialLinks;
    }

    updateProfile(updateData, {
      onSuccess: () => {
        Alert.alert('Success', 'Your profile has been updated successfully.');
        router.back();
      },
      onError: (error: Error) => {
        Alert.alert('Error', error.message || 'Failed to update profile. Please try again.');
      },
    });
  };

  const handleCancel = () => {
    router.back();
  };

  if (!user) {
    return <Loader fullScreen text="Loading profile..." />;
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity 
          onPress={handleSubmit(onSubmit)} 
          style={[
            styles.saveButton,
            isPending && { opacity: 0.5 },
          ]}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={styles.saveText}>Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Profile Photo */}
        <View style={styles.photoSection}>
          <TouchableOpacity onPress={showImageOptions} disabled={isUploading}>
            <View style={styles.avatarContainer}>
              <Avatar 
                source={avatarUri ? { uri: avatarUri } : null} 
                name={`${user.first_name} ${user.last_name}`} 
                size="xl" 
              />
              {isUploading && (
                <View style={styles.uploadingOverlay}>
                  <ActivityIndicator color="#ffffff" />
                </View>
              )}
              <View style={styles.cameraBadge}>
                <Text style={styles.cameraIcon}>📷</Text>
              </View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={showImageOptions} style={styles.changePhotoButton}>
            <Text style={styles.changePhotoText}>Change Profile Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Name Fields */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <Text style={styles.label}>First Name *</Text>
              <ControllerTextInput
                control={control}
                name="first_name"
                rules={{ required: 'First name is required' }}
                placeholder="First Name"
                error={errors.first_name?.message}
              />
            </View>
            
            <View style={styles.nameField}>
              <Text style={styles.label}>Last Name *</Text>
              <ControllerTextInput
                control={control}
                name="last_name"
                rules={{ required: 'Last name is required' }}
                placeholder="Last Name"
                error={errors.last_name?.message}
              />
            </View>
          </View>
        </View>

        {/* Bio */}
        <View style={styles.section}>
          <Text style={styles.label}>Bio</Text>
          <ControllerTextArea
            control={control}
            name="bio"
            placeholder="Tell us about yourself..."
            maxLength={500}
          />
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.label}>Location</Text>
          <ControllerTextInput
            control={control}
            name="location"
            placeholder="City, Country"
          />
        </View>

        {/* Social Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Social Links</Text>
          
          <SocialInput control={control} name="website" icon={SOCIAL_ICONS.website} placeholder="Website URL" />
          <SocialInput control={control} name="twitter" icon={SOCIAL_ICONS.twitter} placeholder="@username" />
          <SocialInput control={control} name="linkedin" icon={SOCIAL_ICONS.linkedin} placeholder="LinkedIn URL" />
          <SocialInput control={control} name="github" icon={SOCIAL_ICONS.github} placeholder="GitHub URL" />
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button 
            title={isPending ? 'Saving...' : 'Save Changes'} 
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            fullWidth
            size="lg"
          />
          <Button 
            title="Cancel" 
            onPress={handleCancel}
            variant="outline"
            fullWidth
            size="lg"
          />
        </View>
      </View>
    </ScrollView>
  );
}

// Helper components for react-hook-form
function ControllerTextInput({ 
  control, 
  name, 
  rules, 
  placeholder, 
  error,
}: { 
  control: Control<ProfileFormData>;
  name: keyof ProfileFormData;
  rules?: Record<string, unknown>;
  placeholder: string;
  error?: string;
}) {
  return (
    <>
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor={colors.secondary400}
            style={[
              styles.textInput,
              error ? styles.textInputError : {},
            ]}
          />
        )}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </>
  );
}

function ControllerTextArea({ 
  control, 
  name, 
  placeholder, 
  maxLength,
}: { 
  control: Control<ProfileFormData>;
  name: keyof ProfileFormData;
  placeholder: string;
  maxLength?: number;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <>
          <TextInput
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor={colors.secondary400}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={maxLength}
            style={[styles.textInput, styles.textArea]}
          />
          <Text style={styles.charCount}>
            {(value?.length || 0)}/{maxLength || 500} characters
          </Text>
        </>
      )}
    />
  );
}

function SocialInput({ 
  control, 
  name, 
  icon, 
  placeholder,
}: { 
  control: Control<ProfileFormData>;
  name: keyof ProfileFormData;
  icon: string;
  placeholder: string;
}) {
  return (
    <View style={styles.socialRow}>
      <Text style={styles.socialIcon}>{icon}</Text>
      <ControllerTextInput
        control={control}
        name={name}
        placeholder={placeholder}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.secondary100,
  },
  cancelButton: {
    padding: 8,
  },
  cancelText: {
    color: colors.secondary600,
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.secondary900,
  },
  saveButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  saveText: {
    color: colors.primary,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary600,
    borderRadius: 16,
    padding: 8,
    borderWidth: 2,
    borderColor: colors.white,
  },
  cameraIcon: {
    fontSize: 12,
  },
  changePhotoButton: {
    marginTop: 12,
  },
  changePhotoText: {
    color: colors.primary,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.secondary900,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.secondary700,
    marginBottom: 4,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 16,
  },
  nameField: {
    flex: 1,
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.secondary300,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    color: colors.secondary900,
    fontSize: 16,
  },
  textInputError: {
    borderColor: colors.red500,
  },
  textArea: {
    minHeight: 100,
  },
  errorText: {
    color: colors.red500,
    fontSize: 12,
    marginTop: 4,
  },
  charCount: {
    color: colors.secondary400,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  socialIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 24,
  },
  actions: {
    gap: 12,
  },
});
