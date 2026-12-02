# Library per kebutuhan

Dasar: daftar `skill://pick-ui-library` (Emil Kowalski) + tambahan di bawah. Pasang dengan versi terpin; tulis pilihan di plan sebelum memasang. **CSS biasa cukup** untuk: transisi hover/fokus/tekan, fade/slide/scale masuk-keluar tunggal, `scroll-snap`, sticky, `animation-timeline: scroll()/view()` sederhana, marquee, `@starting-style`, `dialog`/`popover` native. Tambah library hanya bila perlu spring, gesture, layout animation, orkestrasi timeline, atau 3D.

## Dari pick-ui-library
| Kebutuhan | Library |
|---|---|
| Primitif aksesibel tanpa gaya | Base UI |
| Command menu (⌘K) | cmdk |
| Toast | Sonner |
| Drawer / bottom sheet | Base UI Drawer |
| Input OTP | input-otp |
| Panel kontrol/GUI | Leva |
| Animasi umum (spring, layout, enter/exit) | Motion |
| Angka beranimasi | NumberFlow |
| Teks beranimasi | torph |
| Globe 3D | Cobe |
| OG image dinamis | Satori |
| Syntax highlight | shiki |
| Chart real-time / umum | Liveline / recharts |
| Drag and drop | dnd kit |
| Virtualisasi list/tabel | Virtuoso |
| State | zustand |
| className kondisional / varian | clsx / cva |
| Dark mode tanpa flash | next-themes |

## Tambahan (hero, scroll, 3D, registry)
| Kebutuhan | Pilihan | Catatan |
|---|---|---|
| Timeline, scroll-linked, stagger kompleks | GSAP + ScrollTrigger | gratis (termasuk plugin sejak GSAP 3.13; verifikasi lisensi versi terpin) |
| Pecah teks per huruf/kata/baris | GSAP SplitText | gratis; ingat aria-label/`aria-hidden` untuk aksesibilitas |
| Spring/gesture/layout di React | Motion | pilih ini dulu untuk UI; GSAP untuk narasi scroll |
| Scroll halus | Lenis | hanya jika desain butuh; hormati reduced-motion; jangan di dalam container scroll bersarang |
| 3D / shader | Three.js, React Three Fiber (+ drei) | muat lazy, fallback statis, batasi DPR |
| Komponen efek siap pakai | registry shadcn: React Bits (MIT + Commons Clause), Arc UI tier gratis, Magic UI | pasang per proyek lewat shadcn CLI terpin; salin ke repo, tinjau, sesuaikan token; tidak menyalin dari galeri lain |
| Micro-interaction referensi | Bencho (`llms.txt`) | hanya referensi, tidak dipasang |

Aturan: satu library animasi utama per proyek (Motion *atau* GSAP, bukan keduanya kecuali alasan tertulis); pastikan tree-shaking dan ukuran bundle dicatat.
