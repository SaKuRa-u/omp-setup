# bootstrap/components.json

Declarative list of everything the environment needs. `scripts/restore.mjs` reads it; any agent can too.
Facts come only from the source host's evidence (`ecosystem/ACTIVE.md`, `measurements/**/apply/*.json`, `mcp.json`). `evidence` paths are provenance on the source host (not published here since 80ffea8; see commit 5507f09); `restore.mjs` never reads them: pins, URLs and sha256 live in this file.

Top level: `telemetry.userEnv` (User env vars to set), `userPath` (entries appended to the User PATH once),
`verifyPath` (extra PATH dirs used while verifying), `components[]` (array order = install order).
Tokens in strings: `{home}`, `{agent}` = `{home}/.omp/agent`, `{runtime}` = `{agent}/ecosystem/runtime`.

Component fields: `id`, `kind`, `version`, `required` (failure => exit 1), `verified` (false = recipe or check
not confirmed against evidence), `requires` (ids), `install`, `verify`, `telemetry` (`env`/`args`/`config` that keep it
offline), `notes`, `evidence`.

| kind | `install` |
|---|---|
| `prereq` | `winget {id,version,args}` or `download {url,sha256,saveAs}` + `msiexec` |
| `github-release`, `hashicorp-release` | `url`, `sha256`, `archive` (`zip` -> `extractTo`; `file` -> `dest`), optional `copy`, `files`, `shims` (`runtime/bin/<name>.cmd`) |
| `npm-global` | `packages` (`npm i -g --ignore-scripts`), optional `integrity` |
| `npm-prefix` | `dir`, `packages`, `mode`: `ci` (lockfile from payload), `install` (exact + integrity), `pack` (tarball + integrity) |
| `python-venv` | `dir`, `python`, `lock` (`pip --require-hashes --only-binary=:all:`; null = empty venv), `mkdirs` |
| `uv-tool`, `go-install` | `cmd` |
| `payload` | restored by `--only payload`; only verified |
| `vendor-manual`, `oauth-login`, `secret` | `manual` steps (never executed); `secret` also lists `storage` |

`verify` is one of `cmd` (+ `cwd`, `env`, `expect` substring of stdout+stderr), `file` (`path`, optional `sha256`) or `manual`.
A component whose verify passes is skipped; this is what makes `restore.mjs` idempotent. `omp` uses `anyVersion`
(it self-updates): the pin only applies when it is missing.

Secrets are never stored here. The DPAPI bridge `{runtime}/credentials.ps1 -Action prompt|status|get -Provider <name>`
encrypts with the Windows user scope into `{agent}/ecosystem/secrets/<name>.dpapi`; blobs are bound to the user and
machine, so they are re-entered on a new device.
