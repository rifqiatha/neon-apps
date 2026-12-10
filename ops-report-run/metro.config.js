const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Tambahkan alias @ agar Metro bisa resolve @/... langsung (fallback selain babel-plugin-module-resolver)
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  '@': path.resolve(__dirname, 'src'),
  '@/assets': path.resolve(__dirname, 'assets'),
};

// Pastikan Metro memindai folder src
config.watchFolders = [
  ...(config.watchFolders || []),
  path.resolve(__dirname, 'src'),
];

module.exports = config;