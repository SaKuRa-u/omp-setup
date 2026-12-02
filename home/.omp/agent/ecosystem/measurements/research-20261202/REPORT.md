# Riset ekspansi environment OMP global — 2 Desember 2026

Status: **riset selesai, belum ada yang dipasang**. Instalasi menunggu ACC per item (keputusan Q1).
Metode: 7 agen scout read-only (Sonnet 5.5) dengan brief Template M prompt-master; sumber primer (README, docs, release page). Klaim tanpa sumber yang dibaca ditandai `[unverified]`. Cek lokal oleh agen utama: PATH binary, skill terpasang, config.

Keputusan pengguna (putaran 1): laporan → ACC per item; gratis + freemium (buat akun/API key boleh bila tier gratis cukup); MCP remote termasuk tulis boleh bila gratis dan bermanfaat; tambahkan semua yang lolos tetapi utamakan ganti/gabung; login boleh diajukan; semua setup **global**.

## 1. Temuan utama

1. **Masalah UI kamu bukan kekurangan skill review, tetapi tidak adanya loop "lihat hasil render".** Skill review (better-*, review-animations, impeccable) membaca kode, bukan piksel. Ikon tidak center, hero terpotong, dan implementasi tidak cocok desain lolos karena tidak ada gate yang membandingkan screenshot dengan desain. Anthropic sendiri menyebut "browser screenshot next to the mockup" sebagai check yang harus diberikan ke agen ([best practices](https://code.claude.com/docs/en/best-practices.md)).
2. **Agen tidak menawarkan library karena skill yang tepat sengaja tidak dipasang.** `pick-ui-library` (Emil) sudah ada di `sources/candidate-adoption-20261107/` tetapi diputuskan *source-only* pada 7 Nov ("would introduce package choices outside a demonstrated project need"). Kebutuhanmu sekarang membalik alasan itu.
3. **LSP mati total.** Tidak ada satu pun language server di PATH (typescript, tailwind, astro, yaml, docker, terraform, gopls, rust-analyzer). `terraform` CLI dan toolchain Rust juga tidak ada. AGENTS mewajibkan `lsp` untuk code intelligence, jadi saat ini agen jatuh ke grep.
4. **Gate keamanan hanya berupa prosa.** `tools.approvalMode: yolo`, `bash.patterns: []`, tanpa `RULES.md` (subagen tidak menerima AGENTS.md, tetapi menerima RULES.md — omp://context-files.md), `secrets.enabled` mati.
5. **Ekosistem skill publik berisiko.** Snyk (9 Nov 2026, via scout) melaporkan ±64% dari 10.000 skill teratas skills.sh/ClawHub punya perilaku tidak aman dan 7 berbahaya; jumlah install tidak berarti tepercaya. Pertahankan pin commit + `check-skills`, tambah pemindai.

## 2. Workflow yang direkomendasikan

Workflowmu: 5 file .md + AGENTS.md → Figma (FigCraft) → prototipe HTML/CSS/JS → frontend nyata → backend terpisah → integrasi → e2e.

Konsensus 2025–26 (Spec Kit, Kiro, superpowers, Anthropic, Osmani): dokumen sedikit dan **per fitur**, setiap fase punya **exit gate yang bisa dicek mesin**, kontrak API sebelum FE/BE dipisah, test dan threat model ditulis sejak spec.

```mermaid
flowchart LR
  P0[0 Setup proyek<br/>AGENTS.md pendek + constitution + ADR] --> P1[1 Spec fitur<br/>spec.md + acceptance + abuse case]
  P1 --> P2[2 Design system<br/>Figma Variables -> tokens.json DTCG + DESIGN.md]
  P2 --> P3[3 Layar + library shortlist<br/>pick-ui-library + taste pack]
  P3 --> P4[4 Plan<br/>plan.md + threat model + data model + OpenAPI]
  P4 --> P5[5 Tasks 2-5 menit<br/>tiap task punya check]
  P5 --> P6[6 UI di stack nyata<br/>prototype 3 varian -> pilih]
  P5 --> P7[7 API dari kontrak<br/>contract test]
  P6 --> P8[8 Integrasi + E2E<br/>screenshot diff vs Figma]
  P7 --> P8
  P8 --> P9[9 Review + rilis<br/>diff review + security + learn-taste]
```

| Fase | Artefak | Lead (terpasang / usulan) | Exit gate (biner) |
|---|---|---|---|
| 0 Setup | `AGENTS.md` ≤200 baris, constitution (stack + aturan keamanan), ADR | Spec Kit `constitution`, `documentation-and-adrs`, `context-engineering` | Perintah di AGENTS.md jalan |
| 1 Spec | `specs/<fitur>/spec.md`: why, acceptance criteria, abuse case | `brainstorming` → `grilling`, Spec Kit `specify` | Setiap requirement punya kriteria teruji; kamu sign-off |
| 2 Design system | Figma Variables, `tokens.json` (DTCG 2025.10), `DESIGN.md` (aturan + larangan) | FigCraft, `impeccable`, `frontend-design`, **taste pack** | Token ter-build ke CSS vars; lint: nol hex/px mentah |
| 3 Layar | Frame Figma → daftar komponen; **shortlist library** di plan | `frontend-design`/`design-taste-frontend`, **`pick-ui-library`**, shadcn MCP, Context7 | Tiap frame menyebut komponen + library terpilih |
| 4 Plan | `plan.md`, threat model, data model, OpenAPI/TypeSpec | Spec Kit `plan`, `writing-plans`, `agency-security-architect`, `api-and-interface-design` | OpenAPI lint lulus; checklist keamanan lengkap |
| 5 Tasks | `tasks.md` (2–5 menit, file + check per task) | `writing-plans`, Spec Kit `tasks` | Tiap task punya check pass/fail |
| 6 UI | Route/story di stack nyata memakai token; hero 3 varian | **`prototype`**, `animate`, `gsap-*`/`motion`, `better-*` | Typecheck, lint, axe, **screenshot 3 lebar dalam threshold**, cek alignment |
| 7 API | Handler dari kontrak; contract test | `test-driven-development`, `agency-api-tester` | Contract test hijau; tidak ada drift OpenAPI |
| 8 Integrasi | Client tergenerasi; flow Playwright | `e2e`, `webapp-testing`, **Chrome DevTools MCP** | E2E hijau; diff screenshot vs ekspor Figma dalam threshold |
| 9 Review/rilis | PR, laporan converge | `ponytail-review`, `differential-review`, `security-audit` + CLI scanner, **`learn-taste`** | Reviewer tanpa gap spec; scanner bersih; koreksi desain tercatat |

### Perubahan atas workflowmu

| Item | Putusan | Alasan |
|---|---|---|
| `AGENTS.md` | Pertahankan, pendekkan | Hanya yang tidak bisa agen temukan sendiri di repo (Anthropic) |
| `stack.md`, `security.md` | Gabung ke constitution + ADR | Berlaku sekali per proyek, bukan per fitur |
| `requirement.md`, `design.md`, `database.md` | Jadikan per fitur (`spec/plan/tasks`) | Bentuk Spec Kit dan Kiro sama; satu file global cepat basi |
| Figma via FigCraft | Pertahankan + Variables → tokens | Inilah tautan mesin antara desain dan kode |
| Prototipe HTML/CSS/JS | **Ganti** dengan prototipe di stack nyata (route terisolasi, 3 varian, `prototype`) | Tidak ada sumber primer yang mendukung prototipe HTML terpisah untuk alur agen; versi stack nyata bisa dipakai ulang dan dites `[inference]` |
| Backend terpisah | Pertahankan, tetapi **kontrak dulu** (OpenAPI/TypeSpec) | Integrasi FE/BE tidak lagi menebak |
| E2E di akhir | Pindah: stub test dari acceptance criteria di fase 1 | Shift-left (Osmani, Anthropic) |
| Tambah skill review | Tidak | Ganti dengan gate yang bisa gagal (token lint, screenshot diff) |

## 3. Pain point UI → akar → obat

| Pain point | Akar masalah | Obat | Item baru |
|---|---|---|---|
| Ikon/tombol tidak center | Agen tidak pernah melihat render; penyebab teknis umum: baseline SVG inline, `line-height`, `inline-block` `[inference]` | Gate: screenshot 3 lebar + skrip cek pusat `getBoundingClientRect` ikon vs tombol; `svg{display:block}` + grid/flex centering | Chrome DevTools MCP, aturan TTSR, spec alignment |
| Masih "AI slop"/kartun | Tanpa aturan selera yang ketat dan referensi konkret, agen jatuh ke default ([Emil: agents with taste](https://emilkowal.ski/ui/agents-with-taste)) | Taste pack + brief referensi wajib di fase 2; `learn-taste` mengubah koreksimu jadi aturan permanen | taste pack, `learn-taste` |
| Motion hero terpotong | Kandidat: `overflow:hidden` induk, transform melebihi box, offset relatif viewport `[inference, perlu dicek di DevTools]` | Rekam frame awal/akhir di 3 lebar; `overflow: clip` + `overflow-clip-margin`; trace performa | Chrome DevTools MCP |
| Hero tidak menarik | Satu percobaan, tanpa arah seni | `prototype` memaksa 3–5 varian berbeda pada sumbu bernama; brief referensi | `prototype` |
| Agen tidak menawarkan library | `pick-ui-library` tidak dipasang | Aturan routing: sebelum membangun toast/menu/drawer/chart/DnD/list panjang/hero efek → baca `skill://pick-ui-library` + `libraries.md` taste pack, tulis pilihan di plan | `pick-ui-library`, registry shadcn |
| Implementasi ≠ desain | Tidak ada tautan yang bisa dicek antara Figma dan kode | Tokens DTCG dari Variables; Playwright `toHaveScreenshot` terhadap PNG ekspor Figma (`threshold`, `maxDiffPixels`; baseline per OS) | Style Dictionary/Terrazzo `[belum diverifikasi]` |

## 4. Rekomendasi Q4 — referensi desain

Hibrida tiga lapis, karena masing-masing menyelesaikan hal berbeda:

1. **Taste pack global** `~/.omp/agent/ecosystem/taste-pack/` (selera + aturan): `principles.md` (aturan ketat + alasan), `anti-patterns.md` (yang kamu tolak), `libraries.md` (daftar library pilihanmu per kebutuhan), `refs/{heroes,components,motion}/` (screenshot buatanmu + `note.md` "apa yang dipinjam" + nilai terukur), `corrections.md` (diisi `learn-taste`), `sources.md` (link + status lisensi). **Tidak pernah** menyalin kode, copy, logo, font, atau aset berbayar. Dirujuk lewat pointer routing dari `frontend-design`/`impeccable`/`prototype`.
2. **Registry komponen terpasang per proyek** lewat shadcn CLI terpin + shadcn MCP: React Bits (MIT + Commons Clause, gratis), Arc UI (tier gratis 122 komponen, punya `llms.txt` dan skill aturan), Magic UI. Ini sumber kode nyata yang memang boleh dipakai.
3. **Live on demand**: Bencho (`llms.txt` per blok, MIT), Grainient freebies (unduh manual; lisensi melarang redistribusi), HorizonX dan uberdesigner hanya inspirasi.

| Situs | Jenis | Keputusan | Catatan |
|---|---|---|---|
| emilkowalski/skills | Skill MIT | **Pasang subset** | lihat §5A |
| uiarc.dev (Arc UI) | Registry shadcn + MCP remote + skill | **Registry tier gratis** | Pro berbayar (token/OAuth) |
| bencho.dev | Galeri micro-interaction React+Motion | Live/`llms.txt` di taste pack | tanpa paket terpasang |
| uberdesigner.ai | Marketplace template + MCP | Opsional, akun gratis | Gratis = **pemakaian pribadi saja**; refund hangus setelah menyalin prompt Pro |
| grainient.supply | Paket gradien | Freebies manual | Lisensi: tanpa redistribusi |
| horizonx.so | Library premium + MCP | **Lewati** | Mulai $149.90/thn |
| fframes.studio | Framework video Rust | **Lewati** | Tumpang tindih HyperFrames; butuh toolchain Rust |

## 5. Kandidat

Legenda aksi: **Tambah**, **Ganti** (menggantikan lead/skill lemah), **Gabung**, **Config**, **Tunda** (saat stack ada), **Lewati**.

### A. Skill

| Item | Aksi | Mengisi celah | Risiko/batas | Sumber |
|---|---|---|---|---|
| Emil re-pin ke commit terbaru + `learn-taste`, `fix-layout-shift`, `pick-ui-library`, `prototype` | Tambah (pointer routing wajib di fase 3/6/9) | Library proposal, varian hero, koreksi selera permanen, CLS | `pick-ui-library` flag manual vendor → pakai pola pointer P5c; **nama `prototype` bentrok** dengan mattpocock di sumber lama (pin aktif fe3b143d tidak memuatnya — cek saat instal); `fix-layout-shift` punya perintah `login` (jangan dipakai) | [repo](https://github.com/emilkowalski/skills) |
| `apple-design` (Emil) | Opsional | Spring, interruptibility, material | Estetika spesifik | sama |
| Better Auth skills (+ docs MCP) | Tambah | Auth konvensi resmi | versi/lisensi belum dibaca | [skills](https://better-auth.com/docs/ai-resources/skills) |
| Supabase `supabase` skill | Tambah; `supabase-postgres-best-practices` sudah dari repo sama — gabung pin | Konvensi Supabase (RLS, auth, edge) | lisensi belum dibaca | [repo](https://github.com/supabase/agent-skills) |
| cloudflare/security-audit-skill | **Kandidat Ganti** lead `security-audit` setelah diff | 6 fase, coverage ledger, verifier adversarial, sub-guide IaC/LLM/supply chain | Banyak subagen = token mahal; butuh sandbox untuk menjalankan kode target | [repo](https://github.com/cloudflare/security-audit-skill) |
| janestreet `socratic-tutor` | Opsional | Belajar mata kuliah via tanya-jawab | — | [repo](https://github.com/janestreet/agent_skills) |
| RigorPilot `ai-research-reproduction` | Opsional | Reproduksi kode paper untuk skripsi | eksekusi lokal tanpa sandbox | [repo](https://github.com/lllllllama/RigorPilot-Skills) |
| Lewati: azure-skills (hook telemetri), stitch-skills (MCP Google wajib), ui-taste/ui-design trending (duplikat), Taste Skill (terpasang 2.5.1 = upstream), fork "superpowers" (tidak tervetting) | Lewati | | | |

### B. MCP

| Item | Aksi | Mengisi celah | Telemetri/auth | Sumber |
|---|---|---|---|---|
| **Chrome DevTools MCP** 1.15.0 | Tambah (global) | Agen melihat render: screenshot, console, network, trace, a11y | Statistik ON default → `--no-usage-statistics`, `--no-performance-crux`, env `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS`; pin versi | [repo](https://github.com/ChromeDevTools/chrome-devtools-mcp) |
| **shadcn MCP** (CLI terpin) | Tambah | Cari/pasang dari registry React Bits/Arc/Magic | — | [docs](https://ui.shadcn.com/docs/mcp) |
| **HashiCorp Terraform MCP** 1.4.1 | Tambah | Docs registry/provider/modul live | Tulis mati default; OTel off default; `TFE_TOKEN` hanya untuk HCP | [repo](https://github.com/hashicorp/terraform-mcp-server) |
| **grafana/mcp-grafana** 2.4.0 | Tambah dalam keadaan disabled, aktif saat Grafana jalan | PromQL/LogQL/dashboard/alert | `--disable-write`; opt-out usage stats `[unverified]` | [repo](https://github.com/grafana/mcp-grafana) |
| Better Auth docs MCP (remote) | Tambah | Setup auth | — | [docs](https://better-auth.com/docs/ai-resources/mcp) |
| Hugging Face MCP (remote) | Opsional | Cari model/dataset/paper | Akun HF; matikan tool tulis/Jobs | [docs](https://huggingface.co/docs/hub/en/agents-mcp) |
| zotero-mcp | Tambah **jika kamu memakai Zotero** | Pustaka lokal, anotasi, BibTeX | Lokal read-only; rute skill ±98 token | [repo](https://github.com/54yyyu/zotero-mcp) |
| OpenAlex MCP | Opsional | Graf sitasi terbuka, melengkapi PoP/Scopus | — | [repo](https://github.com/ourresearch/openalex-mcp-server) |
| uberdesigner MCP | Opsional | Referensi template | OAuth; akun gratis pribadi saja | [mcp](https://uberdesigner.ai/mcp) |
| Tunda: gopls MCP (setelah gopls ada), NetBird MCP (read-only, saat NetBird jalan), redis/mcp-redis (ACL read-only), mcp-confluent (blok produce/delete), Traefik MCP, Supabase MCP (read-only, project-scoped, bukan produksi), kubernetes-mcp-server | Tunda | | | |
| Lewati: Playwright MCP (e2e lokal sudah ada; README sendiri bilang CLI+skill lebih hemat), Firecrawl/Exa/Tavily (web_search + read sudah ada), Astro/Three docs MCP (Context7), Caddy/CrowdSec MCP (komunitas/basi), Authentik MCP (Enterprise berbayar), Docker MCP Gateway | Lewati | | | |
| Pomerium Core | Catatan arsitektur | Gateway identitas + kebijakan per tool untuk mengekspos MCP-mu sendiri | fitur di Core `[unverified]` | [docs](https://www.pomerium.com/docs/capabilities/mcp) |

### C. CLI dan LSP

| Item | Aksi | Catatan |
|---|---|---|
| Trivy 0.77.0 | Tambah | IaC (Terraform/K8s/Dockerfile), image, secret, SBOM dalam satu CLI; unduh DB |
| osv-scanner 2.7.1 | Tambah | SCA lockfile; `--offline` tersedia |
| zizmor 1.33.1 | Tambah | Audit GitHub Actions; `uvx zizmor==1.33.1` |
| Betterleaks 1.10.0 *atau* gitleaks 8.30.1 | Tambah salah satu | Betterleaks aktif, mengaku penerus gitleaks; gitleaks lebih matang. Rekomendasi: gitleaks kecuali kamu ingin yang terbaru |
| NVIDIA SkillSpector 2.13.7 | Tambah | Pindai skill sebelum instal (SARIF, `--no-llm` offline); Python 3.13 via `uv` (3.14 belum didukung yara-python) |
| Terraform CLI | Tambah | Belum ada di PATH padahal domain utama |
| LSP: typescript-language-server, tailwindcss-language-server, astro-ls, yaml-language-server, docker-langserver, terraform-ls, gopls | Tambah | OMP otomatis memakai bila ada di PATH; versi dipin |
| rustup + rust-analyzer | Tunda sampai mulai Rust | |
| Vale / LanguageTool | Opsional | Vale hanya Inggris; dukungan Indonesia LanguageTool `[unverified]`; `humanizer-id` sudah ada |
| promptfoo | Tunda | telemetri belum dicek |

### D. Konfigurasi OMP (global)

| Item | Perubahan | Manfaat | Risiko |
|---|---|---|---|
| `RULES.md` | 6–8 baris gate inti (no `@latest`, no `curl\|sh`, tanya sebelum apply/destroy/delete, secret tidak di argumen) | Subagen ikut aturan yang sama | Token per request (pendekkan) |
| `bash.patterns` | `prompt` untuk `terraform apply/destroy`, `kubectl apply/delete`, `git push`, `rm -rf`; `deny` untuk `npx *@latest*`, `curl*\|*sh` | Gate jadi nyata, yolo tetap | Wrapper `env X=1 …` tidak dibuka |
| `tools.restrictedFolders` | `~/.ssh`, `~/.aws`, `~/.kube`, folder DPAPI bridge | Kredensial terlindungi di yolo | Prompt tambahan |
| `secrets.enabled: true` | Redaksi token sebelum dikirim ke provider | Mendukung kebijakan secret | Model melihat placeholder |
| TTSR rules `rules/ui-slop.md`, `rules/vendor-cmds.md` | Pengingat saat streaming untuk pola slop (gradien ungu, emoji ✨, lorem ipsum, hex mentah) dan perintah vendor terlarang | Penegakan, bukan saran | False positive regex; uji `omp ttsr test` |
| Agen kustom `design-critic` (read-only, `@slow`, autoload antislop + better-interface + review-animations), `researcher` | Spesialis yang bisa dipanggil `task` | | |
| Slash commands `/ui-audit`, `/thesis-check`, `/infra-plan`, `/cv-review` | Workflow berulang satu perintah | | Nama tidak boleh bentrok built-in |
| Pembersihan | `$schema` mcp.json v18.18.0 → v19.4.1; hapus `codexResets`; tinjau `providers.webKeyless` dan `dev.autoqaConsent` | Konsistensi dengan kebijakan telemetri | Rendah |
| REA per proyek | `enabled:false` global, aktif via `.omp/mcp.json` proyek RE | Ratusan entri tool keluar dari prompt | Harus ingat mengaktifkan. Catatan: sesi ini REA sudah di-mount sebagai *command*, bukan skema penuh, jadi penghematannya lebih kecil dari klaim scout |
| `session.warnCost`/`maxCost` | Opsional | Rem biaya | Berhenti di tengah tugas |
| Advisor + `WATCHDOG.yml` | Opsional | Review akhir independen | Biaya model |
| `skills.manualSkills` untuk keluarga niche | **Tidak disarankan** | — | Bertentangan dengan keputusan 2 Des: semua skill otomatis |

## 6. Ganti/gabung yang diusulkan

- `security-audit` → kandidat diganti `cloudflare/security-audit-skill` sebagai lead setelah diff; `security-audit` lama jadi support mode cepat atau dihapus.
- `agency-document-generator` sudah di `ignoredSkills` → hapus foldernya (cadangan dulu).
- Emil: satu pin baru menggantikan dua pin lama (2d2286…, c8a796…) untuk 10 skill terpasang + 4 baru.
- Supabase: satu pin untuk `supabase` + `supabase-postgres-best-practices`.
- Sinyal sosial (Threads/X): tidak perlu login untuk riset ini; `last30days` bisa ditambah kunci X/Reddit bila nanti ingin tren harian.

## 7. Batas bukti

Belum dicek: tanggal rilis sebagian besar skill; lisensi Arc UI, Magic UI, Better Auth skill, Supabase skill; opt-out usage stats Grafana MCP; kompatibilitas FigCraft 0.18.1 dengan ekspor Variables/screenshot frame; Style Dictionary/Terrazzo; peringkat skillleaderboard.com (butuh JS); perilaku Windows sebagian CLI; status gratis SplitText secara spesifik; isi `STANDARDS.md` review-animations. Akar teknis ikon miring dan hero terpotong masih inferensi sampai halaman gagal diperiksa di DevTools.
