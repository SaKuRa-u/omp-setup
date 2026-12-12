# Katalog routing seluruh skill OMP

## Pipeline proyek — 3 Desember 2026 (berlaku untuk proyek app/full stack)

Disetujui pengguna (ACC 2 Desember, riset [REPORT.md](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/research-20261202/REPORT.md) §2). Menggantikan alur lama "5 file .md global → Figma → prototipe HTML → FE → BE → integrasi → e2e". Setiap fase punya exit gate yang bisa gagal; fase tidak dianggap selesai tanpa bukti gate. Proyek kecil boleh menggabung fase, bukan melewati gate.

| Fase | Artefak | Lead → support | Exit gate |
|---|---|---|---|
| 0 Setup | `AGENTS.md` ≤200 baris (hanya yang tidak terlihat di repo), constitution (stack + aturan keamanan), ADR | Spec Kit `constitution` → `documentation-and-adrs`, `context-engineering` | Perintah di AGENTS.md jalan |
| 1 Spec fitur | `specs/<fitur>/spec.md`: why, acceptance criteria, abuse case; stub test e2e dari acceptance | `brainstorming` → `grilling`; Spec Kit `specify` | Tiap requirement punya kriteria teruji; pengguna sign-off |
| 2 Design system | Figma Variables → `tokens.json` (DTCG) → CSS vars/Tailwind theme; `DESIGN.md` (aturan + larangan); brief 3–5 referensi dari taste pack | `frontend-design` (greenfield) / `impeccable` (existing) → FigCraft, taste pack, `better-colors`, `better-typography` | Token ter-build; lint nol hex/px mentah |
| 3 Layar + library | Frame → daftar komponen; **shortlist library tertulis di plan** | `frontend-design`/`design-taste-frontend` → `pick-ui-library` (wajib), `taste-pack/libraries.md`, shadcn MCP, Context7 | Tiap frame menyebut komponen + library terpilih atau alasan CSS biasa cukup |
| 4 Plan | `plan.md`, threat model, data model, OpenAPI/TypeSpec | Spec Kit `plan`/`writing-plans` → `agency-security-architect`, `api-and-interface-design`, `supabase-postgres-best-practices` | OpenAPI lint lulus; checklist keamanan lengkap |
| 5 Tasks | `tasks.md`, task 2–5 menit dengan file + check | `writing-plans`, Spec Kit `tasks` | Tiap task punya check pass/fail |
| 6 UI di stack nyata | Route/story memakai token; hero/area kunci 3 varian lalu pilih | `prototype` → `animate`, `choreograph`, `gsap-*`/`motion`, `apple-design`, `better-*` | Typecheck, lint, axe; **gate render** `taste-pack/gates.md` (screenshot 375/768/1440 via Chrome DevTools MCP, pusat ikon, clipping hero) |
| 7 API dari kontrak | Handler + contract test | `test-driven-development` → `agency-api-tester`, Better Auth/Supabase skill | Contract test hijau; tanpa drift OpenAPI |
| 8 Integrasi + E2E | Client tergenerasi; flow Playwright; `toHaveScreenshot` vs ekspor Figma | `e2e` → `webapp-testing`, Chrome DevTools MCP, `fix-layout-shift` | E2E hijau; diff visual dalam threshold |
| 9 Review + rilis | PR, scanner, catatan selera | `ponytail-review` → `differential-review`, `security-audit` + Trivy/osv-scanner/zizmor/gitleaks, agen `design-critic`, `learn-taste` | Reviewer tanpa gap spec; scanner bersih; koreksi desain tercatat di `taste-pack/corrections.md` |

Aturan tambahan: prototipe HTML/CSS/JS terpisah tidak dipakai lagi (prototipe di route terisolasi stack nyata). Review UI berbasis kode saja tidak cukup; temuan visual wajib dari render. Agen **menawarkan** library di fase 3 tanpa menunggu pengguna menyarankan, tetapi instalasi dependency proyek tetap dinyatakan di plan sebelum dijalankan.

### Spec Kit (global CLI, per-proyek scaffold)

`specify` ada di PATH (`runtime/bin/specify.cmd`, pin 1.4.6). Spec Kit bersifat per-proyek: inisialisasi sekali di fase 0 dengan
`specify init . --here --integration omp --script ps --preset <ecosystem>/spec-kit-preset` (tambahkan `--ignore-agent-tools --non-interactive` untuk agen). Hasil: `.specify/` (templates, scripts, `memory/constitution.md`) dan `.omp/commands/speckit.*.md` di proyek. Jangan menyalin command ke `~/.omp/agent/commands/`: command memanggil `.specify/scripts` proyek dan akan drift dari versi template.

Preset `omp-pipeline` (strategi `append`, tidak mengganti isi bawaan) menambah ke template inti: constitution → Stack and Security Rules; spec → Abuse Cases, E2E Acceptance Stubs, Sign-off; plan → Security and Threat Model, API Contract, Design System and Libraries, Visual Gates; tasks → Task Rules (2–5 menit, file + check).

| Fase | Perintah Spec Kit | Keluaran (di `specs/NNN-fitur/` kecuali dicatat) |
|---|---|---|
| 0 | `/speckit.constitution` | `.specify/memory/constitution.md` |
| 1 | `/speckit.specify` (lalu `clarify` bila ada `[NEEDS CLARIFICATION]`) | `spec.md`; sign-off pengguna sebelum lanjut |
| 4 | `/speckit.plan` | `plan.md`, `research.md`, `data-model.md`, `quickstart.md`, `contracts/` |
| 5 | `/speckit.tasks`; opsional `/speckit.analyze` dan `/speckit.checklist` sebelum implement | `tasks.md` |
| 6–8 | `/speckit.implement`, lalu `/speckit.converge` diulang sampai `Converged` | kode + tugas sisa ditambahkan ke `tasks.md` |

**Otomatis (agen yang menjalankan, bukan pengguna).** Pengguna cukup memberi deskripsi proyek/fitur; jangan meminta pengguna mengetik `/speckit.*`.

1. Pemicu: permintaan membangun app, fitur, atau full stack. Bug kecil, refactor, dan tugas non-app tidak memicu.
2. Tanpa `.specify/` di proyek: jalankan `specify init . --here --force --non-interactive --ignore-agent-tools --integration omp --script ps --preset C:/Users/Indrimeilla-PC/.omp/agent/ecosystem/spec-kit-preset`. Folder berisi kode dan git kotor: commit/stash dahulu atau tanya sekali, karena `--force` menggabung file.
3. Tiap tahap: baca `.omp/commands/speckit.<nama>.md` proyek, ganti `$ARGUMENTS` dengan deskripsi pengguna (atau hasil tahap sebelumnya), lalu ikuti isinya sendiri, termasuk skrip di `.specify/scripts/powershell`. Urutan: constitution → specify (+ clarify bila ada `[NEEDS CLARIFICATION]`) → plan → tasks → analyze → implement → converge sampai `Converged`. Perintah slash tidak dibutuhkan.
4. Lead/support skill per fase tetap dibaca menurut tabel pipeline (mis. `brainstorming`/`grilling` sebelum specify, `pick-ui-library` sebelum plan UI).
5. Berhenti dan tanya pengguna hanya di: sign-off `spec.md` (fase 1), pertanyaan clarify yang tidak bisa dijawab dari konteks, instalasi dependency baru yang belum tertulis di plan, dan gate permission biasa. Selebihnya lanjut otomatis; laporkan ringkas di tiap batas fase.
6. Gate gagal (analyze menemukan konflik, converge belum `Converged`, check task merah) → perbaiki dan ulangi, jangan lanjut atau melaporkan selesai.
7. Proyek yang sudah punya `.specify/` dipakai apa adanya; fitur baru cukup mulai dari `specify`.
8. Skrip PowerShell butuh Python ber-PyYAML: env User `SPECKIT_PYTHON_EXECUTABLE` menunjuk ke `runtime/spec-kit/1.4.6/venv/Scripts/python.exe` (tanpa itu `python3` jatuh ke stub Microsoft Store, exit 9009). Sesi OMP yang dibuka sebelum env ini diset perlu restart atau set variabel di perintah.

Batas: fase 2–3 (Figma, tokens, library) dan 9 tidak punya command Spec Kit; hasilnya ditulis ke bagian plan dan taste-pack. Ekstensi `bug`/`assess` (`specify extension add`) dan katalog komunitas tidak dipasang; tinjau kode sumbernya sebelum memasang. Penomoran `NNN-` di `specs/` menggantikan `specs/<fitur>/` pada tabel di atas.

### Pointer tambahan 3 Desember (otomatis menurut scope)

- **Taste pack** `ecosystem/taste-pack/`: sebelum membangun UI baru baca `principles.md` + `anti-patterns.md` dan isi brief di `refs/`; sebelum menyatakan UI selesai jalankan `gates.md`. Jangan menyalin kode/copy/logo/font/aset berbayar dari sumber di `sources.md`.
- `pick-ui-library` (flag manual vendor, dibaca lewat pointer ini): wajib sebelum membangun toast, menu, drawer, command palette, chart, DnD, list panjang, OTP, atau efek hero; gabung dengan `taste-pack/libraries.md`; tulis pilihan di plan.
- `prototype` (flag manual vendor): hero/komponen yang arahnya belum jelas → 3–5 varian di route terisolasi; berhenti untuk pilihan pengguna.
- `learn-taste` (flag manual vendor): saat pengguna mengoreksi desain → usulkan aturan, tulis hanya yang disetujui ke `DESIGN.md` proyek dan `taste-pack/corrections.md`.
- `fix-layout-shift`: CLS/lompatan layout; hanya `run` dan `compare`, **jangan** `login`. Butuh `playwright-core` (pin versi, bukan `npx playwright-core` tanpa versi) + Chrome (+ ffmpeg untuk compare) di proyek.
- `apple-design`: support untuk spring, gesture, sheet, material; bukan arah visual default.
- **MCP**: `chrome-devtools` = render, console, network, trace, a11y (gate render); `shadcn` = cari/pasang dari registry (React Bits, Arc UI free, Magic UI); `terraform` = docs registry/provider/modul (tulis mati); `grafana` disabled sampai Grafana ada (`--disable-write`); `better-auth` docs; `huggingface`, `openalex`, `uberdesigner` login OAuth saat pertama dipakai (uberdesigner akun gratis = pemakaian pribadi). REA disabled global; aktifkan per proyek dengan `runtime/rea-project-mcp.json` → `.omp/mcp.json`.
- **Auth**: proyek dengan `better-auth` di manifest → lead `better-auth-best-practices`; support `create-auth`, `better-auth-security-best-practices`, `email-and-password-best-practices`, `organization-best-practices`, `two-factor-authentication-best-practices`, `agency-identity-access-engineer`. Ganti `npx auth@latest` vendor dengan versi terpin.
- **Supabase**: lead `supabase`, support `supabase-postgres-best-practices`; lewati alur feedback vendor. Jangan membuat `.mcp.json` Supabase atau menjalankan `supabase login` tanpa persetujuan (MCP Supabase belum disetujui global; bila dipakai: read-only, project-scoped, token scoped, bukan produksi).
- **Keamanan**: `security-audit` (cloudflare @c1c8a8c) tetap lead; mode audit penuh hanya atas permintaan (mahal, banyak subagen). Pemindaian repo: Trivy (IaC/image/secret/SBOM), osv-scanner (dependency), gitleaks (secret), zizmor (GitHub Actions). Skill pihak ketiga: `skillspector scan <dir> --no-llm` + `check-skills` sebelum instal.
- **Belajar**: `socratic-tutor` hanya saat pengguna minta diajari/dikuis.
- **Reproduksi paper**: `ai-research-reproduction` hanya di clone khusus, `RIGORPILOT_LESSONS=0`, `--plan-only` sebelum `--run-selected`, dari shell tanpa secret; jangan `run_agent.py`.
- **Agen & command**: agen `design-critic` (read-only, menilai render) dan `researcher` (read/web, sitasi); command `/ui-audit`, `/thesis-check`, `/infra-plan` (tanpa apply), `/cv-review`.
- **LSP**: typescript, tailwind, astro, yaml, docker, terraform-ls, gopls aktif lewat PATH; rust-analyzer ditunda sampai Rust dipakai.

## Tim skill — 2 Desember 2026 (berlaku, menang atas bagian lama di bawah)

Hasil audit mandiri 199 skill: [laporan per skill](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/omp-audit-20261202/SKILL-AUDIT.md), [proposal yang disetujui](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/omp-audit-20261202/PROPOSAL-FINAL.md). Satu lead per tahap memutuskan; support menyumbang lensa. Konflik: brief pengguna → konvensi proyek → permission gate → lead → support. Semua skill otomatis menurut scope; pengguna tidak memanggil skill manual.

### Lead dan support per tahap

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
| ML klasik / tabular | `scikit-learn` | `pandas-pro` atau `polars` (data), `xgboost-lightgbm`, `shap`, `scikit-survival` (survival), `umap-learn`, `networkx` | Pipeline, CV, metrik, leakage; baru 10 Des |
| Data science / statistik | `exploratory-data-analysis` (EDA) / `statistical-analysis` (uji/inferensi) | `statsmodels`, `pymc` (Bayesian), `statistical-power`, `experimental-design`, `dask` (data > RAM), `matplotlib`, `seaborn` | Inferensi dan desain studi; `scientific-critical-thinking` untuk menilai klaim |
| Time series | `aeon` | `statsmodels` (ARIMA/ETS), `timesfm-forecasting` (zero-shot) | |
| Deep learning | `pytorch-patterns` | `pytorch-lightning`, `torch-geometric` (graf), `stable-baselines3` (RL), `optimize-for-gpu`, `computer-vision-opencv` | LLM/embedding tetap `trl-training`/`train-sentence-transformers` |
| Aplikasi & evaluasi LLM | `rag-implementation` / `llm-evaluation` | `mlflow-evaluation`, `mlflow-onboarding` (tracking/tracing ML maupun GenAI), `mlflow-docs`, `huggingface-community-evals` (benchmark model Hub), `huggingface-local-models` | Riset/paper ML tetap tim Akademik; reproduksi repo = `ai-research-reproduction` |

### Skill tersembunyi flag vendor, batas efek, dan konfigurasi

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
  - `agent-reach`: dicabut 2 Desember (permintaan pengguna); riset web memakai `last30days`, `context7-docs`, dan tool web native.
  - Skill ML/DS 10 Des (`sources/ml-skills-20261210/`, `selection.txt`): `uv pip install` di dalamnya = rencana dependency proyek di venv proyek, bukan global; jalankan setelah disetujui. `timesfm-forecasting` mengunduh bobot HF (TimesFM 3.0 nonkomersial). `dask`/`mlflow-*`: cluster atau server remote, cloud storage, dan SageMaker butuh izin; `mlflow-sagemaker` sengaja tidak dipasang.
- `ignoredSkills` tambah `agency-document-generator` setelah skill dokumen Anthropic terpasang.
- `task.agentModelOverrides.scout`: `@smol:low` → `@task:low` (Sonnet 1M). Alasan: Haiku 5.5 hanya 100K, baseline prompt subagen ±45–55K token; `scout` membaca luas. `sonic` tetap Haiku.

Bagian di bawah ini adalah katalog dan near-miss historis; aturan izin/batasnya tetap berlaku, tetapi pemilihan lead dan aturan explicit-only di atas menang.


## Kandidat global dan CLI-first hybrid — 13 November 2026

[Panduan wajib, trigger/near-miss dan launcher](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/candidate-skills-20261113/USAGE.md), [13 skill dan integritas vendor](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/candidate-skills-20261113/installation.json), [keputusan/bukti/batas](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/candidate-skills-20261113/REPORT.md). Berlaku lintas proyek OMP default-profile; semua incumbent dan flag explicit-only dipertahankan.

Anthropic: `playground` menambah explorer HTML; `build-mcp-server`, `build-mcp-app`, `build-mcpb` menambah discovery/deployment Claude, widget MCP dan packaging sesuai host target, bukan menggantikan `mcp-builder` untuk OMP generik. Chrome: `modern-web-guidance` mendukung primitive platform/compatibility dan `chrome-extensions` mendukung Manifest V3; bukan desainer kedua. OpenAI: `check-skills` mendukung review keamanan bundle lokal dari workspace trusted sebelum install. HKUDS: `cli-anything` membangun/refine harness; `cli-hub-meta-skill` menemukan CLI aplikasi. Addy: `api-and-interface-design`, `performance-optimization`, `context-engineering`, `ci-cd-and-automation` mendukung kontrak, bottleneck terukur, masalah context/handoff nyata dan wiring CI, bukan owner lifecycle baru.

Pengguna menyetujui CLI-first **tanpa whitelist command baru**: agent dapat menemukan dan memakai flag/subcommand di luar schema MCP dalam scope tugas. PoP memprioritaskan CLI vendor; Scopus/Context7 tetap bridge MCP, REA/Semgrep memakai CLI ketika memenuhi kebutuhan dan MCP untuk kemampuan/state yang belum ekuivalen. Konektor working tidak dicabut. Izin biaya, secrets, destructive data, produksi, publikasi dan host lain tidak berubah. Tidak ada janji semua aplikasi GUI dapat dikendalikan atau CLI selalu lebih unggul. Skill/routing native dan smoke terhingga tidak sama dengan sertifikasi workflow seluruh katalog.


## Diagram tambahan — 11 November 2026

Pilih format eksplisit dahulu, lalu tujuan; generic "arsitektur" tidak otomatis berarti diagram stack. [Penggunaan, batas dan contoh](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/diagram-skills-20261111/USAGE.md), [pin/integritas](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/diagram-skills-20261111/installation.json), [observasi native](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/diagram-skills-20261111/routing-verification.json).

| Kebutuhan | Lead | Near-miss / batas |
|---|---|---|
| File `.drawio`/diagrams.net atau diagram editable diminta secara nyata | `drawio-skill`, explicit-only vendor | Kutipan nama Draw.io atau pertanyaan format bukan izin workflow. Tidak memasang desktop; edit via web. |
| Diagram stack/cloud dengan logo teknologi | `stack-diagram` | Diagram C4 teks/ERD tanpa kebutuhan logo: Mermaid; inferred edge bukan fakta runtime. |
| Mermaid, sequence, flow, ERD, C4 untuk dokumentasi/version control | `mermaid-diagrams` | Chat sederhana dapat native; HTML editorial bukan alasan memakai semua renderer. |
| Diagram editorial HTML/SVG dengan geometri/brand | `diagram-design` existing | Impor Draw.io/Excalidraw bukan ekspor editable ke format asal. |
| Requirements, NFR, pilihan pola, interface/domain dan rencana implementasi | Owner planning/domain existing sesuai tahap | Skill drawing bukan pengganti keputusan arsitektur, validasi performa, atau observasi live. |

Tidak ada library/renderer/desktop/MCP baru atau publikasi galeri otomatis. Helper stack-diagram menggunakan jaringan untuk ikon dan renderer PNG `--no-sandbox`; belum diuji. Metadata discovery dan integritas file diuji terpisah dari klasifikasi model atau render. Kedua tambahan otomatis tidak meniadakan flag explicit-only Draw.io; sumber asli tetap utuh.

## Humanizer ID tambahan — 10 November 2026

`humanizer-id` original 1.5.1 dipasang global OMP default-profile sebagai pendukung penyuntingan bahasa Indonesia. [Seleksi](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/humanizer-id-20261110/selection.json), [batas wajib sebelum menerapkan](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/humanizer-id-20261110/EDITORIAL-BOUNDARIES.md), [bukti dan rollback](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/humanizer-id-20261110/REPORT.md). Python CLI/jurnal/installer tidak diaktifkan; humanizer existing dan ARS tetap utuh.

| Sesuai | Near-miss / pemilik lain |
|---|---|
| Sunting prosa Indonesia kaku atau proofread dengan menjaga makna, angka, sitasi dan modalitas. | Terjemahan kutipan, Q&A biasa dan nama skill dalam log bukan permintaan editorial. |
| Penyuntingan bahasa abstrak/draf supplied sebagai support tahap akademik. | Authoring/revisi manuskrip tetap academic-paper; metadata DOI/BibTeX citation-management; appraisal kausal scientific-critical-thinking. |
| Konvensi pengguna/venue terverifikasi mengalahkan preset kampus dan contoh vendor. | Jangan mengubah sitasi numerik ke pengarang-tahun, klaim sebesar menjadi hingga, atau memory boundary menjadi kapasitas RAM. |


## Tambahan terpilih 10 November 2026

Panduan operasi dan batas helper: [USAGE.md](https://github.com/SaKuRa-u/omp-setup/blob/5507f09/home/.omp/agent/ecosystem/measurements/skills-expansion-20261110/USAGE.md). Seluruh 23 entrypoint asli dipasang pada root native `~/.omp/agent/skills/`; source/pin/checksum lengkap disimpan terpisah. `customDirectories` lama dipertahankan, bukan ditambah direct-SKILL roots yang tidak ditemukan loader.

| Skill | Aktivasi / pemilik tahap | Positif | Near-miss |
|---|---|---|---|
| `hyperframes` | otomatis, HTML→video | Buat MP4 motion graphics judul dari HTML. | Hover/focus CSS tombol website, bukan video. |
| `hyperframes-cli` | operasi CLI versi terkunci | Check dan render komposisi Hyperframes lokal. | Install engine/plugin atau publish cloud tanpa izin. |
| `hyperframes-registry` | komponen video | Cari kinetic title sebelum membuat efek Hyperframes. | Komponen UI interaktif website tanpa komposisi video. |
| `diagram-design` | diagram editorial HTML/SVG | Tata konektor diagram arsitektur berlabel dengan fidelity ledger. | Flow/sequence sederhana dalam chat: native Mermaid cukup. |
| `anatomy` | ilustrasi fisik isometrik | Jelaskan cache sebagai mekanisme lock dengan readout model yang sama. | Flowchart layanan/API kotak-panah. |
| `teardown` | ilustrasi technical linework | Buat exploded/assembled object illustration. | CAD manufaktur bertoleransi atau teardown source code. |
| `better-interface` | alternatif review enam domain | Review interface dengan coverage dan konsolidasi root cause. | Tambahkan reviewer kedua setelah owner existing menyelesaikan tahap. |
| `better-accessibility` | kriteria WCAG terfokus | Periksa keyboard/focus/announcement, bedakan source dari AT-tested. | Sekadar mengganti warna brand atau klaim sertifikasi tanpa uji. |
| `better-colors` | ramp/token warna | Ramp OKLCH, gamut fallback, brand pinned dan ukur pasangan warna. | Identitas logo baru tanpa pekerjaan ramp/token. |
| `better-layout` | resilience struktur | Perbaiki teks panjang, RTL, container sempit dan urutan DOM. | Motion hero atau brand direction. |
| `better-typography` | rendering teks | Font synthesis, OpenType, tabular numbers dan wrapping. | Memilih arah brand tanpa isu rendering teks. |
| `better-ui` | alternatif detail polish | Nested radius, forced-colors, hover-capability dan icon states. | Mencampur angka easing vendor ke GSAP/proyek tanpa alasan. |
| `better-writing` | microcopy produk | Label/error/empty state dan konfirmasi berbasis konsekuensi. | Headline marketing atau humanisasi esai. |
| `unslop` | alternatif retrofit visual | Rapikan dashboard AI-looking sambil menjaga fitur dan isi. | Audit WCAG saja atau semua desain baru. |
| `antislop-layoutmobile` | filter responsive layout | Reflow tablet/phone, clipping, content breakpoints, safe area. | Viewport keyboard/PWA: mobile-native; jank: animation-performance. |
| `search-first` | keputusan reuse/adopt/build | Pilih solusi existing dengan preflight kanal dan batas bukti. | Typo rutin, atau fan-out/install MCP otomatis setiap fitur. |
| `scientific-critical-thinking` | appraisal bukti terfokus | Klaim kausal observasional, confounder dan risiko bias per outcome. | Referee report seluruh manuskrip, BibTeX atau keputusan pasien. |
| `research-grants` | requirements/critique hibah | Traceability NOFO, critique aims peneliti dan konsistensi budget. | Substantive AI authorship NIH, submission, atau respons panel existing. |
| `break` | explicit-only vendor | Harness data hostile untuk satu komponen UI yang dipilih. | Load test backend atau stress-test otomatis tanpa scope write. |
| `explain-interface` | explicit-only vendor | Jelaskan mekanisme/lapisan efek visual dari bukti. | Clone artefak/executable atau sekadar menyebut nama di kutipan. |
| `interface-review` | explicit-only vendor | Review regresi interface pada diff/PR terpilih. | Review kualitas kode umum: Ponytail/native sesuai intent. |
| `state-machine` | explicit-only vendor | Workbench loading/empty/error existing dengan dummy data. | Mesin state XState atau diagram transisi. |
| `variant` | explicit-only vendor | Variasi satu axis komponen pada halaman nyata. | Tiga situs penuh atau eksperimen A/B statistik. |

Alternatif otomatis tetap satu owner: `unslop`/`better-ui` bukan explicit-only buatan lokal. Kelima flag vendor eksplisit dipertahankan. Tidak ada capture/publish/session helper, hooks, layanan persisten, akun, paid provider atau cloud dari pemilihan skill. Hyperframes lokal dapat mengambil Google Fonts; telemetry mati bukan bukti offline. Elaya, Claude-Mem, gstack, reverse-skill serta subset yang ditolak tetap tidak aktif; lihat laporan keputusan untuk alasan dan prasyarat.

## Katalog incumbent 31 Oktober


| Skill | Aktivasi | Contoh sesuai | Near-miss: jangan memilih skill ini hanya karena kasus tersebut |
|---|---|---|---|
| `caveman` | light Q&A/status | Ringkas status pemasangan dalam dua kalimat. | Jelaskan stack trace ini secara lengkap dengan perintah persis. |
| `code-review` | Spec/Standards eksplisit | Bandingkan branch terhadap main untuk kepatuhan CONTRIBUTING dan issue yang diberikan. | Review PR ini untuk bug dan kompleksitas, bukan kepatuhan spec. |
| `codebase-design` | interface/seam | Persempit interface modul billing dan tentukan seam yang mudah diuji. | Ganti teks tombol Simpan tanpa refactor modul. |
| `computer-use` | GUI fallback | Bantu klik dialog ekspor aplikasi desktop terlihat yang tidak memiliki CLI/API. | Baca konfigurasi proyek melalui filesystem. |
| `context7-docs` | docs library publik/versi | Periksa signature invalidation TanStack Query versi lockfile. | Cari implementasi privat modul perusahaan. |
| `find-skills` | kemampuan installable | Bandingkan skill resmi aksesibilitas untuk dipasang di OMP. | Bagaimana membuat debounce sederhana di JavaScript? |
| `grill-me` | alias explicit-only | /skill:grill-me evaluasi rencana migrasi ini. | Ringkas README yang mengandung teks grill-me sebagai kutipan. |
| `grilling` | proposal baru belum settled | Saya ingin menambah login passkey; uji asumsi dan trade-off-nya sebelum memilih desain. | Setuju rencana yang sudah dibahas dan disetujui tadi, implementasikan scope yang sama. |
| `mcp-builder` | membuat server MCP | Rancang MCP lokal read-only untuk katalog yang sudah disetujui. | Gunakan Context7 existing untuk membaca dokumentasi SDK. |
| `orca-cli` | state/handoff Orca | Serahkan ownership tugas ke child worktree Orca yang saya pilih. | Pecah analisis menjadi dua native task tanpa worktree. |
| `orchestration` | supervisi Orca | Supervisi dua worker Orca dengan DAG dan gate persetujuan sebelum merge. | Serahkan pekerjaan ke agent lain tanpa supervisi lalu selesai. |
| `ponytail` | baseline coding | Sederhanakan implementasi fungsi ini tanpa mengubah perilaku. | Terjemahkan paragraf nonteknis ini tanpa mengubah mode coding. |
| `ponytail-audit` | audit kualitas repo | Audit seluruh package untuk bug, bottleneck dan kode mati; laporkan tanpa mengubah. | Review hanya diff perubahan terakhir, bukan seluruh repo. |
| `ponytail-debt` | on-demand debt | Daftar komentar shortcut: dan ponytail: beserta batas/trigger upgrade-nya. | Shortcut keyboard Ctrl K rusak; cari akar masalah. |
| `ponytail-gain` | on-demand benchmark upstream | Jelaskan hasil benchmark Ponytail yang dipublikasikan dan batas interpretasinya. | Berapa rupiah penghematan repo saya hari ini tanpa data pengukuran? |
| `ponytail-help` | on-demand bantuan | Jelaskan cara memakai level Ponytail yang didukung OMP. | Jelaskan variabel bernama ponytail dalam source program ini. |
| `ponytail-review` | review kualitas perubahan | Review PR ini untuk bug, keamanan, load dan kompleksitas. | Cocokkan diff hanya dengan spec dan CONTRIBUTING. |
| `receiving-code-review` | feedback kode | Reviewer PR meminta menghapus validasi ini; periksa klaimnya sebelum diterapkan. | Saya menerima komentar reviewer jurnal dan butuh roadmap revisi manuskrip. |
| `reverse-engineer-anything` | shipped artifact/runtime | Bandingkan dua ASAR lokal untuk menjelaskan perubahan perilaku. | Jelaskan arsitektur repository source lengkap yang tersedia. |
| `security-audit` | guidance/full terpisah | Tinjau apakah handler yang diberikan membocorkan data lintas tenant, source-only. | Audit routing skill dan kualitas dokumentasinya, bukan audit keamanan. |
| `skill-creator` | buat/evaluasi skill | Evaluasi false positive dan near-miss description skill yang saya buat. | Gunakan skill existing untuk memperbaiki query SQL ini. |
| `supermemory-v5` | memory eksplisit/allowlist | Ingat keputusan proyek allowlisted ini memakai PostgreSQL untuk sesi mendatang. | Ingat urutan tiga angka ini hanya selama percakapan sekarang. |
| `systematic-debugging` | failure tak terduga | Login gagal untuk akun kedua; selidiki akar penyebab sebelum memperbaiki. | Test baru sengaja gagal dalam RED pada loop TDD yang disepakati. |
| `tdd` | test-first/integration intent | Implementasikan aturan diskon test-first pada seam yang sudah disetujui. | Baca dan jelaskan test existing tanpa membuat atau menjalankan test. |
| `verification-before-completion` | gate klaim | Sebelum menyatakan bug selesai, verifikasi skenario yang memang diotorisasi. | Jelaskan konsep matematika sederhana tanpa klaim perbaikan kode. |
| `aws-ami-builder` | Packer EC2 AMI | Tulis template Packer amazon-ebs untuk Ubuntu AMI EC2, jangan build. | Tambahkan resource EC2 biasa pada main.tf. |
| `azure-image-builder` | Packer Azure image | Tulis template Packer azure-arm untuk Azure Compute Gallery, source-only. | Buat resource Azure VM di Terraform, bukan image Packer. |
| `azure-verified-modules` | target AVM | Review modul storage Azure terhadap persyaratan Azure Verified Modules. | Tulis konfigurasi Azure biasa tanpa kebutuhan AVM. |
| `new-terraform-provider` | provider Go baru | Mulai workspace provider Terraform Plugin Framework untuk API Acme, scope sudah disetujui. | Tambahkan resource baru pada provider existing. |
| `provider-actions` | Terraform Go Action | Implementasikan Action purge-cache pada provider Terraform Go existing. | Perbaiki workflow GitHub Actions untuk npm test. |
| `provider-configuration` | provider Configure/auth code | Review unknown guards dan fallback kredensial di Configure provider Terraform. | Konfigurasikan React Context provider untuk tema UI. |
| `provider-docs` | docs Terraform provider | Perbarui schema description dan docs Terraform Registry untuk resource baru. | Tulis README aplikasi web umum. |
| `provider-ephemeral-resources` | Open/Renew/Close | Rancang ephemeral resource Go provider untuk token TTL pendek tanpa koneksi live. | Tambahkan input token biasa pada form login web. |
| `provider-framework-migration` | SDKv2 ke Framework | Migrasikan resource Plugin SDKv2 ke Framework sambil menjaga kompatibilitas state. | Pecah konfigurasi .tf menjadi modul reusable. |
| `provider-resources` | CRUD/data source Go | Implementasikan resource widget dan ImportState di provider Terraform Go existing. | Tulis blok resource aws_s3_bucket dalam main.tf pengguna. |
| `provider-test-patterns` | author Go TestAcc | Tulis skenario update dan ImportStateVerify untuk Go TestAcc widget. | Tulis assertions .tftest.hcl untuk output modul. |
| `push-to-registry` | metadata HCP Packer | Tambahkan blok hcp_packer_registry pada template image Packer. | Push image container ke Docker registry. |
| `refactor-module` | ekstraksi modul Terraform | Ekstrak VPC dari Terraform monolitik dengan rencana moved blocks. | Refactor modul JavaScript untuk form UI. |
| `run-acceptance-tests` | run/diagnose Go TestAcc | Diagnosis mengapa TestAccWidget skip padahal dilaporkan pass, dari output yang diberikan. | Rapikan format variables.tf tanpa menjalankan provider acceptance. |
| `terraform-policy` | tfpolicy | Konversi Sentinel encryption menjadi .policy.hcl dan .policytest.hcl. | Tulis kebijakan privasi website dalam Bahasa Indonesia. |
| `terraform-search-import` | Search/list/import | Susun .tfquery.hcl dan draft import untuk bucket unmanaged, jangan hubungi cloud. | Cari string bucket di repository lokal. |
| `terraform-stacks` | HashiCorp Stacks | Review wiring .tfcomponent.hcl dan .tfdeploy.hcl tanpa upload. | Jelaskan stack trace aplikasi React ini. |
| `terraform-style-guide` | Terraform .tf | Rapikan variables.tf dan required_providers sesuai konvensi proyek. | Rapikan Dockerfile multi-stage. |
| `terraform-test` | module tests .tftest | Tulis plan-mode .tftest.hcl memakai mock provider untuk output modul. | Tulis Go TestAcc dengan ImportStateVerify. |
| `windows-builder` | guest Windows Packer | Tulis provisioning Packer Windows AMI via WinRM, tanpa menjalankan build. | Perbaiki PowerShell di laptop Windows saya, bukan guest image. |
| `ansible-automation` | Ansible role/playbook | Review idempotensi role Ansible Windows service secara offline. | Buat AMI EC2 melalui template Packer. |
| `docker-container-builds` | Dockerfile/context | Optimalkan Dockerfile multi-stage dan .dockerignore secara offline. | Perbaiki readinessProbe di Kubernetes Deployment YAML. |
| `kubernetes-manifest-operations` | Kubernetes YAML/CRD | Review selector dan readiness probe pada Deployment yang diberikan, tanpa cluster. | Optimalkan layer cache Dockerfile. |
| `supabase-postgres-best-practices` | Postgres | Review supplied EXPLAIN dan indeks query PostgreSQL, tanpa koneksi database. | Perbaiki query MySQL yang diberikan. |
| `academic-paper` | authoring/revisi akademik | Susun roadmap revisi dari komentar reviewer jurnal; naskah dan tujuan sudah diberikan. | Rapikan 15 DOI menjadi BibTeX saja tanpa mengubah manuskrip. |
| `academic-paper-reviewer` | review manuskrip | Review metodologi manuskrip akademik ini secara advisory, jangan ubah naskah. | Gunakan komentar reviewer untuk merevisi manuskrip saya. |
| `academic-pipeline` | alur akademik lengkap eksplisit | Jalankan workflow akademik lengkap dari riset sampai finalisasi dengan integrity dan review, checkpoint tetap dijaga. | Tulis abstrak paper ini saja. |
| `deep-research` | sintesis akademik | Sintesis literatur akademik intervensi X dan pisahkan bukti yang bertentangan. | Cari signature SDK Stripe versi lockfile. |
| `sr-screener` | eligibility/screening protocol | Buat aturan eligibility screening dari proposal supplied ini; records belum tersedia. | Rancang research question dan strategi pencarian PROSPERO. |
| `citation-management` | bibliographic metadata | Verifikasi metadata 15 DOI dan rapikan BibTeX tanpa mengubah isi manuskrip. | Buktikan klaim terapi dari studi primer, bukan sekadar metadata. |
| `humanizer` | edit prosa diminta | Rapikan paragraf ini agar alami tanpa mengubah angka, ketidakpastian atau sitasi. | Tulis README teknis baru; saya tidak meminta prose-humanization pass. |
| `agency-accessibility-auditor` | support audit WCAG | Audit keyboard, focus dan pengumuman error checkout terhadap WCAG 2.2 AA. | Buat dashboard terlihat lebih premium tanpa audit aksesibilitas. |
| `agency-api-platform-engineer` | support kontrak API | Nilai breaking changes antara dua OpenAPI spec supplied. | Perbaiki satu label tombol pada UI. |
| `agency-api-tester` | support API tests | Tambahkan 401, 403 dan validation failure cases pada suite API existing. | Cek warna dan spacing halaman statis. |
| `agency-brand-guardian` | support brand incumbent | Bandingkan warna dan copy onboarding dengan brand guide yang disetujui. | Buat SQL index untuk query lambat. |
| `agency-database-reliability-engineer` | support recovery/migrasi | Review lock budget dan rollback rencana migrasi PostgreSQL yang diberikan. | Optimalkan satu SELECT dengan supplied query plan, tanpa tugas recovery. |
| `agency-developer-tooling-engineer` | support CLI/DX | Perbaiki kontrak --json, stdout dan exit code CLI existing. | Jalankan npm test existing tanpa perubahan CLI. |
| `agency-document-generator` | file Office/PDF generik | Buat XLSX dari data dummy supplied beserta format dan chart yang diminta. | Jelaskan tabel ini dalam chat tanpa membuat file. |
| `agency-identity-access-engineer` | support OAuth/SSO/session | Review callback OIDC untuk state, nonce, PKCE dan replay. | Ubah warna tombol login tanpa perubahan auth. |
| `agency-internationalization-engineer` | support ICU/RTL/locale | Perbaiki plural Arab dan overflow RTL dengan stack i18n existing. | Terjemahkan satu paragraf biasa tanpa perubahan kode i18n. |
| `agency-payments-billing-engineer` | support PSP/webhook | Review deduplikasi dan recovery webhook Stripe dari kode supplied. | Rapikan tampilan kartu harga tanpa operasi pembayaran. |
| `agency-performance-benchmarker` | support measured benchmark | Susun eksperimen before/after untuk bottleneck memakai trace supplied; jangan load-test live. | Perbaiki salah eja dalam README. |
| `agency-privacy-engineer` | support PII/consent | Petakan aliran PII dari schema dan kode supplied serta cek opt-out analytics. | Alamat email muncul pada contoh dokumentasi; jangan audit data pribadi. |
| `agency-research-synthesist` | support sintesis teknis | Sintesis ADR, vendor docs dan incident reports supplied untuk trade-off queue. | Cari satu signature SDK dari dokumentasi resmi. |
| `agency-secrets-credential-hygiene-engineer` | support credential lifecycle | Review desain CI untuk mencegah secret masuk bundle dan susun runbook rotasi tanpa menjalankannya. | Jelaskan placeholder API_KEY pada docs tanpa mengakses secret. |
| `agency-security-architect` | support threat model | Buat threat model upload dokumen dari diagram dan kode supplied. | Rapikan spacing card tanpa perubahan trust boundary. |
| `agency-technical-writer` | support developer docs | Perbarui README agar cocok dengan flags dan error CLI existing. | Susun abstrak paper akademik sesuai venue. |
| `agency-ux-researcher` | support riset pengguna | Sintesis lima transkrip usability berizin menjadi pain points dengan locator kutipan. | Kritik visual hierarchy dashboard dari screenshot tanpa studi pengguna. |
| `impeccable` | owner arah UI | Perbaiki hierarchy dan ritme visual dashboard existing sesuai brief yang telah disetujui. | Optimalkan backend SQL tanpa perubahan UI. |
| `e2e` | app-check/project runner | Cek aplikasi lokal memakai Playwright suite existing dan data dummy; pertahankan runner. | Jelaskan file test existing tanpa menjalankan aplikasi atau meminta QA. |
| `webapp-testing` | rendered verification | Verifikasi hasil klik Simpan pada aplikasi lokal terpilih, desktop, mobile dan keyboard. | Review source CSS saja; jangan jalankan browser. |
| `vercel-react-best-practices` | React/Next performance | Perbaiki rerender mahal dan waterfall fetching pada proyek React/Next terbukti. | Optimalkan halaman Vue tanpa React/Next. |
| `fixing-metadata` | metadata HTML | Perbaiki canonical, robots dan Open Graph halaman shareable existing. | Ubah judul heading h1 yang terlihat tanpa mengubah metadata HTML. |
| `web-design-guidelines` | review checklist teknis UI | Review kode UI terhadap Web Interface Guidelines Vercel; bukan visual redesign. | Buat konsep art direction baru tanpa meminta compliance review. |
| `animate` | support implementasi motion | Implementasikan transisi drawer sesuai motion thesis dan token yang disetujui. | Review kode animasi existing saja, jangan implementasi. |
| `animation-performance` | support diagnosis jank | Diagnosis drawer yang dropped frames saat navigasi; identifikasi mekanismenya. | Tentukan nama efek gambar yang morph ke detail, tanpa masalah performa. |
| `find-animation-opportunities` | read-only peluang motion | Cari bagian dashboard yang benar-benar terbantu motion; laporkan saja. | Audit semua animasi existing untuk roadmap perbaikan, bukan mencari seam baru. |
| `emil-design-eng` | on-demand craft reference | Gunakan referensi emil-design-eng untuk menjelaskan detail feedback dan polish komponen existing. | Tentukan art direction produk baru; jangan jadikan Emil desainer utama. |
| `review-animations` | explicit-only motion review | /skill:review-animations tinjau interruption, origin dan reduced-motion diff ini. | Review PR backend database tanpa kode motion. |
| `improve-animations` | explicit audit/roadmap | Audit motion seluruh app dan susun prioritas perbaikan; jangan implementasi dulu. | Tambahkan satu transisi tombol sesuai spesifikasi yang sudah disetujui. |
| `animation-vocabulary` | lookup istilah | Apa istilah efek ketika thumbnail berpindah dan berubah menjadi gambar detail? | Implementasikan drawer yang spesifikasinya sudah lengkap. |
| `fixing-accessibility` | support targeted a11y fix | Perbaiki accessible name tombol dan restore focus dialog ini tanpa redesign. | Audit konformansi WCAG seluruh proses checkout beserta screen reader, bukan sekadar fix kecil. |
| `break-ui` | explicit data/state stress | Stress-test komponen anggota memakai nama panjang, empty, one, banyak baris dan fixture dev-only dummy. | Review source-only layout tanpa membuat fixture atau harness. |
| `mobile-native` | support mobile web/PWA | Perbaiki sticky hover, safe area dan viewport keyboard pada mobile web/PWA ini. | Implementasikan gesture pada React Native/Expo, bukan mobile web. |
| `vercel-composition-patterns` | support React component API | Refactor boolean mode props dan state ownership pada komponen React sesuai versi existing. | Rapikan warna tombol Vue tanpa mengubah API komponen. |
| `gsap-core` | support GSAP tween/core | Implementasikan tween GSAP pada widget vanilla existing sesuai spesifikasi yang sudah disetujui; jangan ganti library. | Tambahkan hover sederhana dengan CSS existing; tidak memakai GSAP atau library baru. |
| `gsap-timeline` | support sequence GSAP | Perbaiki labels dan position parameters pada sequence gsap.timeline existing sesuai urutan yang telah disetujui. | Susun timeline milestone proyek dalam tabel; tidak ada kode animasi. |
| `gsap-react` | support lifecycle GSAP React | Perbaiki cleanup useGSAP dan callback contextSafe pada komponen React existing; periksa versi dan SSR boundary. | Perbaiki tween GSAP pada komponen Vue; tidak memakai React. |
| `motion` | support Motion/CSS best-practices | Perbaiki exit dan layout animation Motion pada proyek React yang sudah memakai motion/react, tanpa migrasi atau dependency baru. | Nama efek ini disebut motion blur; jelaskan istilahnya saja tanpa implementasi library Motion. |
| `domain-modeling` | support istilah/domain/ADR | Cocokkan istilah Order dan Booking serta batas domain dari kode dan ADR supplied; laporkan tanpa menulis file. | Periksa DNS domain example.test; tidak ada pemodelan konsep bisnis atau istilah aplikasi. |
| `to-questionnaire` | explicit-only artefak kuesioner | Siapkan kuesioner untuk CTO tentang keputusan integrasi yang belum saya ketahui dari proposal supplied; tampilkan di chat, jangan implementasi atau membuat file. | Lanjutkan implementasi scope yang sudah saya setujui; jangan membuat kuesioner atau mengulang pertanyaan intake. |

## Precedence dan batas tambahan

Review kualitas bahasa alami memakai Ponytail, `/review` eksplisit tetap native, dan code-review hanya Spec/Standards/gate rilis konkret. Metadata/BibTeX saja memakai citation-management; authoring/revisi, evaluasi manuskrip, eligibility screening dan pipeline akademik lengkap tidak saling memicu otomatis. Agency skills adalah support domain, bukan owner kedua; klasifikasi satu guide paling spesifik pada fixture bukan daftar semua support/izin eksekusi.

Untuk motion: Impeccable menentukan arah/thesis/token, Emil/animate membantu keputusan craft, GSAP/Motion membantu mekanisme. CSS/native yang cukup lebih murah; jangan migrasi library/menambah dependency hanya karena membaca skill. `gsap-react` memerlukan React aktual serta pemeriksaan versi/SSR; `contextSafe` merekam objek GSAP, bukan membatalkan async/timer/fetch/listener. Cleanup tiap sumber tetap wajib. Hanya core/timeline/react GSAP dalam tambahan ini: ScrollTrigger/plugin/related skill lain diperiksa lewat docs resmi/Context7 on-demand jika relevan, bukan dianggap terpasang.

Motion memakai best-practices resmi Motion/plain CSS yang self-contained tanpa MCP; fitur search/generation/editor/audit yang perlu server tidak ikut tersedia. Jangan jalankan motion-ai installer, reka tool, akses premium/gated atau audit proaktif. Domain-modeling otomatis untuk tugas istilah/domain/ADR, tetapi read-only tidak menulis; jangan memaksakan GLOSSARY.md/rename/konvensi baru atas incumbent. To-questionnaire tersembunyi dari model sesuai `disable-model-invocation: true`; permintaan nyata menyiapkan kuesioner atau invocation eksplisit saja yang memilihnya, bukan grilling biasa/kutipan. Penerima dan gap informasi mengikuti konteks supplied, bukan intake ulang. Tidak ada body vendor yang diubah.

## Batas pembuktian

Discovery, slash-command registration, URI resolution dan isi prompt dapat diperiksa secara deterministik melalui runtime OMP asli. Penilaian contoh klasifikasi model merupakan smoke sintetis terhingga, bukan pembuktian eksekusi workflow, izin OS, kualitas desain, WCAG, riset ilmiah atau operasi cloud. Tidak ada izin instalasi aplikasi, MCP, hooks, provider, layanan berbayar atau pembacaan secret dari pemilihan skill.
