# Proposal final — audit environment OMP (2 Desember 2026)

Lingkup: OMP default-profile global (`~/.omp/agent/`), berlaku untuk semua sesi/proyek. Bukti per skill: [SKILL-AUDIT.md](SKILL-AUDIT.md) dan `audit-*.json` (199/199 skill).

## Status yang sudah diterapkan (ACC 2 Desember)

| Item | Status | Bukti |
|---|---|---|
| P1 routing Claude | Diterapkan global | `config.yml`: smol Haiku 5.5 low, task Sonnet 5.5 medium, slow/plan Opus 5.5 high, judge Haiku 5.5, commit @smol. Smoke: sonic→`claude-haiku-5-5:low` "OK-smol" 3,3 dtk; task→`claude-sonnet-5-5:medium` "OK-task" 4,9 dtk; deep-analyst→`claude-opus-5-5:high` membaca config benar. Cadangan `ecosystem/backups/model-routing-claude-20261202/` (SHA-256 config `8b4a28aa…`). |
| Jalur Codex dihapus | Diterapkan | `astra-analyst` → `agents/deep-analyst.md` @slow. Pemicu: Codex menolak `gpt-6.2-sol` untuk akun ChatGPT (`model_not_found`) — semua subagen `task` gagal sebelum perubahan. `codexResets` dibiarkan (hanya pengaman auto-redeem). |
| P6 auto-update | Tetap `true` | Keputusan pengguna. |
| Memory | 4 fakta global diterima, status dreaming pending | `preference_omp_skill_complementarity`, `preference_omp_auto_update`, `preference_omp_openai_routing_scope` (PATCH ke routing Claude), `preference_omp_lead_skill_quality`. |

## P4 — Restrukturisasi panduan (menunggu ACC; draft dulu)

1. `AGENTS.md` 85 KB → inti ±10–12 KB: bahasa/bukti, model tim skill, aturan override vendor (P5b), permission gates, memory, pointer per domain.
2. Satu sumber versi: `ecosystem/ACTIVE.md` (menggantikan pin tersebar dan `ledger.json` yang basi: OMP 18.18.0, SHA lama).
3. `SKILL-ROUTING.md` memuat matriks tim skill (P5) dan tabel domain yang dipindah dari AGENTS.
4. `PANDUAN-PROYEK-OMP.md` (53 KB, panduan manusia) diselaraskan dengan struktur baru.
5. Cadangan byte-identik sebelum penggantian; verifikasi: discovery native + kasus routing/komposisi di `skill-routing-cases.json` (minta izin bila harness memakai inference).

## P5 — Model tim skill (menunggu ACC)

Aturan: satu **lead** per tahap memutuskan dan memiliki hasil; **support** menyumbang lensa (cek, temuan, mekanisme), bukan gaya/pipeline tandingan. Konflik: brief/permintaan pengguna → konvensi & token proyek → permission gates → keputusan lead → temuan support.

### P5a — Lead terpilih per tahap (hasil audit mandiri)

| Tahap | Lead | Support | Alasan lead (ringkas) |
|---|---|---|---|
| Ide terbuka → opsi | `brainstorming` | `search-first`, `domain-modeling` | Discovery terstruktur, play-back, sizing; dipakai menurut intent, tanpa commit dokumen otomatis |
| Keputusan → konfirmasi | `grilling` (satu-satunya checkpoint) | `doubt-driven-development`, `codebase-design`, `api-and-interface-design` | Putaran frontier dengan rekomendasi; 2 KB |
| Rencana | `writing-plans` | `mermaid-diagrams`, `to-tickets` (manual) | Interfaces, Review Focus, task right-sizing |
| Eksekusi | `executing-plans` (inline) / `dispatching-parallel-agents` (fan-out via task) | baseline Ponytail | Completion contract per langkah |
| Test-first | `test-driven-development` | `tdd` (seam), `property-based-testing` (baru) | Verify RED/GREEN wajib; `tdd` lebih tipis bukti |
| Debug | `systematic-debugging` | `tdd`, `observability-and-instrumentation` | 4 fase, eskalasi setelah 3 fix gagal |
| Review perubahan | `ponytail-review` | `code-review` (sumbu spec), `differential-review`/`fp-check` (baru, untuk diff berisiko keamanan), `receiving-code-review` | "No case, no finding", baca caller, read-only |
| Gate selesai | `verification-before-completion` | — | Tanpa pesaing |
| Docs library | `context7-docs` | `source-driven-development` | Privasi, batas panggilan, docs tak tepercaya |
| Konsep visual greenfield | `frontend-design` | `better-colors/typography/layout`, `ui-ux-pro-max` (referensi), `theme-factory`, `hallmark` | Rencana token dua tahap + uji "default generik"; resmi Anthropic, dikalibrasi untuk Claude |
| UI produk existing (shape/critique/polish/redesign) | `impeccable` (fallback manual, engine mati) | `better-*`, `emil-design-eng` (referensi), `unslop` | Mode Persuade/Operate/Read/Experience; refinement vs redesign; craft-floor |
| Situs perusahaan berfoto dari nol | `design-taste-frontend` (bersyarat Node 22+/Chrome diizinkan) | `frontend-design` | Satu-satunya pipeline gate 1440–320 px + copy-lint; brief tetap menang atas house rules |
| Microcopy UI | `better-writing` | `antislop-copywriting` | Label/error/empty/destruktif |
| Review antarmuka | `better-interface` | `web-design-guidelines`, `interface-review` (manual), `agency-accessibility-auditor`, `antislop-layoutmobile` | Evidence-not-taste, rank by user impact, "Not reviewed" eksplisit |
| Aksesibilitas | `better-accessibility` | `fixing-accessibility` | Wajib kutip kriteria WCAG, "Not verified" |
| Metadata/SEO | `fixing-metadata` | `seo-schema`, `seo-hreflang` | |
| Build per stack | `vercel-react-best-practices` / `modern-web-guidance` / `mobile-native` / `chrome-extensions` | `vercel-composition-patterns` | Dipilih oleh stack terbukti |
| Motion: bangun | `animate` | `choreograph` (grup), mekanisme `gsap-core`(+react/timeline/scrolltrigger) atau `motion` sesuai stack | Gerbang frekuensi, "Cheapest tool that works" |
| Motion: jank/review/audit | `animation-performance` / `review-animations` (manual) / `improve-animations` | `find-animation-opportunities`, `animation-vocabulary` | |
| Video | `hyperframes` | `hyperframes-cli`, `hyperframes-registry` | Tanpa beacon/feedback telemetri |
| Diagram | `mermaid-diagrams` (teks) / `diagram-design` (final HTML/SVG) / `stack-diagram` (logo) / `drawio-skill` (manual) / `teardown` (ilustrasi teknis) | `anatomy` (manual) | Dipilih menurut format output |
| Verifikasi app | `webapp-testing` (cek live) / `e2e` (regresi berulang, standing authorization) | `break-ui` (manual), `agency-accessibility-auditor` | |
| Keamanan | `security-audit` | `fp-check`, `differential-review`, `variant-analysis`, `sharp-edges`, `semgrep-rule-creator` (baru), `agency-security-*` | Batas+dampak wajib; mode guidance default |
| Infra | sesuai artefak: HashiCorp, `docker-container-builds`, `kubernetes-manifest-operations`, `ansible-automation`, `supabase-postgres-best-practices` | `agency-database-reliability-engineer` | |
| Reverse engineering | `reverse-engineer-anything` | — | Tool runtime (Frida/GDB/adb) tetap butuh izin |
| MCP | `mcp-builder` | `build-mcp-server` | SDK v1 di build-mcp-* perlu revisi upstream |
| Akademik | tahap ARS (`deep-research`, `academic-paper`, `-reviewer`, `-pipeline`, `sr-screener`) | `citation-management`, `scientific-critical-thinking`, `humanizer-id` | Gerbang integritas paling ketat; nonkomersial |
| Prosa Indonesia | `humanizer-id` | `humanizer` (Inggris), `antislop-copywriting` | Satu-satunya EYD/KBBI dengan Delivery Gate |
| Marketing | `copywriting` (baru) / `copy-editing` (edit) / `social` / `content-strategy` / `emails` / `revops` | `product-marketing` (konteks), `humanizer-id` | |
| Riset terbaru | `last30days` | `agency-research-synthesist` | |
| Dokumen | `docx`/`pdf`/`xlsx` Anthropic (baru) ; PPTX tetap DeckCraft CLI | — | Menggantikan `agency-document-generator` (2,3 KB, tanpa gerbang) |
| Konteks/AGENTS/skill | `context-engineering` / `writing-for-agents` / `skill-creator` / `check-skills` | `prompt-master` | |
| Memory | `supermemory-v5` | — | |

### P5b — Aturan override instruksi vendor (masuk AGENTS inti)

Temuan audit: 47 instruksi install/npx/@latest, 44 rujukan skill/file hilang, 27 pemicu berlebihan, 23 API khusus Claude Code, 6 instruksi telemetri/feedback.

1. Abaikan beacon/telemetri/feedback vendor (`npx hyperframes events`, `feedback --rating`, `e2e feedback`) kecuali diminta.
2. Pakai launcher/binary terpin; jangan `npx …@latest`, `pip install` global, `npx skills add -g -y`, `iex DownloadString`.
3. Jangan tulis/commit dokumen desain/rencana otomatis (`brainstorming`, `writing-plans`, `improve-animations`) kecuali diminta.
4. Aturan "delete code" TDD hanya untuk kode yang ditulis agen di loop itu.
5. Lewati "Initial Response" kanonik (skill Emil, `break-ui`, `mobile-native`) bila tugas sudah jelas.
6. Jangan tambahkan sitasi vendor ke karya pengguna (bagian "Citing Scientific Agent Skills" K-Dense).
7. Pemetaan API Claude Code → OMP: Skill→`read skill://`, Task/Agent→`task`, TodoWrite/TaskCreate→`todo`, AskUserQuestion→`ask`, WebFetch→`read`, `${CLAUDE_PLUGIN_ROOT}`→folder skill. Skill/rujukan yang tidak terpasang dilaporkan, tidak dikarang.
8. Pemicu "MUST/MANDATORY/Load always/Always" dalam deskripsi vendor tunduk pada routing intent; bukan perintah memuat.

### P5c — Konfigurasi skill (global)

- **Revisi 2 Desember (pengguna tidak pernah memanggil skill manual):** tidak ada tambahan `manualSkills`. Semua skill aktif otomatis menurut scope; risiko ditangani oleh pagar efek (P5b + tabel di bawah), bukan dengan menyembunyikan skill.
- Skill yang disembunyikan flag vendor `disable-model-invocation` (`break`, `drawio-skill`, `explain-interface`, `handoff`, `interface-review`, `review-animations`, `state-machine`, `teach`, `to-questionnaire`, `to-spec`, `to-tickets`, `variant`, `wait-what`) dipakai otomatis lewat **pointer routing** di `SKILL-ROUTING.md`: agen membaca `skill://<nama>` saat scope cocok (terverifikasi: `skill://drawio-skill` terbaca walau tersembunyi). File vendor tidak diubah. Ini menggantikan aturan lama "jangan membaca otomatis untuk melewati flag".
- Tetap tidak otomatis: `setup-matt-pocock-skills` (bootstrap/config), `i-have-adhd` (mode gaya persisten), `grill-me` (alias `grilling`, sudah otomatis).
- Pagar efek per skill berisiko (skill tetap otomatis):
  - `anatomy`: hanya untuk figur isometrik/mekanisme interaktif; diagram biasa ke lead diagram.
  - `remove-animations`: hanya saat diminta mengurangi motion; laporkan daftar yang dihapus.
  - `graphify`: pakai runtime terpin, tanpa `pip install`.
  - `constraint-driven-development`, `to-spec`, `to-tickets`: tulis AGENTS/hook/publikasi tracker butuh persetujuan; draf di chat boleh.
  - `find-skills`, `cli-hub-meta-skill`, `cli-anything`, `build-mcp-app`, `build-mcpb`: install apa pun lewat pin + `check-skills`, tanpa `-g -y`/`@latest`.
  - `antislop`: lensa anti-slop tanpa pertanyaan mode tiap sesi.
  - `marketing-loops`: rancangan/simulasi otomatis; aktivasi jadwal butuh izin.
  - `understand-*`: hanya bila `.understand-anything/` sudah ada; selain itu `graphify`/LSP.
  - `agent-reach`: diperbaiki dulu (pasang ulang terpin, Tier B) lalu otomatis.
- `ignoredSkills` tambah `agency-document-generator` setelah skill dokumen Anthropic terpasang.
- `task.agentModelOverrides.scout`: `@smol:low` → `@task:low` (Sonnet 1M). Alasan: Haiku 5.5 hanya 100K, baseline prompt subagen ±45–55K token; `scout` membaca luas. `sonic` tetap Haiku.

## P7 — Pembaruan dan penambahan (menunggu ACC)

Tier A (patch/minor): Semgrep 1.185.0→1.187.0; Context7 MCP 4.7.3→4.9.2; modern-web-guidance 1.0.1→1.0.3; Node 24.22.3→24.23.0; Bun 1.4.4→1.4.5; Git 2.56.1.windows.1→.2; gh 2.104.0→2.106.0; RTK 1.2.0→1.3.0; skills CLI 1.9.0→1.9.1; ctx7 0.12.2→0.13.1; Graphify 0.9.112→0.9.124; Spec Kit 1.4.1→1.4.6; ARS 3.24.3→3.24.5; Stack Diagram 0.6.0→0.8.0; pin setup E2E 0.23.1/0.16.0→0.26.0/0.17.1.

Tier B (isi panduan berubah, review diff dengan `check-skills`): Impeccable 4.9.1→4.13.0; HyperFrames 0.9.61→0.10.7; last30days 4.3.2→4.8.1; Humanizer-ID 2.4.5→2.6.0; 61 skill berstatus `review-diff` di audit (lihat SKILL-AUDIT.md), termasuk `seo-schema` (rujukan file hilang), `agent-reach` (pasang ulang terpin untuk memperbaiki placeholder).

Tier C (direvisi — tidak lagi ditahan tanpa alasan):
- **REA 6.9.0 → 7.0.0: naik ke eksekusi dengan acceptance.** Breaking changes (6.10/7.0): Evidence format 2, `detail` default dapat mengembalikan ringkasan di atas 32 KiB, kode galat baru (`failure_kind`, `retry`), `rea mcp` menggantikan `rea <cmd> --mcp`. Dampak lokal: registrasi kita sudah `rea.mjs mcp`; Evidence tersimpan hanya artefak acceptance lama (dibuat ulang, bukan dimigrasi). Skill REA ikut paket. Node 24.22.3 memenuhi `^24.22.1`. Acceptance: handshake MCP, satu inspeksi offline fixture, export/compare bundle baru; rollback ke 6.9.0 via npm pin.
- **Headroom 0.45: pilot terpisah, bukan update.** Headroom tidak terpasang aktif; memakainya berarti menyisipkan proxy kompresi ke setiap request Anthropic. Rilis 0.45 menambah beacon telemetri per harness/model. Perlu: cek dukungan auth OMP Anthropic (OAuth vs API key), telemetri off, ukur penghematan dan kebenaran pada sesi uji, rollback = matikan proxy. Proposal pilot disusun setelah ACC.
- **Node 26 LTS: tidak diusulkan.** Node 24 masih LTS sampai 2028 dan semua runtime mendukungnya; upgrade tidak memberi fitur yang dibutuhkan. Tetap 24.23.0 (Tier A).

Penambahan baru:
- Anthropic `docx`, `pdf`, `xlsx` (Apache-2.0; skrip perlu jalan di Windows tanpa sandbox Claude — diuji pada dokumen dummy). `pptx` tidak dipasang: preferensi pengguna DeckCraft CLI. `doc-coauthoring` ditahan (tanpa LICENSE di folder).
- Trail of Bits (CC-BY-SA-4.0, atribusi): `fp-check`, `differential-review`, `variant-analysis`, `sharp-edges`, `property-based-testing`, `semgrep-rule-creator`. File vendor tidak diubah; perbedaan tool via aturan P5b-7.
- Kandidat dinilai saat instalasi (bukan otomatis): Anthropic `claude-api` (relevan untuk membangun dengan Claude API).
- Tidak ditambah: `pr-review-toolkit`/`code-review` plugin resmi (agen khusus Claude Code; plugin code-review memposting komentar PR).
- Baseline pin dicatat untuk skill tanpa pin: graphify, design-taste-frontend, huggingface-*, ui-ux-pro-max, orca-*, find-skills, marketing (coreyhaines31/marketingskills).

## P8 — Workflow memory (ACC 2 Desember; dieksekusi)

- M1 **selesai**: `memory.ts` mencatat setiap capture/update/delete-doc yang berhasil ke `ecosystem/runtime/memory-ids.json` (id, namespace, aksi, waktu; tanpa isi fakta; `omp_selftest` dilewati; kegagalan registry dilaporkan `registry: failed` tanpa menutupi hasil remote). Perintah baru `bun memory.ts ids`. Test `memory-scope.test.ts` 2/2 lulus. Backfill 5 ID global yang terbukti ditulis sesi ini. ID memory sebelum hari ini tidak tercatat di mana pun, jadi tidak bisa di-backfill.
- M2: aturan "sweep basi" masuk AGENTS inti (bagian draft P4): perubahan environment → recall topik terkait dan PATCH fakta usang di tugas yang sama.
- M3 **sebagian**: fakta routing ditulis di ID baru `preference_omp_model_routing`; ID lama `preference_omp_openai_routing_scope` dikoreksi menjadi penanda "digantikan" agar tidak dobel. Hapus permanen ID lama **diblokir kebijakan** (`globalWriteActions` = capture, update). Opsi: biarkan penanda (disarankan) atau izinkan `delete-doc` global sekali untuk ID itu.

## P9 — Operasional (menunggu ACC)

- Script `ecosystem/runtime/post-update-check` (manual, dijalankan agen saat versi OMP berubah): discovery skill = jumlah yang diharapkan, ekstensi termuat, handshake 4 MCP. Menjaga `update.auto: true` tetap aman.
- Override proyek `Onboarding/.omp/agents/` tidak diubah (scope proyek).

## Urutan eksekusi setelah ACC

1. Cadangan: `config.yml`, `AGENTS.md`, `SKILL-ROUTING.md`, `PANDUAN-PROYEK-OMP.md`, folder skill yang disentuh.
2. P5c config → discovery native (cek jumlah & manual).
3. P7 Tier A → Tier B per keluarga (check-skills per diff) → penambahan baru (check-skills, uji dokumen dummy).
4. P8 M1 + test; M2 masuk AGENTS.
5. Draft P4+P5a/b → review pengguna → ganti file → verifikasi routing.
6. `ACTIVE.md`, ledger, memory sweep.
