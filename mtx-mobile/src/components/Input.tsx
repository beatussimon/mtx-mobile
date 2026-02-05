import { View, StyleSheet } from 'react-native';
import { Controller, Control } from 'react-hook-form';
import { TextInput as PaperTextInput, Text } from 'react-native-paper';

interface InputProps {
  name: string;
  control: Control<any>;
  label?: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  error?: string;
  multiline?: boolean;
  numberOfLines?: number;
  style?: object;
  defaultValue?: string;
}

export function Input({
  name,
  control,
  label,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  multiline = false,
  numberOfLines = 1,
  style,
  defaultValue = '',
}: InputProps) {
  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={styles.label}>{label}</Text>
      )}
      <Controller
        control={control}
        name={name}
        defaultValue={defaultValue}
        render={({ field: { onChange, onBlur, value } }) => (
          <PaperTextInput
            value={value?.toString() ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            multiline={multiline}
            numberOfLines={multiline ? numberOfLines : undefined}
            placeholderTextColor="#94a3b8"
            mode="outlined"
            error={!!error}
            style={styles.input}
            theme={{
              colors: {
                primary: error ? '#ef4444' : '#0ea5e9',
                outline: error ? '#ef4444' : '#cbd5e1',
                background: '#ffffff',
              },
            }}
          />
        )}
      />
      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#475569',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
  },
});
