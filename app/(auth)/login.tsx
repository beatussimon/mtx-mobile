import { useState, useEffect } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogin } from '../../src/hooks/useAuth';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Loader } from '../../src/components/Loader';
import { Card, Paragraph } from 'react-native-paper';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const router = useRouter();
  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
    mode: 'onBlur',
  });
  const { mutate: login, isPending, isError, error } = useLogin();
  const [loading, setLoading] = useState(false);
  
  // Prevent double-submission warnings
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const onSubmit = async (data: LoginFormData) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    setLoading(true);
    try {
      await login(data);
      router.replace('/(tabs)/consultations');
    } catch (err) {
      console.error('Login error:', err);
    } finally {
      setIsSubmitting(false);
      setLoading(false);
    }
  };
  
  // Show loading state
  if (loading || isPending) {
    return <Loader fullScreen text="Signing in..." />;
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
            <Text style={styles.subtitleText}>Connect with experts worldwide</Text>
          </View>
          
          <Text style={styles.titleText}>Welcome back</Text>
          
          {/* Error Display */}
          {isError && (
            <Card style={styles.errorCard}>
              <Card.Content>
                <Paragraph style={styles.errorText}>
                  {(error as Error)?.message || 'Login failed. Please check your credentials.'}
                </Paragraph>
              </Card.Content>
            </Card>
          )}
          
          {/* Form Fields */}
          <Input 
            name="username" 
            control={control} 
            label="Username" 
            placeholder="Enter your username" 
            error={errors.username?.message}
            defaultValue=""
            autoCapitalize="none"
          />
          <Input 
            name="password" 
            control={control} 
            label="Password" 
            placeholder="Enter your password" 
            secureTextEntry 
            error={errors.password?.message}
            defaultValue=""
          />
          
          <Button 
            title="Sign In" 
            onPress={handleSubmit(onSubmit)} 
            fullWidth 
            style={styles.button}
            disabled={isSubmitting}
          />
          
          {/* Register Link */}
          <View style={styles.registerLink}>
            <Text style={styles.registerText}>Don't have an account? </Text>
            <Link href="/(auth)/register" asChild>
              <Text style={styles.registerLinkText}>Sign Up</Text>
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
  button: {
    marginTop: 16,
  },
  registerLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  registerText: {
    color: '#64748b',
  },
  registerLinkText: {
    color: '#0ea5e9',
    fontWeight: '600',
  },
});
