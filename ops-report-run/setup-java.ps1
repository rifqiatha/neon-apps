# =============================================================================
# setup-java.ps1
# Script untuk mengatur JAVA_HOME di Windows agar build Android (Gradle) berjalan.
# Jalankan dengan PowerShell sebagai Administrator (jika perlu menetapkan ENV sistem).
# =============================================================================

$ErrorActionPreference = "Stop"

Write-Host "=== Setup JAVA_HOME untuk OPS Report Mobile ===" -ForegroundColor Cyan

# Daftar lokasi umum instalasi JDK di Windows
$candidatePaths = @(
    "C:\Program Files\Java\jdk-21",
    "C:\Program Files\Java\jdk-17",
    "C:\Program Files\Java\jdk-11",
    "C:\Program Files\Java\jdk-8",
    "C:\Program Files\Eclipse Adoptium\jdk-21.0.1+12-hotspot",
    "C:\Program Files\Eclipse Adoptium\jdk-17.0.9+8-hotspot",
    "C:\Program Files\Amazon Corretto\jdk21.0.1",
    "C:\Program Files\Amazon Corretto\jdk17.0.9",
    "C:\Program Files\Microsoft\jdk-21",
    "C:\Program Files\Microsoft\jdk-17",
    "C:\Program Files\Microsoft\jdk-11",
    "C:\\Program Files\\Android\\Android Studio\\jbr",
    "C:\\Users\\rifqi\\.gradle\\jdks\\eclipse_adoptium-17-amd64-windows.2",

    "C:\Program Files\Java\jre1.8.0"
)

$javaHome = $null

foreach ($path in $candidatePaths) {
    if (Test-Path -Path $path -PathType Container) {
        # Pastikan ada bin/java.exe
        if (Test-Path -Path "$path\bin\java.exe") {
            $javaHome = $path
            break
        }
    }
}

if (-not $javaHome) {
    Write-Host "[ERROR] Tidak ditemukan instalasi Java JDK di lokasi umum." -ForegroundColor Red
    Write-Host "Silakan install JDK (disarankan JDK 17 atau 21), lalu jalankan skrip ini kembali." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Langkah manual:" -ForegroundColor Yellow
    Write-Host "  1. Install Java JDK dari https://adoptium.net/ atau https://www.oracle.com/java/"
    Write-Host "  2. Set JAVA_HOME di Environment Variables (System Properties > Environment Variables)"
    Write-Host "  3. Tambahkan %JAVA_HOME%\bin ke PATH"
    Write-Host "  4. Restart terminal / VS Code lalu coba build ulang"
    exit 1
}

Write-Host "Ditemukan Java di: $javaHome" -ForegroundColor Green

# Set untuk sesi PowerShell saat ini
$env:JAVA_HOME = $javaHome
$env:PATH = "$javaHome\bin;$env:PATH"

Write-Host "JAVA_HOME di-set untuk sesi ini: $env:JAVA_HOME" -ForegroundColor Green

# Coba set secara persisten (Machine level) jika dijalankan sebagai Admin
try {
    [Environment]::SetEnvironmentVariable("JAVA_HOME", $javaHome, [EnvironmentVariableTarget]::Machine)
    Write-Host "JAVA_HOME juga disimpan secara permanen (Machine level)." -ForegroundColor Green
} catch {
    Write-Host "[Peringatan] Tidak dapat menyimpan JAVA_HOME secara permanen (butuh hak Admin)." -ForegroundColor Yellow
    Write-Host "JAVA_HOME hanya berlaku untuk sesi terminal ini." -ForegroundColor Yellow
}

# Verifikasi java command
Write-Host ""
Write-Host "=== Verifikasi JAVA ===" -ForegroundColor Cyan
java -version 2>&1

# --- Install ulang node_modules jika diperlukan ---
Write-Host ""
Write-Host "=== Memeriksa node_modules ===" -ForegroundColor Cyan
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

Write-Host ""
Write-Host "=== Semua persiapan selesai ===" -ForegroundColor Cyan
Write-Host "Selanjutnya jalankan: ./run-android.ps1" -ForegroundColor Green