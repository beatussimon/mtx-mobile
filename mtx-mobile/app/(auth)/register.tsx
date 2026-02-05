import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRegister } from '../../src/hooks/useAuth';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Loader } from '../../src/components/Loader';
import { Card, Paragraph } from 'react-native-paper';

const registerSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  password2: z.string().min(1, 'Please confirm your password'),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
}).refine((data) => data.password === data.password2, {
  message: "Passwords don't match",
  path: ['password2'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const router = useRouter();
  const { control, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      password2: '',
      first_name: '',
      last_name: '',
    },
    mode: 'onBlur',
  });
  const { mutate: registerUser, isPending, isError, error } = useRegister();
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const onSubmit = async (data: RegisterFormData) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    setLoading(true);
    try {
      await registerUser(data);
      router.replace('/(tabs)/consultations');
    } catch (err) {
      console.error('Registration error:', err);
    } finally {
      setIsSubmitting(false);
      setLoading(false);
    }
  };
  
  if (loading || isPending) {
    return <Loader fullScreen text="Creating account..." />;
  }
  
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logoText}>MtaalamuX</Text>
            <Text style={styles.subtitleText}>Create your account</Text>
          </View>
          
          <Text style={styles.titleText}>Sign Up</Text>
          
          {/* Error Display */}
          {isError && (
            <Card style={styles.errorCard}>
              <Card.Content>
                <Paragraph style={styles.errorText}>
                  {(error as Error)?.message || 'Registration failed'}
                </Paragraph>
              </Card.Content>
            </Card>
          )}
          
          {/* Name Fields */}
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <Input 
                name="first_name" 
                control={control} 
                label="First Name" 
                placeholder="Optional" 
                autoCapitalize="words"
                defaultValue=""
              />
            </View>
            <View style={styles.nameField}>
              <Input 
                name="last_name" 
                control={control} 
                label="Last Name" 
                placeholder="Optional" 
                autoCapitalize="words"
                defaultValue=""
              />
            </View>
          </View>
          
          <Input 
            name="username" 
            control={control} 
            label="Username" 
            placeholder="Choose a username" 
            error={errors.username?.message}
            defaultValue=""
            autoCapitalize="none"
          />
          <Input 
            name="email" 
            control={control} 
            label="Email" 
            placeholder="Enter your email" 
            keyboardType="email-address"
            error={errors.email?.message}
            defaultValue=""
            autoCapitalize="none"
          />
          <Input 
            name="password" 
            control={control} 
            label="Password" 
            placeholder="Create a password" 
            secureTextEntry 
            error={errors.password?.message}
            defaultValue=""
          />
          <Input 
            name="password2" 
            control={control} 
            label="Confirm Password" 
            placeholder="Confirm your password" 
            secureTextEntry 
            error={errors.password2?.message}
            defaultValue=""
          />
          
          <Button 
            title="Create Account" 
            onPress={handleSubmit(onSubmit)} 
            fullWidth 
            style={styles.button}
            disabled={isSubmitting}
          />
          
          {/* Login Link */}
          <View style={styles.loginLink}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <Text style={styles.loginLinkText}>Sign In</Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ 
  container: { 
    flex: 1, 
    backgroundColor: '#ffffff' 
  }, 
  scrollContent: { 
    flexGrow: 1,
    minHeight: '100%',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0ea5e9',
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  titleText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 24,
  },
  errorCard: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
  },
  nameRow: {
    flexDirection: 'row',
  },
  nameField: {
    flex: 1,
  },
  firstNameField: {
    marginRight: 8,
  },
  lastNameField: {
    marginLeft: 8,
  },
  button: {
    marginTop: 16,
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginText: {
    color: '#64748b',
  },
  loginLinkText: {
    color: '#0ea5e9',
    fontWeight: '600',
  },
});
