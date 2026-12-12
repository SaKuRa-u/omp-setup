
## Security and Threat Model *(mandatory)*

| Asset / boundary | Threat | Mitigation | Verified by |
|---|---|---|---|
| [mis. sesi pengguna] | [mis. pencurian token] | [mis. cookie httpOnly + rotasi] | [test / scanner] |

Checklist: authz di server untuk tiap endpoint, validasi di batas, secret via env/vault, rate limit, log tanpa PII.

## API Contract *(mandatory if feature has an API)*

- **Contract file**: `specs/[###-feature]/contracts/openapi.yaml` (atau TypeSpec)
- **Lint command**: [mis. `npx @redocly/cli lint ...`, harus lulus sebelum tasks]
- Handler dibangun dari kontrak; contract test tanpa drift.

## Design System and Libraries *(mandatory if feature has UI)*

- **Tokens**: `tokens.json` (DTCG) -> CSS vars / Tailwind theme; aturan di `DESIGN.md`
- **Screens -> components**:

| Screen / frame | Components | Library chosen (or "plain CSS" + alasan) |
|---|---|---|
| [frame] | [komponen] | [library hasil pick-ui-library] |

- Dependency baru dinyatakan di sini sebelum diinstal.

## Visual Gates *(mandatory if feature has UI)*

Render 375 / 768 / 1440 via Chrome DevTools MCP, jalankan `ecosystem/taste-pack/gates.md`; typecheck, lint, axe hijau.
