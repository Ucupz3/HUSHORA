---
name: unsaid-interactions
description: "Ubah interaksi komponen Unsaid seperti bottom sheet, selector, kontrol Glisse, avatar dan badge, tema, motion follow/like, animasi logo, hover, fokus, dan reduced motion."
---

# Interaksi komponen Unsaid

1. Cari implementasi yang sejenis sebelum membuat komponen. Mulai dari `src/components/ReaderControls.tsx`, `AppSelect.tsx`, `SwipeDismissGrip.tsx`, `SendStoryDialog.tsx`, dan `ui.tsx`. Cek `src/appearance.ts` dan token CSS untuk warna.
2. Untuk sheet, cocokkan mode singkat dan fullscreen dengan kebutuhan alur. Cek interaksi menu, keyboard, fokus, tutup, dan kembali dari sheet. Pertahankan area gulir isi dan safe area. Pada aksi pemilihan, cek keadaan awal, terpilih, dibatalkan, dan selesai sesuai alur masing-masing.
3. Pakai `Avatar` bersama untuk placeholder. Periksa posisi badge follow atau online terhadap tepi avatar pada ukuran yang dipakai. Saat animasi mengubah status, pastikan keadaan akhir sesuai model dan ukuran area klik tidak bergeser.
4. Pisahkan dekorasi dari interaksi. Pertahankan kontras label, berikan fokus yang terlihat, dan label aksesibel pada tombol ikon. Untuk logo orbit, cek `src/brand.ts`, `src/brand.css`, dan `OrbitGradient.tsx` agar bentuk, aksen tema, dan gerak tetap konsisten. Ikuti reduced motion.
5. Cek tema dan perangkat yang relevan. Untuk blur atau distorsi Glisse, ikuti [SOP performa mobile](../unsaid-mobile-performance/SKILL.md). Untuk logo saat aplikasi dibuka dari Home Screen, ikuti [SOP PWA](../unsaid-pwa/SKILL.md).
