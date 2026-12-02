# Prinsip ketat (anti-slop)

Tiap aturan: **aturan** — alasan — sumber. Nilai konkret menang atas kata sifat.

1. **Tentukan arah desain tertulis sebelum kode** (satu kalimat: konsep, palet, tipografi, alasan). — Tanpa arah agen jatuh ke default generik. — antislop R-31/R-37.
2. **Tiap keputusan visual punya alasan yang bisa ditulis.** Dekorasi tanpa fungsi (blob, mesh, glow, grid) dibuang. — Menumpuk tren = tanda AI. — antislop R-31, Decorative Elements.
3. **Satu aksen, palet terbatas (≤3 hue di luar netral).** Gradien biru-ungu, neon, orb radial dilarang sebagai default. — Warna berlebih menghapus hierarki. — antislop R-01/R-29.
4. **Radius konsisten; radius luar = radius dalam + padding.** Bukan semua pil. — Sudut tidak sejajar terlihat "kartun". — better-ui, antislop R-11.
5. **Bayangan untuk elevasi, border untuk struktur;** jangan keduanya di semua kartu; tanpa glow dekoratif. — Semua melayang = tak ada hierarki. — better-ui, antislop R-12/R-13.
6. **Ikon di dalam kontrol dipusatkan secara terukur:** `svg{display:block}`, wadah `inline-grid; place-items:center` atau flex, ukuran ikon dan kotak tetap; verifikasi pusat via `getBoundingClientRect` (gates.md). — Baseline SVG inline dan `line-height` menggeser ikon. — better-ui (optical alignment), antislop R-04.
7. **Sejajarkan pada tepi bersama; satu aksi utama per tampilan; kelompokkan dengan spasi, bukan garis.** — Mengurangi derau tanpa elemen tambahan. — better-layout.
8. **Tipografi: skala terbatas, ukuran/tracking/leading disetel per ukuran;** judul besar rapatkan tracking, teks kecil longgarkan; `text-wrap: balance` pada judul, `tabular-nums` pada angka dinamis. — Hierarki dan ritme. — better-typography, apple-design §15.
9. **Hero punya satu fokus visual dan satu CTA;** bukan skeleton abu-abu sebagai "foto produk"; isi nyata atau placeholder jujur. — Hero lemah = tak ada titik tuju. — antislop R-38, Skeleton-as-product-shot.
10. **Setiap elemen bergerak punya ruang geraknya:** jangan `overflow:hidden` pada induk yang transform-nya melampaui kotak; pakai `overflow:clip` + `overflow-clip-margin` atau beri padding ruang gerak; periksa frame awal dan akhir. — Motion hero terpotong di tepi. — emil-design-eng, review-animations.
11. **Putuskan dulu apakah perlu animasi** (frekuensi): aksi keyboard / 100+ kali per hari tanpa animasi; sesekali = animasi standar; langka = boleh menyenangkan. — Gerak yang sering terlihat jadi lambat. — review-animations STANDARDS.
12. **Easing dan durasi eksplisit:** masuk/keluar `ease-out` (`cubic-bezier(0.23,1,0.32,1)`), gerak di layar `ease-in-out`; tidak pernah `ease-in` di UI; UI <300ms (modal/drawer ≤500ms); tekan tombol `scale(0.97)` 100–160ms. — Kurva bawaan CSS terlalu lemah. — review-animations STANDARDS.
13. **Tidak ada `scale(0)`;** mulai dari 0.9–0.97 + opacity; popover berasal dari pemicu (`transform-origin`), modal dari tengah. — Tidak ada benda muncul dari nol. — STANDARDS Physicality.
14. **Animasikan hanya `transform`/`opacity`** (atau properti compositor); jangan `transition: all`; `will-change` seperlunya; hormati `prefers-reduced-motion`. — Frame drop dan aksesibilitas. — animation-performance, apple-design §14.
15. **Gesture: lacak 1:1, bisa diinterupsi, spring dengan serah-terima kecepatan; bounce 0.1–0.3 saja.** — Terasa fisik, bukan animasi terjadwal. — apple-design §2–6.
16. **Hover hanya pada pointer yang mampu hover** (`@media (hover:hover)`); target sentuh ≥44px; fokus terlihat. — Hover menempel di layar sentuh. — better-ui, antislop R-26/R-32.
17. **Tiga lebar adalah bagian desain (375/768/1440);** tidak ada overflow horizontal; jangan memotong, rancang untuk konten panjang dan kosong. — Layout hanya benar di satu lebar. — antislop R-03, better-layout "Plan for growth".
18. **Tidak ada layout shift:** dimensi gambar/font fallback tetap, angka dinamis `tabular-nums`, pesan validasi tidak mendorong tombol. — Pengguna salah tap. — fix-layout-shift.
19. **Copy spesifik, tanpa buzzword dan klaim karangan;** tanpa testimoni/angka fiktif. — Kredibilitas. — antislop R-02/R-16/R-36.
20. **Implementasi harus cocok desain, dengan bukti:** token dari sumber desain, lalu bandingkan screenshot dengan ekspor Figma (gates.md). — "Mirip" bukan bukti. — antislop R-35 (Verify Before You Deliver), C-5.
