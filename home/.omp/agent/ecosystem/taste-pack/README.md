# Taste pack (selera desain global)

Sumber aturan selera untuk UI. Dirujuk dari routing `frontend-design` / `impeccable` / `prototype` / `pick-ui-library`. Bahasa Indonesia; kode dan nilai CSS tetap apa adanya.

## Aturan pakai
1. Baca `principles.md` dan `anti-patterns.md` sebelum membangun UI; baca `libraries.md` sebelum menulis toast/menu/drawer/chart/DnD/list panjang/efek hero; jalankan `gates.md` sebelum menyatakan UI selesai.
2. Urutan prioritas saat konflik: brief pengguna → konvensi/token proyek → pack ini → default vendor skill.
3. Brief referensi wajib di fase desain: isi minimal satu `refs/<jenis>/<nama>/note.md` (format di tiap README) sebelum membangun hero/komponen/motion baru.
4. Koreksi pengguna dicatat di `corrections.md` lewat `skill://learn-taste`; aturan yang terbukti dua kali dipromosikan ke `principles.md` oleh pemilik pack (bukan otomatis).
5. Tidak ada klaim "sudah rapi" tanpa render yang dilihat (screenshot/DevTools).

## Lisensi: batas keras
**Jangan pernah menyalin** kode, copy/teks, logo, font, ilustrasi, atau aset berbayar/berlisensi terbatas dari situs referensi. Yang boleh: mengukur dan meminjam *prinsip* (ritme spasi, durasi, easing, hierarki) dan mencatatnya sebagai nilai terukur. Kode nyata hanya dari registry/paket yang lisensinya mengizinkan (lihat `sources.md`) dan dipasang lewat CLI terpin.

## Isi
`principles.md` · `anti-patterns.md` · `libraries.md` · `gates.md` · `sources.md` · `corrections.md` · `refs/{heroes,components,motion}/`
