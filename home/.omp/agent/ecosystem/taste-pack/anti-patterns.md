# Anti-pattern (yang ditolak)

Format: gejala → penyebab umum → perbaikan.

## Keluhan pengguna (prioritas)
- **Ikon/tombol tidak center** → baseline SVG inline, `line-height`, `inline-block`, padding asimetris `[inference]` → `svg{display:block}`, grid/flex `place-items:center`, ukuran tetap; ukur di DevTools (gates.md #3).
- **Tampilan kartun / AI slop** → radius pil di mana-mana, gradien ungu-biru, emoji sebagai ikon, glow, kartu fitur tiga kolom identik, palet >3 hue → aturan 2–5 di principles.md; mulai dari brief referensi, bukan default.
- **Motion hero terpotong di tepi** → `overflow:hidden` induk, transform melampaui kotak, offset relatif viewport `[inference]` → `overflow:clip` + `overflow-clip-margin`, ruang gerak, rekam frame awal/akhir di 3 lebar (gates.md #4).
- **Hero lemah** → satu percobaan tanpa arah seni, tanpa fokus → `skill://prototype` 3–5 varian pada sumbu bernama (komposisi, tipografi, motion, warna), pilih satu, catat di `refs/heroes/`.
- **Implementasi tidak cocok desain** → tidak ada tautan terukur Figma→kode → token dari Variables, diff screenshot vs ekspor Figma (gates.md #6).

## Slop visual umum (ringkas dari antislop)
- Glassmorphism di navbar+kartu+modal sekaligus; bayangan besar di semua komponen; accent di semua elemen.
- Grid/dot-background dan blob tanpa fungsi; mode gelap default tanpa alasan merek.
- Skeleton abu-abu sebagai produk di hero; testimoni/angka fiktif.
- Dekorasi bertumpuk (mesh + noise + glow) demi "terlihat mahal".

## Motion
- `ease-in` di UI; `transition: all`; animasi pada aksi keyboard berulang; `scale(0)`; durasi >300ms untuk interaksi kecil; keyframe untuk hal yang bisa diinterupsi (pakai transition/spring).
- Parallax/scroll-jacking tanpa `prefers-reduced-motion` fallback.

## Proses
- Menyalin kode/copy/aset dari situs referensi (dilarang; lihat README).
- Menyatakan selesai tanpa melihat render.
- Menambah library untuk hal yang CSS biasa bisa lakukan (libraries.md).
