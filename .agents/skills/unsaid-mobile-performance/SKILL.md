---
name: unsaid-mobile-performance
description: "Diagnosis scroll tersendat, frame drop, animasi patah, startup lambat, atau Glisse berat di Unsaid. Gunakan saat audit kinerja Android dan iOS, efek kaca, spinner, skeleton, render React, atau ukuran aset dan bundel."
---

# Performa mobile Unsaid

1. Reproduksi pada rute dan interaksi yang dilaporkan, dengan build produksi bila memungkinkan. Bedakan buka pertama, kunjungan ulang, pindah rute, dan gulir. Catat perangkat, kondisi cache, dan apakah pengukuran berasal dari perangkat nyata atau pengaturan throttle.
2. Pisahkan penyebab. Cek network dan ukuran transfer untuk aset, waktu scripting untuk JavaScript/React, serta paint/composite untuk blur, filter, dan lapisan sticky. Uji satu perubahan setiap kali agar hasil perbandingan dapat dijelaskan.
3. Untuk Glisse, mulai dari deteksi platform di `src/main.tsx`, override Android di `src/styles.css`, dan pemakaian Glass di `src/components/ReaderControls.tsx`. Pertahankan permukaan lebih solid di Android dengan blur, bend, dan dispersion nol. Cek iOS secara terpisah. Jika melakukan uji A/B dengan flag sementara, bersihkan flag setelah diagnosis.
4. Untuk loading, cek `src/components/Loading.tsx`, `HomePage.tsx`, `OrbitLoader.tsx`, dan `src/startupReady.ts`. Pisahkan simulasi pemuatan dari waktu render sebenarnya. Jaga satu spinner per area konten. Header statis tetap tampil. Gunakan skeleton untuk bagian yang menunggu data dan bentuknya mendekati konten final. Pertahankan ukuran spinner Beranda sebagai acuan untuk halaman lain. Pertahankan reuse state halaman yang sudah siap selama sesi selama alur data mengizinkan.
5. Optimalkan berdasarkan temuan. Tinjau render ulang, decoding gambar, chunk rute, serta animasi offscreen. Pertahankan desain dan motion yang diminta jika masalah bisa diselesaikan di lapisan lain. Tinjau perilaku reduced motion.
6. Laporkan penyebab yang terbukti, perubahan, dan bukti sebelum/sesudah yang tersedia. Profil desktop atau emulasi mobile hanya membuktikan hasil pada lingkungan tersebut.
