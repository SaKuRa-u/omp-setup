
## Abuse Cases *(mandatory)*

<!--
  Untuk setiap FR yang menyentuh data, identitas, uang, atau input pengguna:
  bagaimana fitur ini disalahgunakan? Tulis perilaku yang HARUS ditolak.
-->

- **AC-001** (FR-00X): [mis. pengguna A mengakses data pengguna B lewat ID tebakan -> sistem MUST menolak 403]
- **AC-002** (FR-00X): [mis. input berisi markup/SQL/payload besar -> sistem MUST menolak atau menetralkan]

## E2E Acceptance Stubs *(mandatory)*

<!--
  Tiap Acceptance Scenario dan Abuse Case punya satu stub test e2e (test.fixme / skip) yang
  dibuat sekarang, diaktifkan di fase integrasi. Satu baris per stub.
-->

| Source | Stub (path + nama test) |
|---|---|
| Story 1 / Scenario 1 | `e2e/[feature]/[story-1].spec.ts` - "[judul]" |
| AC-001 | `e2e/[feature]/abuse.spec.ts` - "[judul]" |

## Sign-off

- **Approved by user**: [nama / tanggal, wajib sebelum /speckit.plan]
