/**
 * Web entry point for Expo Router
 *
 * This file initializes the Expo app for web with proper styling support.
 */

import { ExpoRoot } from 'expo-router';
import 'react-native-web';

// Import global styles
import '../app/global.css';

// Register the root component
// @ts-ignore - ExpoRoot requires context which is automatically provided
const ctx = require.context('../app');

export default function App() {
  // @ts-ignore - context prop is required but auto-detected
  return <ExpoRoot context={ctx} />;
}
