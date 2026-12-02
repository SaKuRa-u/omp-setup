# Environment revisions: upgrade an existing install to the current omp-setup on OpenAI (ChatGPT) models

**Ringkasan (untuk manusia).** Dokumen ini dibaca oleh agen OMP yang berjalan dengan model ChatGPT (Sol/Astra/Luna) di perangkat Windows yang sudah pernah memasang repo ini versi lama. Agen **memeriksa dulu** kondisi environment, menunjukkan rencana, lalu menaikkan ke versi terbaru dengan routing model OpenAI, tanpa data pribadi pemilik repo. Bagian terakhir berisi prompt siap tempel. Waktu: ±30–60 menit, sebagian besar unduhan.

**For the agent.** Work through phases A → D in order. Each phase ends on a gate; stop at every gate marked **STOP** and wait for the user. Facts about this machine come only from command output you ran in this session; everything else is a pointer to a file you read. Reply to the user in Bahasa Indonesia.

---

## 1. Findings that drive this revision

| # | Finding | Consequence for you |
|---|---|---|
| F1 | Repo history: Oct 21 – Nov 21 snapshots routed models to `openai-codex/*` (Sol/Astra/Luna) with a 82 KB global `AGENTS.md`. Dec 2 switched the owner to Claude, slimmed `AGENTS.md` to ~6 KB and added `ecosystem/ACTIVE.md`. Dec 3 added `RULES.md`, taste pack, 14 skills, 8 MCP servers, CLI/LSP tools and the automated `scripts/restore.mjs`. | Detect which era this machine is in (phase A) before touching anything. |
| F2 | The current payload's `config.yml` routes every role to Anthropic models. | After restore, apply the OpenAI overlay (phase C3) or every request fails. |
| F3 | On Dec 2 the owner's ChatGPT account rejected `gpt-6.2-sol` with `model_not_found`. Availability depends on plan (this user: Pro now, usually Plus). | Smoke-test each model id (phase A, step 7) and pick roles only from models that answered. |
| F4 | Observed GPT behaviour in this environment: long, circular thinking; invented versions/paths; claiming done without checks; doing unrequested work; wrong skill choice; spawning custom subagents on Sol instead of the built-in `scout` (which must run on Luna). | Phase C3 pins efforts and subagent models; phase C5 adds `RULES.md` lines that every agent and subagent receives. |
| F5 | The payload contains the owner's personal integrations: Supermemory extension and policy, `aicenter` provider in `models.yml`, DPAPI secrets (Context7, Scopus, Supermemory, aicenter), Orca extensions. | Strip them (phase C4). This machine uses its own accounts and keys. |
| F6 | `scripts/restore.mjs` overwrites existing files after backing them up to `~/.omp/agent/ecosystem/backups/restore-<timestamp>/`; it never deletes files. | Show the user the overwrite list before `--apply`; local customisations are recoverable from that backup. |

OpenAI guidance used below (Codex docs, Dec 2026): GPT-6.2 Sol for everyday coding/work, GPT-6.2 Astra for demanding multi-system work, Luna for focused repeatable tasks and "start with High" effort; GPT-6 Astra starts at Light/`low`; Medium suits a quick survey, High tracing one cause across systems, Extra High only when several causes interact; keep `AGENTS.md` lean. Sources: <https://learn.chatgpt.com/docs/models>, <https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra>.

---

## 2. Phase A — Detect (read-only)

Run in PowerShell. Change nothing in this phase.

```powershell
omp --version
Test-Path "$HOME\.omp\agent\ecosystem\ACTIVE.md"; if ($?) { Get-Content "$HOME\.omp\agent\ecosystem\ACTIVE.md" -TotalCount 3 }
(Get-Item "$HOME\.omp\agent\AGENTS.md").Length
Select-String -Path "$HOME\.omp\agent\config.yml" -Pattern '^modelRoles:' -Context 0,10
Test-Path "$HOME\.omp\agent\RULES.md", "$HOME\.omp\agent\ecosystem\taste-pack", "$HOME\.omp\agent\ecosystem\runtime\bin"
(Get-ChildItem "$HOME\.omp\agent\skills" -Directory).Count
node -e "console.log(Object.keys(require(process.env.USERPROFILE+'/.omp/agent/mcp.json').mcpServers).join(' '))"
Get-ChildItem "$HOME\.omp\agent\agents", "$HOME\.omp\agent\extensions" -Name
omp models ls openai-codex
```

Step 7 — smoke-test candidate models (one short call each; skip ids absent from `omp models ls`):

```powershell
foreach ($m in 'gpt-6.2-sol','gpt-6.2-astra','gpt-6.1-sol','gpt-6-astra','gpt-6-luna') {
  "$m => " + (omp -p --no-session --no-title --model "openai-codex/$m" --thinking low "Reply with exactly: OK" 2>&1 | Select-Object -Last 1)
}
```

Classify the era:

| Signal | Era |
|---|---|
| No `ACTIVE.md`, `AGENTS.md` > 50 KB, `modelRoles` on `openai-codex/*` | **Nov** (repo ≤ `b90921c`) |
| `ACTIVE.md` present, no `RULES.md`, roles on `anthropic/*` | **Dec 2** (`0660330`) |
| `RULES.md` + `taste-pack` + `runtime/bin` present | **Dec 3+** (current) |

**Gate A.** Done when you can fill this report from outputs above, each value backed by a command you ran:

```text
Era: <Nov | Dec 2 | Dec 3+>   OMP: <version>   Skills: <n>   MCP: <names>
Models answering OK: <ids>     Models failing: <id: error>
Local customisations seen: <agents/extensions/config keys not in the repo, or "none">
```

---

## 3. Phase B — Plan  **STOP**

1. Get the repo: `git -c core.longpaths=true clone https://github.com/SaKuRa-u/omp-setup.git` (or `git pull` in an existing clone). Read `AGENTS.md` and `README.md` in the clone.
2. `node scripts/restore.mjs` (dry run). Record: prereqs status, payload `new / overwrite / unchanged`, components that will install.
3. Show the user: the Gate A report, the overwrite list, the component list, the model roles you propose (C3, filled with models that answered OK), and the strip list (C4). Ask for a yes. Wait.

---

## 4. Phase C — Apply

**C1. Restore payload and tools**, skipping the owner's personal components:

```powershell
node scripts/restore.mjs --apply --skip secret-supermemory,secret-aicenter,secret-scopus,supermemory-runtime-deps
```

Open a new terminal afterwards (PATH changed). A required component that fails: read its `notes` in `bootstrap/components.json`, retry once, then report it as failed; continue with the rest.

**C2. Remove era leftovers** (only those that exist): `~/.omp/agent/agents/astra-analyst.md` (replaced by `deep-analyst.md`); `codexResets` block in `config.yml` only if the user no longer wants auto-redeem protection.

**C3. OpenAI model overlay.** Replace the `modelRoles` block and the two task keys in `~/.omp/agent/config.yml`. Default mapping when all five models answered OK; substitute per the fallback column otherwise.

```yaml
modelRoles:
  default: openai-codex/gpt-6.2-sol:medium     # fallback gpt-6.1-sol:medium
  slow: openai-codex/gpt-6.2-astra:high        # fallback gpt-6-astra:low (OpenAI: GPT-6 Astra starts at low)
  plan: "@slow"
  task: openai-codex/gpt-6.2-sol:low           # fallback gpt-6.1-sol:low
  smol: openai-codex/gpt-6-luna:high           # OpenAI: Luna starts at High
  vision: "@default"
  commit: "@smol"
  judge: openai-codex/gpt-6-luna
  advisor: "@smol"
defaultThinkingLevel: medium
task:
  agentModelOverrides:
    scout: "@smol"
    sonic: "@smol"
    reviewer: "@default:medium"
    security-reviewer: "@slow"
```

Merge, do not duplicate keys: `task:` already exists; keep its other entries (`maxConcurrency`, `showResolvedModelBadge`, …). A fixed `medium` default replaces `auto`, which may resolve as high as `xhigh` (`providers.autoThinkingMaxEffort` default). Astra stays reachable on demand (`/model` or the `slow`/`plan` roles) instead of being the default: it is the main source of long thinking on routine turns.

Then edit the `## Model` line in `~/.omp/agent/ecosystem/ACTIVE.md` to the roles you set.

**C4. Strip the owner's personal integrations.**

- Delete `~/.omp/agent/extensions/supermemory.ts` and `~/.omp/agent/ecosystem/runtime/memory-policy.json`.
- In `~/.omp/agent/AGENTS.md`, delete the `## Memory` section; in `config.yml` add `supermemory-v5` to `skills.ignoredSkills`.
- In `~/.omp/agent/models.yml`, delete the `aicenter` provider (it points at the owner's private endpoint).
- Orca: if `Get-Command orca` finds nothing, delete `extensions/orca-*.ts`.
- MCP accounts: Context7 works keyless at reduced limits or with this user's own free key via `ecosystem/runtime/credentials.ps1`. The `scopus_search` tool of `publish_or_perish` needs an institutional Elsevier key; without one it fails while the Crossref/PubMed/Scholar tools keep working. `/mcp reauth huggingface|openalex|uberdesigner` happens with this user's own accounts, or set those servers `"enabled": false` in `mcp.json`.

**C5. Append to `~/.omp/agent/RULES.md`** (RULES reaches every agent and subagent; keep it short):

```markdown
## OpenAI models

- Delegation: read-only exploration → `scout`; mechanical edits or data collection → `sonic`; review → `reviewer`; implementation slices → `task`. Use these built-in agent types; a custom agent only when the user asks for one.
- Facts about this machine, versions, paths and tool behaviour come from output you ran this session; anything else is tagged [unverified].
- Done means the check ran and its output is shown. Report verified / untested / failed.
- Deliver what was asked. Name extra ideas in one line instead of doing them.
- Pick the skill from `ecosystem/SKILL-ROUTING.md`; read it before acting.
- When the user's premise contradicts the evidence, say so and show the evidence.
- Two failed attempts at the same step: stop, report the blocker and the next option.
```

---

## 5. Phase D — Verify

Done when every line holds, each with its output shown to the user:

1. `node ~/.omp/agent/ecosystem/runtime/post-update-check.mjs` → `status: ok`, or `attention` caused only by `pending-login`/disabled servers and the intentional skill/MCP differences from the owner's baseline (list them).
2. `omp -p --no-session "Reply with your model id"` answers from the `default` role model.
3. A subagent check: `omp -p --no-session "Use one scout subagent to count files in ~/.omp/agent/rules"` → the scout's task result shows the `smol` (Luna) model, not Sol.
4. `Select-String -Path ~/.omp/agent/config.yml,~/.omp/agent/models.yml -Pattern 'anthropic/|aicenter'` → no matches.
5. Remaining manual steps listed for the user: OAuth logins they want, Context7 key (optional), Publish or Perish CLI (optional, academic).

Rollback: copy files back from `~/.omp/agent/ecosystem/backups/restore-<timestamp>/` (same relative paths). PATH changes: `user-env-before.json` in the same folder.

---

## 6. Using the environment afterwards

- Daily work: open a new OMP session and talk normally; skills are chosen by `ecosystem/SKILL-ROUTING.md`. App projects follow the phased pipeline at the top of that file; a human-readable version is `docs/WORKFLOW.md` in the repo.
- UI work: `ecosystem/taste-pack/` + `/ui-audit`. Infra: `/infra-plan` (no apply). Thesis: `/thesis-check`.
- After an OMP auto-update: `node ~/.omp/agent/ecosystem/runtime/post-update-check.mjs`.
- Updating later from the repo: `git pull`, `node scripts/restore.mjs` (dry run), then repeat C1, C3–C5 for the files the dry run says it will overwrite (`config.yml`, `RULES.md`, `AGENTS.md`, `models.yml` are the ones that carry the overlay).
- Effort on demand: routine turns stay on Sol `medium`; switch to Astra (`/model`) for cross-service bugs or research, at `high`; `xhigh` only when several causes interact.

---

## 7. Prompt to paste into a new OMP session

Target: OMP running GPT-6.2 Sol (or the default model chosen in C3). Paste as the first message, from inside the repo clone directory.

```text
Goal:
Upgrade this machine's global OMP environment to the current omp-setup repo, running on OpenAI (ChatGPT) models, without the repo owner's personal integrations.

Context:
The procedure, findings and exact commands are in HANDOFF/environment-revisions.md in this directory. This machine installed an older version of the repo; which one is unknown.

Constraints:
- Follow the phases A → D of that file in order; it is the source of truth for commands and settings.
- Facts about this machine come only from commands you run in this session; mark anything else [unverified].
- Use built-in subagents only: scout for read-only exploration, sonic for mechanical steps. Most steps need no subagent.
- Deliver only what the file specifies; list extra ideas in one line at the end.
- Pinned versions only; no @latest, no piped install scripts.

Actions:
- Authorized: read-only commands, cloning/pulling the repo, the dry run.
- Needs my yes (Gate B): restore --apply and every config edit. Also ask before any login, deletion outside the C2/C4 lists, or paid service.

Done:
Phase D checks 1–4 pass with their outputs shown, and the remaining manual steps are listed.

Output:
At Gate A and Gate B: the report and plan in the file's format, in Bahasa Indonesia. At the end: a short table (step, status verified/untested/failed, evidence) plus the manual steps. Milestones only; no running commentary.
```

Setup note: start this session at `--thinking medium`; raise only if a step genuinely needs deeper analysis.
