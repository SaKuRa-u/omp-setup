---
description: Audit render UI pada 375/768/1440 (alignment, clipping) lalu panggil design-critic
argument-hint: "<url atau path proyek>"
---

Audit UI untuk: $ARGUMENTS (bila kosong, pakai dev server/halaman yang sedang dikerjakan; tanyakan bila tidak ada).

Read-only: jangan mengubah file proyek.

1. Baca `C:/Users/Indrimeilla-PC/.omp/agent/ecosystem/taste-pack/gates.md`.
2. Dengan Chrome DevTools MCP: `resize_page` ke 375, 768, 1440; `take_screenshot` tiap lebar dan lihat hasilnya sendiri.
3. Per lebar cek overflow horizontal, teks terpotong, tumpukan rusak. Jalankan skrip pusat ikon dari gate 3 dan periksa clipping `overflow:hidden` pada induk elemen bergerak (gate 4); uji juga `prefers-reduced-motion: reduce`.
4. `list_console_messages` dan jaringan: catat error dan 404 aset.
5. Spawn subagen `design-critic` lewat `task` dengan URL, path screenshot, dan hasil ukur di atas sebagai konteks; minta temuan berurutan menurut dampak pengguna.
6. Laporkan tabel gate (1-8) berlabel verified / untested / failed, lalu temuan teratas. Jangan memperbaiki apa pun kecuali diminta setelah laporan.
