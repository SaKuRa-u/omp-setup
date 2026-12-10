# omp-setup

Snapshot dan kit restore environment **OMP (oh-my-pi) global** milik SaKuRa-u di Windows: aturan, skill, MCP, CLI, LSP, routing, dan taste pack desain. Satu clone + satu perintah memulihkan environment di perangkat baru; agen lain (OMP, Claude Code, Codex) mengikuti [AGENTS.md](AGENTS.md).

## Restore cepat

```powershell
git -c core.longpaths=true clone https://github.com/SaKuRa-u/omp-setup.git
cd omp-setup
node scripts/restore.mjs           # dry run: lihat rencana, tidak menulis apa pun
node scripts/restore.mjs --apply   # pulihkan payload + pasang komponen terpin
```

Prasyarat: Git dan Node 24.x. Prasyarat lain (Bun, gh, Python, uv, Go) dicek oleh skrip dan dipasang dari sumber resmi.

`--apply` menyalin `home/` ke home pengguna dengan path asal (`C:/Users/Indrimeilla-PC`) diganti ke home tujuan, mencadangkan setiap file yang tertimpa ke `~/.omp/agent/ecosystem/backups/restore-<waktu>/`, memasang komponen yang belum ada (versi terpin, sha256 dicek), menambah folder tool ke PATH User sekali, lalu menjalankan pemeriksaan pasca-restore. Aman dijalankan ulang.

Setelah itu, langkah pribadi yang tidak bisa diotomasi:

1. Buka terminal baru, mulai sesi OMP.
2. Isi secret DPAPI (Context7, Scopus, Supermemory, aicenter) lewat `ecosystem/runtime/credentials.ps1`. Blob DPAPI dari mesin lama tidak bisa dibuka di mesin baru.
3. Login MCP sekali per perangkat: `/mcp reauth huggingface`, `/mcp reauth openalex`, `/mcp reauth uberdesigner`.
4. Unduhan vendor manual (Publish or Perish CLI) sesuai catatan di akhir output restore.

## Isi

| Path | Isi |
|---|---|
| `home/` | Payload teks: `~/.omp/agent` (AGENTS.md, RULES.md, config, mcp.json, skill, agen, command, rules, ekstensi, ecosystem), `~/.agents/skills`, plugin, konfigurasi RTK |
| `bootstrap/components.json` | 50 komponen eksternal: versi pin, resep instal, sha256, perintah verifikasi |
| `scripts/restore.mjs` | Restore (dry run default) |
| `scripts/snapshot.mjs` | Sinkron host → repo, gagal bila menemukan pola credential |
| `scripts/verify-snapshot.mjs` | Cek integritas luring payload vs manifest |
| `snapshot-manifest.json` | Ukuran + SHA-256 tiap file, pengecualian, redaksi, versi, riwayat |
| `docs/WORKFLOW.md` | Cara kerja pipeline proyek (spec → desain → plan/kontrak → build → e2e) |
| `docs/HISTORY.md` | Riwayat snapshot dan keputusan sebelumnya |

Sumber kebenaran di dalam payload: [ACTIVE.md](home/.omp/agent/ecosystem/ACTIVE.md) (versi aktif), [SKILL-ROUTING.md](home/.omp/agent/ecosystem/SKILL-ROUTING.md) (tim skill + pipeline), [AGENTS.md global](home/.omp/agent/AGENTS.md) (aturan), [taste pack](home/.omp/agent/ecosystem/taste-pack/) (selera UI anti-AI-slop).

## Status — 3 Desember 2026

- OMP 19.4.1, model Claude (Opus 5.5 utama, Sonnet 5.5 worker, Haiku 5.5 ringan).
- 250 skill, termasuk 30 skill ML, data science dan AI (10 Desember 2026: scikit-learn, XGBoost/LightGBM, pandas/polars, statistik, time series, PyTorch, RAG, evaluasi LLM, MLFlow); MCP: Publish or Perish, Context7, Semgrep, Chrome DevTools, shadcn, Terraform, Better Auth, Hugging Face, OpenAlex, uberdesigner; Grafana dan REA terdaftar tetapi nonaktif (REA diaktifkan per proyek).
- CLI: Trivy, osv-scanner, gitleaks, zizmor, SkillSpector, Terraform, terraform-ls; LSP TypeScript, Tailwind, Astro, YAML, Docker, gopls.
- Gate OMP: `RULES.md`, persetujuan untuk perintah berisiko, folder kredensial dilindungi, redaksi secret, rules anti-slop, reviewer akhir.
- Pipeline proyek dan taste pack: lihat [docs/WORKFLOW.md](docs/WORKFLOW.md).

## Memperbarui repo dari host

```powershell
node scripts/snapshot.mjs --dry-run
node scripts/snapshot.mjs
node scripts/verify-snapshot.mjs
```

Detail (scan secret, menambah komponen baru): [AGENTS.md](AGENTS.md#sync-the-host-into-this-repo).

## Batas

- Tidak disertakan: credential, token OAuth, blob DPAPI, sesi/riwayat, database, log, cache, binary, venv, `node_modules`. Restore memasang ulang binary dari sumber resmi.
- Restore penuh dari mesin bersih belum diuji end-to-end; dry run dan restore payload ke folder sementara sudah diuji di host asal.
- Lisensi pihak ketiga mengikuti upstream masing-masing (notices disertakan). ARS: CC BY-NC 4.0, nonkomersial. Template uberdesigner akun gratis: pemakaian pribadi.
- Konfigurasi memakai `tools.approvalMode: yolo` dengan gate berbasis pola; ini bukan sandbox OS.
