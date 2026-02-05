// Register react-native-web globals for web support
import { registerGlobals } from 'react-native-web/dist/global';
registerGlobals();

import { AppRegistry } from 'react-native';
import ExpoRoot from 'expo-router';
import Constants from 'expo-constants';

const appName = Constants.expoConfig?.name || 'MtaalamuX';

AppRegistry.registerComponent(appName, () => ExpoRoot);
