---
description: Cegah perintah vendor terlarang (@latest, curl | sh)
condition:
  - '@latest\b'
  - '(?i)\b(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b'
scope: "tool:bash"
interruptMode: never
---

Perintah vendor terlarang terdeteksi (`@latest` atau `curl ... | sh`). Pakai versi/launcher terpin dari `C:/Users/Indrimeilla-PC/.omp/agent/ecosystem/ACTIVE.md`; jangan jalankan installer jarak jauh. Bila belum ada pin, laporkan dan minta persetujuan pengguna.
