# Pastikan berada di direktori project
Set-Location 'C:/Users/rifqi/StudioProjects/neon-apps/ops-report-run'


# =============================================================================
# run-android.ps1
# Script untuk build dan menjalankan aplikasi OPS Report Mobile di Android.
# Secara otomatis:
#   1. Set JAVA_HOME (hindari error "JAVA_HOME is not set")
#   2. Set ANDROID_HOME (hindari error "ANDROID_HOME is not set")
#   3. Install ulang node_modules jika belum lengkap (--legacy-peer-deps)
#   4. Jalankan npx expo run:android

# =============================================================================

# --- 1. Set JAVA_HOME otomatis ---
$javaCandidates = @(
    "C:\Program Files\Java\jdk-21",
    "C:\Program Files\Java\jdk-17",
    "C:\Program Files\Java\jdk-11",
    "C:\Program Files\Java\jdk-8",
    "C:\Users\rifqi\.gradle\jdks\eclipse_adoptium-17-amd64-windows.2",

    "C:\Program Files\Eclipse Adoptium\jdk-21.0.1+12-hotspot",
    "C:\Program Files\Eclipse Adoptium\jdk-17.0.9+8-hotspot",
    "C:\Program Files\Amazon Corretto\jdk21.0.1",
    "C:\Program Files\Amazon Corretto\jdk17.0.9",
    "C:\Program Files\Microsoft\jdk-21",
    "C:\Program Files\Microsoft\jdk-17",
    "C:\Program Files\Microsoft\jdk-11"
    "C:\Program Files\Android\Android Studio\jbr",

)
$javaFound = $false
foreach ($c in $javaCandidates) {
    if (Test-Path -Path "$c\bin\java.exe") {
        $env:JAVA_HOME = $c
        $env:PATH = "$c\bin;$env:PATH"
        Write-Host "JAVA_HOME di-set ke: $c" -ForegroundColor Green
        $javaFound = $true
        break
    }
}
if (-not $javaFound) {
    Write-Host "[PERINGATAN] JAVA_HOME tidak ditemukan secara otomatis. Jalankan .\setup-java.ps1 terlebih dahulu." -ForegroundColor Yellow
}

# --- 2. Set ANDROID_HOME otomatis ---
$androidCandidates = @(
    "C:\Users\rifqi\AppData\Local\Android\Sdk",
    "C:\Android\Sdk",
    "C:\Program Files\Android\Android Studio\sdk",
    "C:\Program Files\Android\Sdk"
)
$androidFound = $false
foreach ($a in $androidCandidates) {
    if (Test-Path -Path "$a\platform-tools\adb.exe") {
        $env:ANDROID_HOME = $a
        $env:ANDROID_SDK_ROOT = $a
        $env:PATH = "$a\platform-tools;$a\emulator;$env:PATH"
        Write-Host "ANDROID_HOME di-set ke: $a" -ForegroundColor Green
        $androidFound = $true
        break
    }
}
if (-not $androidFound) {
    Write-Host "[PERINGATAN] ANDROID_HOME tidak ditemukan secara otomatis. Pastikan Android SDK terinstall." -ForegroundColor Yellow
}


# --- 3. Pastikan node_modules lengkap ---
$nodeModulesPath = Join-Path -Path (Get-Location) -ChildPath "node_modules"
$expoPkg = Join-Path -Path $nodeModulesPath -ChildPath "expo\package.json"
$reactNativePkg = Join-Path -Path $nodeModulesPath -ChildPath "react-native\package.json"

if (-not (Test-Path -Path $expoPkg) -or -not (Test-Path -Path $reactNativePkg)) {
    Write-Host "node_modules belum lengkap. Menjalankan npm install --legacy-peer-deps..." -ForegroundColor Cyan
    npm install --legacy-peer-deps --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] npm install gagal. Periksa log di atas." -ForegroundColor Red
        exit 1
    }
    Write-Host "npm install selesai." -ForegroundColor Green
} else {
    Write-Host "node_modules sudah lengkap." -ForegroundColor Green
}

# --- Anti-regression: pastikan imurmurhash tersedia (digunakan write-file-atomic) ---
$imurmurhashPath = Join-Path -Path $nodeModulesPath -ChildPath "imurmurhash"
if (-not (Test-Path -Path $imurmurhashPath)) {
    Write-Host "Menginstall imurmurhash (dependency write-file-atomic)..." -ForegroundColor Cyan
    npm install imurmurhash@0.1.4 --legacy-peer-deps --no-save --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[PERINGATAN] Gagal menginstall imurmurhash, mencoba tanpa..." -ForegroundColor Yellow
    } else {
        Write-Host "imurmurhash terinstall." -ForegroundColor Green
    }
}

# --- 4. Jalankan expo run:android ---
cd 'C:/Users/rifqi/StudioProjects/neon-apps/ops-report-run'; npx expo run:android >> run-android.log 2>&1; echo DONE >> run-android.log
