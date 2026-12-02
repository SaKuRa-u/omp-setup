---
description: Cek integritas akademik naskah (sitasi, klaim, saran humanizer-id), read-only
argument-hint: "<path naskah atau bab>"
---

Periksa naskah di: $ARGUMENTS. Read-only: jangan mengedit naskah; hasilkan laporan di chat.

1. Baca `skill://academic-paper-reviewer` dan `skill://humanizer-id` (bila ada) untuk kriteria.
2. Sitasi: setiap sitasi di teks punya entri daftar pustaka dan sebaliknya; periksa format, tahun, dan DOI. Verifikasi keberadaan sumber lewat `pop_search`/Crossref atau `web_search`; sumber yang tidak ditemukan ditulis `tidak terverifikasi`, jangan dikarang atau dikoreksi diam-diam.
3. Klaim: tandai klaim faktual/statistik tanpa sitasi, kutipan yang tidak cocok dengan sumber, generalisasi berlebih, dan klaim kausal tanpa desain yang mendukung.
4. Integritas: kemiripan frasa dengan sumber (parafrase terlalu dekat), bagian yang perlu pernyataan pemakaian AI sesuai kebijakan institusi.
5. Gaya: sarankan (jangan terapkan) revisi pola AI/humanizer-id per paragraf dengan contoh singkat.
6. Keluaran: daftar temuan berurutan menurut keparahan dengan lokasi (bab/paragraf), bukti, dan saran; label verified / untested / failed.
