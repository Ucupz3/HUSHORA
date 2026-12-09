---
name: unsaid-social-flows
description: "Ubah atau cek alur sosial Unsaid seperti feed demo, cerita, reaksi, balasan, follow, komunitas, profil, pesan, lampiran, aktivitas, bookmark, polling, dan draf, termasuk masalah persistensi browser."
---

# Alur sosial dan data demo

1. Telusuri alur dari rute ke fungsi mutasi dan ke state sumbernya. Mulai dari `src/types.ts`, `src/data.ts`, `src/demoStories.ts`, dan `src/App.tsx`. Periksa `HomePage`, `PostCard`, `ThreadReplies`, `SendStoryDialog`, atau `MessagesPage` sesuai fitur.
2. Gunakan sumber data yang sama untuk desktop dan mobile. Simpan cerita demo kanonis di seed bersama dan pertahankan ID yang dipakai oleh link, balasan, bookmark, serta pesan. Cek urutan dan isi feed di tab yang relevan. Gunakan bahasa sehari-hari untuk cerita demo baru.
3. Untuk perubahan bentuk data, baca nilai lama melalui mekanisme `readStore` dan `writeStore` yang sudah ada. Tangani nilai kosong, JSON rusak, dan data versi lama. Buat migrasi yang dapat dijalankan ulang jika data lama perlu diubah. Pertahankan tulisan dan aksi pengguna saat menyegarkan seed demo. Kosongkan penyimpanan hanya pada profil pengujian milik sendiri bila perlu.
4. Untuk lampiran Pesan, periksa `src/chatAttachments.ts`. Blob lokal berada di IndexedDB, sedangkan objek percakapan menyimpan metadata dan ID. Cek pemilihan, pembatasan file, persistensi setelah reload, dan perilaku jika blob tidak tersedia. Identitas demo dan status online adalah simulasi sisi klien.
5. Telusuri dampak lintas layar. Contohnya follow di kartu feed perlu tercermin di profil, cerita yang dibagikan harus dapat dibuka dari Pesan, dan perubahan polling harus tetap konsisten setelah reload. Cek jalur gagal yang berpengaruh, seperti konten yang sudah dihapus atau target yang diblokir, sesuai aturan yang berlaku di aplikasi.
