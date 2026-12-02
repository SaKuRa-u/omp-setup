# Gate render (wajib sebelum "selesai")

Bukti = hasil yang dilihat dan diukur. Label: verified / untested / failed.

1. **Screenshot 3 lebar: 375, 768, 1440** lewat Chrome DevTools MCP (`resize_page` lalu `take_screenshot`; fallback: `capture_web_screenshot` REA). Lihat sendiri hasilnya; cek: overflow horizontal, teks terpotong, tumpukan yang rusak.
2. **Konsol dan jaringan bersih:** `list_console_messages` tanpa error; tidak ada 404 aset.
3. **Pusat ikon:** untuk tiap tombol ikon jalankan di halaman:
   ```js
   [...document.querySelectorAll('button svg, a svg, [role=button] svg')].map(s=>{
     const b=s.closest('button,a,[role=button]').getBoundingClientRect(), i=s.getBoundingClientRect();
     return {dx:(i.x+i.width/2)-(b.x+b.width/2), dy:(i.y+i.height/2)-(b.y+b.height/2), el:s.closest('button,a,[role=button]').outerHTML.slice(0,80)}
   }).filter(r=>Math.abs(r.dx)>0.5||Math.abs(r.dy)>0.5)
   ```
   Hasil harus kosong (toleransi 0.5px; ikon+label dikecualikan secara manual). Perbaiki dengan `svg{display:block}` + grid/flex centering.
4. **Clipping hero (motion):** rekam/screenshot frame awal dan akhir animasi di 3 lebar; tidak ada elemen bergerak terpotong tepi; periksa induk dengan `overflow:hidden` (`getComputedStyle`), gunakan `overflow:clip` + `overflow-clip-margin` bila perlu. Uji juga `prefers-reduced-motion: reduce` (emulate di DevTools).
5. **Layout shift:** untuk halaman dengan data/gambar/font, jalankan `skill://fix-layout-shift` (skrip `run` dan `compare` saja; **jangan pakai `login`**).
6. **Cocok desain:** ekspor frame Figma sebagai PNG per lebar; Playwright `expect(page).toHaveScreenshot('hero-1440.png', { maxDiffPixels: N, threshold: 0.2 })`; baseline per OS; catat N dan ambang di plan. Token (warna, spasi, radius, tipografi) dari Figma Variables, bukan tebakan nilai. `[belum diverifikasi]` untuk pipeline Style Dictionary/Terrazzo.
7. **Fokus dan keyboard:** tab melalui halaman; fokus terlihat; target sentuh ≥44px pada 375.
8. **Catat** hasil tiap gate (satu baris) di laporan; gate yang dilewati ditulis `untested` beserta alasan.
