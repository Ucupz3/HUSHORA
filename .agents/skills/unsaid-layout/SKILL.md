---
name: unsaid-layout
description: "Sesuaikan layout responsif Unsaid, termasuk topbar, header halaman, tab sticky, sidebar, gap, scrollbar, grid desktop, dan navigasi mobile."
---

# Layout responsif Unsaid

1. Tentukan rute dan breakpoint yang terdampak. Mulai dari `src/App.tsx` untuk shell, rute, dan header umum. Beranda ada di `src/components/HomePage.tsx`, Pesan di `src/components/MessagesPage.tsx`, dan landing di `src/components/WelcomePage.tsx`.
2. Cek urutan import CSS di `src/main.tsx` sebelum mengubah selector. Gunakan `src/styles.css`, `src/reader.css`, `src/messages.css`, atau `src/landing.css` sesuai area. Selaraskan gap dan ukuran header dengan layar sejenis. Batasi perubahan ke breakpoint yang diminta.
3. Di desktop Beranda, pertahankan scroll konten utama dan sidebar kanan secara terpisah. Letakkan elemen sticky di dalam kontainer yang bergulir. Reuse `AppTabs` untuk tab halaman. Jagalah header dan tab dalam gaya permukaan solid. Pesan dan Pengaturan punya pengecualian layout yang perlu dicek sebelum mengubah shell.
4. Di mobile, cek safe area, dock, sticky header, dan posisi konten saat keyboard dibuka. Cek gulir ketika konten lebih pendek maupun lebih panjang dari viewport. Pastikan fokus dan urutan keyboard masih mengikuti alur halaman.
5. Periksa layar yang disentuh pada lebar representatif seperti 390 px dan 1366 px, plus ukuran antara bila ada risiko overflow. Periksa scroll, sticky, teks panjang, dan gap. Laporkan bila cek mobile memakai emulasi.
