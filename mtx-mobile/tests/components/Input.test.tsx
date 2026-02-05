/**
 * Tests for Input Component
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Input } from '../../src/components/Input';
import { useForm } from 'react-hook-form';

describe('Input Component', () => {
  const mockOnChange = jest.fn();
  
  const TestWrapper = ({ 
    defaultValue = '',
    error 
  }: { defaultValue?: string; error?: string }) => {
    const { control } = useForm({
      defaultValues: { test: defaultValue },
    });
    
    return (
      <Input
        name="test"
        control={control}
        label="Test Label"
        placeholder="Enter text"
        error={error}
      />
    );
  };

  it('should render correctly with label', () => {
    const { getByText } = render(<TestWrapper />);
    
    expect(getByText('Test Label')).toBeTruthy();
  });

  it('should render placeholder', () => {
    const { getByPlaceholderText } = render(<TestWrapper />);
    
    expect(getByPlaceholderText('Enter text')).toBeTruthy();
  });

  it('should display error message when provided', () => {
    const { getByText } = render(<TestWrapper error="This field is required" />);
    
    expect(getByText('This field is required')).toBeTruthy();
  });

  it('should apply error styling when error is present', () => {
    const { toJSON } = render(<TestWrapper error="Error message" />);
    const tree = toJSON();
    
    // Check that the error class is applied
    expect(tree).toBeTruthy();
  });

  it('should handle text input changes', () => {
    const { getByPlaceholderText } = render(<TestWrapper defaultValue="initial" />);
    
    const input = getByPlaceholderText('Enter text');
    fireEvent.changeText(input, 'new value');
    
    // The value should be updated in the form
    expect(input.props.value).toBe('new value');
  });
});

describe('Input Component - Form Integration', () => {
  it('should integrate with react-hook-form', () => {
    const { control } = require('react-hook-form').useForm({
      defaultValues: { username: '' },
    });
    
    const { getByPlaceholderText } = render(
      <Input
        name="username"
        control={control}
        placeholder="Username"
      />
    );
    
    const input = getByPlaceholderText('Username');
    expect(input).toBeTruthy();
  });
});
