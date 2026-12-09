# OPS Report Mobile — Super App terhubung ke https://sisops-bsi.site

Aplikasi mobile Super App untuk OPS Report (Bangun Tjipta) yang terintegrasi langsung dengan website operasional **https://sisops-bsi.site**. Dibuat dengan **React Native + Expo (TypeScript)** dan dirancang se-ringkas dan se-rapi mungkin berdasarkan repositori `ops-report` milik Anda.

## Fitur utama (menu)

| Menu | Deskripsi |
|------|-----------|
| **Ringkasan** | Dashboard: jumlah hadir, terlambat, tidak hadir/izin, dan laporan pekerjaan, plus kartu suhu server. |
| **Absensi** | Daftar kehadiran karyawan dengan waktu masuk/pulang dan status (Hadir / Terlambat / Tidak hadir / Izin). |
| **Laporan Pekerjaan** | Daftar laporan operasional (tanggal, kategori, judul, masalah, solusi). |
| **Suhu Server** | Pemantauan suhu ruang server (Lantai 5 & R.610 Kaca) dengan status Normal/Abnormal dan riwayat sinkronisasi. |
| **Reimbursement** | Pengajuan reimbursement dengan nominal dan status. |
| **Pengajuan Barang** | Permintaan kebutuhan operasional dengan jumlah, keperluan, dan status. |
| **Pengaturan** | Sinkron data, buka di browser, informasi aplikasi, dan keluar. |
| **Detail** | Layar detail tiap absensi / laporan (dari navigasi daftar). |

## Koneksi ke website

Aplikasi mengonsumsi API publik dari **https://sisops-bsi.site**:

- `GET /api/health` — health check (build/versi)
- `GET /api/state` — semua data operasional (absensi, laporan, suhu, reimbursement, pengajuan, preferensi)

Konfigurasi ada di `services/api.ts`:
```ts
const BASE_URL = 'https://sisops-bsi.site';
```

Jika website Anda dipindahkan domain, cukup ubah `BASE_URL` tersebut.

## Teknologi

- [Expo SDK 49](https://docs.expo.dev/) (React Native)
- [Expo Router](https://docs.expo.dev/router/) — navigasi berbasis file + bottom tabs
- [TypeScript](https://www.typescriptlang.org/)
- [Zustand](https://zustand-demo.pmnd.rs/) — manajemen sesi & data
- `@react-native-async-storage/async-storage` — penyimpanan sesi/login
- `lucide-react-native` — ikon

## Persyaratan

- Node.js (disarankan v18+)
- [Expo Go](https://expo.dev/go) di ponsel Android/iOS untuk mencoba langsung, atau Android Studio / Xcode untuk emulator.

## Instalasi & menjalankan

```powershell
# Masuk ke folder project
cd 'C:/Users/rifqi/StudioProjects/neon-apps/ops-report-mobile'

# Instal dependensi (butuh koneksi internet ke registry npm)
npm install

# Jalankan development server Expo
npx expo start
```

Lalu:
- Tekan **`a`** untuk emulator Android, **`i`** untuk iOS, atau **scan QR code** dengan aplikasi **Expo Go** di ponsel.
- Untuk build APK production: `npx expo build:android` (memerlukan Expo CLI / EAS).

## Login

Kata sandi admin: **`admin123`**

Aplikasi menyimpan sesi login secara lokal (`AsyncStorage`) sehingga tidak perlu login ulang setiap membuka aplikasi. Klik **Keluar** di Pengaturan untuk mengakhiri sesi.

## Deep link — membuka aplikasi dari website

Aplikasi mendukung skema deep link **`opsreport://`**, sehingga website bisa membuka layar tertentu di aplikasi.

Contoh tautan dari website `https://sisops-bsi.site`:
```html
<!-- Buka aplikasi (jika terinstal), kalau tidak fallback ke website -->
<a href="opsreport://sisops-bsi.site/laporan">Buka Laporan di App</a>
<a href="opsreport://sisops-bsi.site/absensi">Buka Absensi di App</a>
<a href="opsreport://sisops-bsi.site/">Buka Beranda di App</a>
```

Konfigurasi deep link sudah ada di `app.json` (`scheme: "opsreport"` dan `android.intentFilters`). Untuk iOS production, tambahkan `associatedDomains` / Universal Links sesuai kebutuhan.

## Struktur folder

```
ops-report-mobile/
├── app.json                  # Konfigurasi Expo + skema deep link
├── package.json              # Dependensi & skrip
├── tsconfig.json             # Konfigurasi TypeScript
├── babel.config.js
├── app/
│   ├── _layout.tsx           # Root layout, guard sesi & deep link
│   ├── index.tsx             # (tidak digunakan; redirect via _layout)
│   ├── login.tsx             # Layar login (pw: admin123)
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Bottom tabs (7 menu)
│   │   ├── index.tsx         # Ringkasan / Dashboard
│   │   ├── absensi.tsx       # Absensi
│   │   ├── laporan.tsx       # Laporan Pekerjaan
│   │   ├── suhu.tsx          # Suhu Server
│   │   ├── reimbursement.tsx # Reimbursement
│   │   ├── pengajuan.tsx     # Pengajuan Barang
│   │   └── pengaturan.tsx    # Pengaturan & keluar
│   └── detail/
│       └── [id].tsx          # Detail absensi / laporan
├── components/               # Kartu, daftar, stat, kosong, sinkron (dapat dipakai ulang)
├── constants/                # Warna & status
├── hooks/                    # useAppState
├── services/
│   └── api.ts                # Klien API ke sisops-bsi.site
└── store/
    ├── auth.ts               # Lapisan AsyncStorage (kata sandi admin123)
    ├── session.ts            # Zustand sesi (login/logout/pending deep-link)
    └── state.ts              # Zustand data operasional
```

## Catatan penting

1. **Registry npm:** Sandbox ini tidak dapat menjalankan `npm install` (tidak terhubung registry npm). Jalankan `npm install` di komputer Anda dengan koneksi internet sebelum `npx expo start`.
2. **Aset ikon/splash:** `app.json` tidak menyertakan berkas ikon/PNG biner agar build ringan. Expo akan menggunakan ikon default selama development. Ganti dengan `assets/icon.png`, `assets/adaptive-icon.png`, dan `assets/splash.png` sebelum build production.
3. **Autentikasi website:** Produksi website menggunakan **Cloudflare Access**. Aplikasi ini mengasumsikan endpoint `/api/state` dapat diakses publik (seperti teramati di `https://sisops-bsi.site/api/state`). Jika diaktifkan autentikasi tambahan, sesuaikan `services/api.ts` dengan header/token yang diperlukan.
4. **Data ditampilkan secara dinamis** dari `/api/state`; jika bentuk data bertambah, normalisasi di `services/api.ts` (`normalizeState`) dapat diperluas.

## Lisensi

Internal — untuk keperluan operasional OPS Report Bangun Tjipta.
