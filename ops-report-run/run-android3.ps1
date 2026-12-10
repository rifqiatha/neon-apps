cd 'C:/Users/rifqi/StudioProjects/neon-apps/ops-report-run'
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME = 'C:\Users\rifqi\AppData\Local\Android\Sdk'
$env:ANDROID_SDK_ROOT = 'C:\Users\rifqi\AppData\Local\Android\Sdk'
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"
npx expo run:android >> run-android3.log 2>&1
echo DONE >> run-android3.log
