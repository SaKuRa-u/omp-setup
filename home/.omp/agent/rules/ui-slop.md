---
description: Pengingat anti-slop UI saat menulis file frontend
condition:
  - '(?i)\b(?:from|via|to)-(?:purple|violet|indigo|fuchsia)-\d{2,3}\b'
  - '(?i)(?:linear|radial)-gradient\([^)]*(?:purple|violet|indigo|#(?:6366f1|8b5cf6|7c3aed|a855f7))'
  - '✨'
  - '(?i)lorem ipsum'
  - '(?i)transition\s*:\s*all\b'
  - 'className\s*=\s*["{`][^"`}]*(?:#[0-9a-fA-F]{3,8}\b|\[#[0-9a-fA-F]{3,8}\])'
scope: "tool:edit(*.tsx), tool:edit(*.jsx), tool:edit(*.css), tool:edit(*.astro), tool:edit(*.html), tool:write(*.tsx), tool:write(*.jsx), tool:write(*.css), tool:write(*.astro), tool:write(*.html)"
interruptMode: never
---

Pola UI-slop terdeteksi (gradien ungu/violet/indigo, emoji ✨, "Lorem ipsum", `transition: all`, atau hex mentah di className). Periksa ulang tulisanmu terhadap `C:/Users/Indrimeilla-PC/.omp/agent/ecosystem/taste-pack/` dan terutama `gates.md` (render 375/768/1440, pusat ikon, clipping, konsol bersih). Pakai token proyek (warna, spasi, radius), salinan nyata, dan transisi properti spesifik. Perbaiki hanya bila pelanggaran nyata; tandai hasil verified/untested/failed.
