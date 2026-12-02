# Versi aktif OMP (sumber tunggal) — 2 Desember 2026

Versi di dokumen lain historis. Bukti: `measurements/omp-audit-20261202/apply/*.json`. Cek ulang setelah auto-update: `node runtime/post-update-check.mjs` (baseline `measurements/post-update-baseline.json`: 206 skill; MCP publish_or_perish 3, context7 2, rea 274, semgrep 3).

## Model (`config.yml`)
default Opus 5.5 · task Sonnet 5.5 medium · smol/judge Haiku 5.5 · slow/plan Opus 5.5 high · commit @smol · scout @task:low · sonic @smol:low · agen `deep-analyst` @slow. Jalur Codex dihapus.

## Host
OMP 19.4.1 (auto-update on) · Node 24.23.0 · Bun 1.4.5 · Git 2.56.1.windows.1 · gh 2.106.0 · Python 3.14.10 · RTK 1.3.0

## MCP dan runtime (launcher terpin, telemetri off)
| Komponen | Versi | Path / route |
|---|---|---|
| Semgrep MCP | 1.187.0 | `runtime/semgrep/1.187.0` via `mcp.json` (3 tool) |
| Context7 MCP | 4.9.2 | `runtime/context7-mcp.ts` + DPAPI (2 tool) |
| REA | 7.0.0 | npm global `rea-agents`, `rea.mjs mcp` (274 tool); Evidence format 2 |
| Publish or Perish | 1.0.0 | `runtime/publish-or-perish/1.0.0` |
| modern-web-guidance | 1.0.3 | `runtime/modern-web-guidance/1.0.3/modern-web-guidance.cmd` |
| HyperFrames | 0.10.7 | `runtime/hyperframes/0.10.7/hyperframes.cmd` |
| last30days | 4.8.1 | `runtime/last30days/4.8.1` launcher terisolasi |
| Graphify | 0.9.124 | `runtime/graphify/0.9.124/venv` |
| Spec Kit | 1.4.6 | `runtime/spec-kit/1.4.6/venv` |
| Supermemory SDK | 5.1.2 | `runtime/memory.ts` (registry `memory-ids.json`) |
| skills CLI / ctx7 | 1.9.1 / 0.13.1 | `runtime/package.json` |
| Setup E2E proyek | e2e 0.26.0, @e2e-dev/web 0.17.1 | project-local saja |

## Paket skill terpin
ARS 3.24.5 (`sources/ars-74453f85…`) · Impeccable 4.13.0 · Humanizer-ID 2.6.0 · Stack Diagram 0.8.0 · antislop 4.0.1 · seo-* 2.7.1 · Anthropic docx/pdf/xlsx @6e83444 · Trail of Bits @149d7b2 (CC-BY-SA-4.0) · mattpocock @fe3b143d · addyosmani @e997ac5b.

## Ditahan / diketahui
- `motion` tetap versi terpasang (keputusan pengguna): upstream menghapus panduan lokal demi MCP jarak jauh.
- Dokumen Office: pengguna memakai Microsoft Word/Excel dan DeckCraft (PPTX); skrip LibreOffice (`soffice`, `recalc.py`, `accept_changes.py`) di docx/xlsx tidak dipakai. Rekalkulasi rumus dilakukan saat file dibuka di Excel.
- Headroom: ditahan atas keputusan pengguna (hindari proxy/telemetri tambahan).
- agent-reach: dicabut 2 Desember atas permintaan pengguna (CLI, browser, sesi login, skill). Cadangan skill: `backups/omp-audit-20261202/agent-reach-removal/`.
