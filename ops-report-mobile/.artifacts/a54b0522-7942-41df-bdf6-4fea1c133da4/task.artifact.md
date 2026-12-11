# Daftar Tugas Implementasi OPS Report Mobile

- `[ ]` Perbaiki interaktivitas kartu suhu server (`R. Server Lantai 5` & `R. 610 Kaca`) agar responsif tanpa *lagging* dan tambahkan filter Bulan, Tahun, Ruangan
- `[ ]` Perbarui `components/PrintPreviewModal.tsx` agar mendukung filter Bulan, Tahun, dan Kategori/Status secara komprehensif
- `[ ]` Pindahkan tombol cetak laporan bulanan ke header utama screen (*Suhu*, *Laporan*, *Reimbursement*, *Pengajuan Barang*) dengan filter lengkap
- `[ ]` Optimalkan sinkronisasi data `store/state.ts` agar selalu menarik data terbaru secara *live* dari server `sisops-bsi.site`
- `[ ]` Periksa keseluruhan layout UI agar tidak ada teks atau elemen yang keluar garis/kolom
- `[ ]` Verifikasi `npx tsc --noEmit` (0 error), sinkronkan ke `C:\a`, dan push ke GitHub (`git push origin main`)
