/**
 * Tests for Login and Register Screens
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useAuthStore } from '../../src/store';

// Mock the API client
jest.mock('../../src/api/client', () => ({
  api: {
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    getCurrentUser: jest.fn(),
  },
}));

// Mock expo-router
jest.mock('expo-router', () => ({
  router: {
    replace: jest.fn(),
  },
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => <>{children}</>,
}));

// Mock secure store
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('Login Screen', () => {
  const mockLogin = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock useLogin hook
    jest.mock('../../src/hooks/useAuth', () => ({
      useLogin: () => ({
        mutate: mockLogin,
        isPending: false,
        isError: false,
        error: null,
      }),
    }));
  });

  it('should render login form elements', () => {
    // We need to mock the component properly
    const { getByText, getByPlaceholderText } = render(
      require('../../app/(auth)/login').default()
    );
    
    expect(getByText('MtaalamuX')).toBeTruthy();
    expect(getByText('Welcome back')).toBeTruthy();
    expect(getByPlaceholderText('Enter your username')).toBeTruthy();
    expect(getByPlaceholderText('Enter your password')).toBeTruthy();
  });

  it('should have sign in button', () => {
    const { getByText } = render(
      require('../../app/(auth)/login').default()
    );
    
    expect(getByText('Sign In')).toBeTruthy();
  });

  it('should have link to register', () => {
    const { getByText } = render(
      require('../../app/(auth)/login').default()
    );
    
    expect(getByText("Don't have an account?")).toBeTruthy();
    expect(getByText('Sign Up')).toBeTruthy();
  });
});

describe('Register Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render register form elements', () => {
    const { getByText, getByPlaceholderText } = render(
      require('../../app/(auth)/register').default()
    );
    
    expect(getByText('MtaalamuX')).toBeTruthy();
    expect(getByText('Sign Up')).toBeTruthy();
    expect(getByPlaceholderText('Optional')).toBeTruthy(); // First/Last name
    expect(getByPlaceholderText('Choose a username')).toBeTruthy();
    expect(getByPlaceholderText('Enter your email')).toBeTruthy();
  });

  it('should have create account button', () => {
    const { getByText } = render(
      require('../../app/(auth)/register').default()
    );
    
    expect(getByText('Create Account')).toBeTruthy();
  });

  it('should have link to login', () => {
    const { getByText } = render(
      require('../../app/(auth)/register').default()
    );
    
    expect(getByText('Already have an account?')).toBeTruthy();
    expect(getByText('Sign In')).toBeTruthy();
  });
});

describe('Form Validation', () => {
  it('should show error when username is empty', async () => {
    const { getByText, getByPlaceholderText } = render(
      require('../../app/(auth)/login').default()
    );
    
    const usernameInput = getByPlaceholderText('Enter your username');
    const passwordInput = getByPlaceholderText('Enter your password');
    
    // Clear inputs
    fireEvent.changeText(usernameInput, '');
    fireEvent.changeText(passwordInput, '');
    
    // Submit form
    const signInButton = getByText('Sign In');
    fireEvent.press(signInButton);
    
    // Wait for validation errors
    await waitFor(() => {
      expect(getByText('Username is required')).toBeTruthy();
    });
  });

  it('should show error when password is empty', async () => {
    const { getByText, getByPlaceholderText } = render(
      require('../../app/(auth)/login').default()
    );
    
    const usernameInput = getByPlaceholderText('Enter your username');
    const passwordInput = getByPlaceholderText('Enter your password');
    
    // Fill username but leave password empty
    fireEvent.changeText(usernameInput, 'testuser');
    fireEvent.changeText(passwordInput, '');
    
    // Submit form
    const signInButton = getByText('Sign In');
    fireEvent.press(signInButton);
    
    // Wait for validation errors
    await waitFor(() => {
      expect(getByText('Password is required')).toBeTruthy();
    });
  });

  it('should validate email format on register', async () => {
    const { getByText, getByPlaceholderText } = render(
      require('../../app/(auth)/register').default()
    );
    
    const emailInput = getByPlaceholderText('Enter your email');
    
    // Enter invalid email
    fireEvent.changeText(emailInput, 'invalid-email');
    
    // Submit form
    const createButton = getByText('Create Account');
    fireEvent.press(createButton);
    
    // Wait for validation error
    await waitFor(() => {
      expect(getByText('Invalid email address')).toBeTruthy();
    });
  });

  it('should validate password match on register', async () => {
    const { getByText, getByPlaceholderText } = render(
      require('../../app/(auth)/register').default()
    );
    
    const passwordInput = getByPlaceholderText('Create a password');
    const confirmPasswordInput = getByPlaceholderText('Confirm your password');
    
    // Enter mismatched passwords
    fireEvent.changeText(passwordInput, 'password123');
    fireEvent.changeText(confirmPasswordInput, 'differentpassword');
    
    // Submit form
    const createButton = getByText('Create Account');
    fireEvent.press(createButton);
    
    // Wait for validation error
    await waitFor(() => {
      expect(getByText("Passwords don't match")).toBeTruthy();
    });
  });
});

describe('Index Screen Redirect', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should redirect to login when no user is authenticated', () => {
    const router = require('expo-router').router;
    
    // Set no user
    useAuthStore.setState({ user: null });
    
    render(require('../../app/index').default());
    
    expect(router.replace).toHaveBeenCalledWith('/(auth)/login');
  });

  it('should redirect to tabs when user is authenticated', () => {
    const router = require('expo-router').router;
    
    // Set authenticated user
    useAuthStore.setState({
      user: {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        first_name: 'Test',
        last_name: 'User',
        date_joined: '2024-01-01',
        verification_level: null,
      },
    });
    
    render(require('../../app/index').default());
    
    expect(router.replace).toHaveBeenCalledWith('/(tabs)/consultations');
  });
});
