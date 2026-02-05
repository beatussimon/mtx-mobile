const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configure for web and native with explicit source file support
config.resolver.sourceExts = [...(config.resolver.sourceExts || []), 'ts', 'tsx', 'jsx', 'js'];
config.resolver.assetExts = [...(config.resolver.assetExts || []), 'png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ttf', 'otf'];

config.transformer.getTransformOptions = async () => ({
  transform: {
    experimentalImportSupport: false,
    inlineRequires: true,
  },
});

module.exports = config;
