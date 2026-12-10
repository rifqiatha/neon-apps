module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'expo-router/babel',
      [
        'module-resolver',
        {
          root: ['./src'],
          extensions: [
            '.js',
            '.jsx',
            '.ts',
            '.tsx',
            '.json',
            '.android.ts',
            '.ios.ts',
            '.native.ts'
          ],
          alias: {
            '@': './src',
            '@/assets': './assets'
          }
        }
      ]
    ]
  };
};
