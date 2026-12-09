cd 'C:/Users/rifqi/StudioProjects/neon-apps/ops-report-mobile'
npm uninstall lucide-react-native >> install.log 2>&1 || true
npm install expo@latest >> install.log 2>&1
npx expo install --fix >> install.log 2>&1
npm install >> install.log 2>&1
echo DONE >> install.log
