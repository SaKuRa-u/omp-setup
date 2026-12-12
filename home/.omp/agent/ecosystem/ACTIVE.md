# Versi aktif OMP (sumber tunggal) — 3 Desember 2026

Versi di dokumen lain historis. Bukti: `measurements/omp-audit-20261202/apply/*.json`, `measurements/research-20261202/apply/*.json`. Cek ulang setelah auto-update: `node runtime/post-update-check.mjs` (baseline `measurements/post-update-baseline.json`: 250 skill; MCP publish_or_perish 3, context7 2, semgrep 3, chrome-devtools 33, shadcn 7, terraform 9, better-auth 2, huggingface 3; rea & grafana disabled; uberdesigner & openalex pending-login).

## Model (`config.yml`)
default Opus 5.5 · task Sonnet 5.5 medium · smol/judge Haiku 5.5 · slow/plan Opus 5.5 high · commit @smol · scout @task:low · sonic @smol:low · agen `deep-analyst` @slow. Jalur Codex dihapus.

## Host
OMP 19.4.1 (auto-update on) · Node 24.23.0 · Bun 1.4.5 · Git 2.56.1.windows.1 · gh 2.106.0 · Python 3.14.10 · RTK 1.3.0 · Go (gopls 0.24.0) · uv

## MCP dan runtime (launcher terpin, telemetri off)
| Komponen | Versi | Path / route |
|---|---|---|
| Semgrep MCP | 1.187.0 | `runtime/semgrep/1.187.0` via `mcp.json` (3 tool) |
| Context7 MCP | 4.9.2 | `runtime/context7-mcp.ts` + DPAPI (2 tool) |
| REA | 7.0.0 | npm global `rea-agents`, `rea.mjs mcp` (274 tool); Evidence format 2; **disabled global**, aktifkan per proyek dengan `runtime/rea-project-mcp.json` |
| Chrome DevTools MCP | 1.15.0 | `runtime/chrome-devtools-mcp/1.15.0`; `--no-usage-statistics --no-performance-crux`, `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1` |
| shadcn MCP | 4.23.1 | `runtime/shadcn/4.23.1` (`shadcn mcp`) |
| Terraform MCP | 1.4.1 | `runtime/terraform-mcp-server/1.4.1`; operasi tulis mati (`ENABLE_TF_OPERATIONS` tidak diset) |
| Grafana MCP | 2.4.0 | `runtime/mcp-grafana/2.4.0`; disabled; `--disable-write --usage-stats disabled`; env `GRAFANA_URL`/token diisi saat Grafana ada |
| MCP remote | — | better-auth (tanpa login); huggingface, openalex, uberdesigner: OAuth saat pertama dipakai (uberdesigner akun gratis = pemakaian pribadi; matikan tool tulis/Jobs di setelan HF) |
| Publish or Perish | 1.0.0 | `runtime/publish-or-perish/1.0.0` |
| modern-web-guidance | 1.0.3 | `runtime/modern-web-guidance/1.0.3/modern-web-guidance.cmd` |
| HyperFrames | 0.10.7 | `runtime/hyperframes/0.10.7/hyperframes.cmd` |
| last30days | 4.8.1 | `runtime/last30days/4.8.1` launcher terisolasi |
| Graphify | 0.9.124 | `runtime/graphify/0.9.124/venv` |
| Spec Kit | 1.4.6 (1.5.0 rilis 9 Des, belum dipakai: hanya deprecation PS 5.1) | `runtime/spec-kit/1.4.6/venv`; shim PATH `runtime/bin/specify.cmd`; preset lokal `ecosystem/spec-kit-preset` (`omp-pipeline`); env User `SPECKIT_PYTHON_EXECUTABLE` = venv python |
| Supermemory SDK | 5.1.2 | `runtime/memory.ts` (registry `memory-ids.json`) |
| skills CLI / ctx7 | 1.9.1 / 0.13.1 | `runtime/package.json` |
| Setup E2E proyek | e2e 0.26.0, @e2e-dev/web 0.17.1 | project-local saja |
| Lighthouse | 13.7.0 (npm `latest`, rilis 2 Des 2026) | npm global `lighthouse`, `--ignore-scripts`; browser via `CHROME_PATH` Edge |

## CLI dan LSP (PATH User `runtime/bin`; telemetri off, `CHECKPOINT_DISABLE=1`)
Trivy 0.77.0 · osv-scanner 2.7.1 · gitleaks 8.30.1 · zizmor 1.33.1 (uv tool) · SkillSpector 2.13.8 @d695bf06 (uv tool, Python 3.13; `skillspector scan <dir> --no-llm`) · Terraform 1.17.3 · terraform-ls 0.39.1. LSP npm -g: typescript-language-server 6.1.0 + typescript 6.0.3 (sengaja 6.x: TS 7 tanpa `tsserver.js`), @tailwindcss/language-server 0.16.0, @astrojs/language-server 2.17.3, yaml-language-server 2.0.0, dockerfile-language-server-nodejs 0.15.0. Rollback PATH: `backups/research-apply-20261203/cli-lsp/user-path-before.txt`.

## Konfigurasi OMP (3 Desember)
`RULES.md` (gate inti, ikut ke subagen) · `bash.patterns` 7 prompt + 3 deny · `tools.restrictedFolders` (.ssh, .aws, .kube, .docker, ecosystem/secrets) · `secrets.enabled` · TTSR `rules/ui-slop.md`, `rules/vendor-cmds.md` · agen `design-critic`, `researcher` · command `/ui-audit`, `/thesis-check`, `/infra-plan`, `/cv-review` · advisor `WATCHDOG.yml` (Reviewer @task, agent-end). Cadangan: `backups/research-apply-20261203/`.

## Taste pack
`ecosystem/taste-pack/` (principles, anti-patterns, libraries, gates, sources, corrections, refs). Pipeline proyek: `SKILL-ROUTING.md` bagian teratas.

## Paket skill terpin
ARS 3.24.5 (`sources/ars-74453f85…`) · Impeccable 4.13.0 · Humanizer-ID 2.6.0 · Stack Diagram 0.8.0 · antislop 4.0.1 · seo-* 2.7.1 · Anthropic docx/pdf/xlsx @6e83444 · Trail of Bits @149d7b2 (CC-BY-SA-4.0) · mattpocock @fe3b143d · addyosmani @e997ac5b · Emil @f2a50de0 (11 lama identik + learn-taste, fix-layout-shift, pick-ui-library, prototype, apple-design) · Better Auth skills @20c9e88 (6 skill; repo tanpa LICENSE) · Supabase agent-skills @c9be0e9 (`supabase`, `supabase-postgres-best-practices`) · janestreet socratic-tutor @45a7e47 · RigorPilot ai-research-reproduction @4703664 · security-audit = cloudflare @c1c8a8c (tetap lead). `agency-document-generator` dihapus (cadangan di backups).
ML/DS/AI 10 Des (30 skill, `sources/ml-skills-20261210/PROVENANCE.txt`, lisensi upstream disalin sebagai `LICENSE.upstream*` di tiap folder): K-Dense scientific-agent-skills @06ce43d0 (21, MIT) · jeffallan pandas-pro @14dd644 (MIT) · tondevrel xgboost-lightgbm @6e89d9e (MIT) · mlflow/skills @e62d2b8 (onboarding, evaluation, docs; Apache-2.0) · wshobson rag-implementation, llm-evaluation @31c8c6b (MIT) · mindrally computer-vision-opencv @7682ca7 (Apache-2.0) · affaan-m/ecc pytorch-patterns @4adeee6 (MIT). SkillSpector `--no-llm`: semua temuan HIGH ditriase false positive (batas parse, kata "memory", dokumen kubeconfig, flag `--skip-check`); laporan di `measurements/ml-skills-20261210/`.

## Ditahan / diketahui
- `motion` tetap versi terpasang (keputusan pengguna): upstream menghapus panduan lokal demi MCP jarak jauh.
- Dokumen Office: pengguna memakai Microsoft Word/Excel dan DeckCraft (PPTX); skrip LibreOffice (`soffice`, `recalc.py`, `accept_changes.py`) di docx/xlsx tidak dipakai. Rekalkulasi rumus dilakukan saat file dibuka di Excel.
- Headroom: ditahan atas keputusan pengguna (hindari proxy/telemetri tambahan).
- agent-reach: dicabut 2 Desember atas permintaan pengguna (CLI, browser, sesi login, skill). Cadangan skill: `backups/omp-audit-20261202/agent-reach-removal/`.
