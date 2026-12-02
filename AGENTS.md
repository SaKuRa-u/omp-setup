# omp-setup: runbook for agents

This repo is the snapshot and restore kit for one user's global OMP (oh-my-pi) environment on Windows. Any agent (OMP, Claude Code, Codex, ...) that is asked to **restore**, **sync**, or **change** the environment follows the matching section below. Answer the user in Bahasa Indonesia.

## Layout

- `home/` — payload mirrored into the user's home (`~/.omp/agent/**`, `~/.agents/skills/**`, `~/.omp/plugins/**`, `%APPDATA%/rtk/config.toml`). Text only; binaries, venvs, `node_modules`, secrets, sessions and databases are never here.
- `snapshot-manifest.json` — size + SHA-256 of every payload file, exclusions, redactions, versions, update history.
- `bootstrap/components.json` — every external component (prereqs, CLIs, MCP runtimes, LSPs, OAuth logins, DPAPI secrets) with pinned version, install recipe, sha256 and verify command. Schema: `bootstrap/README.md`.
- `scripts/verify-snapshot.mjs` — offline integrity check of `home/` against the manifest.
- `scripts/restore.mjs` — restore onto a machine (dry run by default).
- `scripts/snapshot.mjs` — refresh `home/` + manifest from the live host.
- `HANDOFF/environment-revisions.md` — upgrading an older install on OpenAI (ChatGPT) models: detect, plan, overlay, verify.
- Inside the payload, the environment's own sources of truth: `home/.omp/agent/AGENTS.md` (global rules), `ecosystem/ACTIVE.md` (active versions), `ecosystem/SKILL-ROUTING.md` (skill teams + project pipeline).

## Restore onto a new device

1. Prereqs from official sources: Git (with `core.longpaths=true`), Node 24.x. Then `git -c core.longpaths=true clone https://github.com/SaKuRa-u/omp-setup.git` and `cd omp-setup`.
2. `node scripts/restore.mjs` — dry run. Read the plan it prints: prereqs, payload counts (new / overwrite / unchanged), and a status per component. Show the user the overwrite list and the components that will be installed; get a yes before step 3.
3. `node scripts/restore.mjs --apply`. It verifies the snapshot, copies `home/` into the real home rewriting the source home path (`C:/Users/Indrimeilla-PC`) to the target home, backs up every overwritten file to `~/.omp/agent/ecosystem/backups/restore-<timestamp>/`, installs missing components at pinned versions (sha256-checked), adds tool bin dirs to the User PATH once, and runs `post-update-check.mjs`. Rerunning is safe: verified components are skipped.
4. Open a new terminal (PATH changes), start a new OMP session.
5. Hand the remaining manual steps (printed at the end of step 3) to the user. They are personal and cannot be automated:
   - DPAPI secrets (Context7, Scopus, Supermemory, aicenter) via `ecosystem/runtime/credentials.ps1`; DPAPI blobs from another machine do not decrypt.
   - OAuth MCP logins once per device: `/mcp reauth huggingface`, `/mcp reauth openalex`, `/mcp reauth uberdesigner`.
   - Vendor-manual downloads (Publish or Perish CLI), and `vendor-manual` entries in `components.json`.
6. Done when `node ~/.omp/agent/ecosystem/runtime/post-update-check.mjs` reports `status: ok` (or only `pending-login` for the OAuth servers) and a new OMP session lists the skills.

Useful flags: `--home <dir>` (restore into another dir; registry untouched), `--only payload|tools|post`, `--skip id,id` (`--skip verify` skips the 1-minute integrity check).

## Sync the host into this repo

Run on the source host after the environment changed (new skill, MCP, pin, config):

1. `node scripts/snapshot.mjs --dry-run`, review added/updated/removed.
2. `node scripts/snapshot.mjs`. It fails closed on credential patterns; triage each hit, never weaken the pattern to pass.
3. `node scripts/verify-snapshot.mjs --self-test && node scripts/verify-snapshot.mjs`.
4. Secret scans: `gitleaks dir . --no-banner` (reviewed false positives live in `.gitleaks.toml`) and `trivy fs --scanners secret --quiet .`.
5. When a new external component was added on the host, add its entry to `bootstrap/components.json` (pin, sha256, verify) and confirm `node scripts/restore.mjs` dry run shows it `skipped-ok`.
6. Update `README.md` "Status" only for user-visible changes. Commit with a summary of what changed in the environment.

## Rules

- This repo is public. Secrets, tokens, OAuth state, DPAPI blobs, sessions, databases, personal project data and memory content stay out; the snapshot script and verifier enforce the path rules, you enforce the content.
- Pinned versions only: no `@latest`, no `curl | sh`, no `iwr | iex`, no `npx skills add -g -y`. Every download in `components.json` carries a sha256.
- Edit the environment on the host first, then sync; files under `home/` are generated output of `snapshot.mjs` (the hand-written exceptions are recorded in the manifest `redactions`).
- `ecosystem/sources/` is pinned vendor text: keep it byte-identical. `ecosystem/measurements/` (dated install/audit evidence) stays on the host and is not published, except `post-update-baseline.json`; older evidence lives in git history (commit `5507f09`).
- `git push` and any login/OAuth needs the user's go-ahead in the current conversation.
