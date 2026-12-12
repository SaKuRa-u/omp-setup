# Workflow proyek app/full stack

Sumber kebenaran untuk agen: bagian "Pipeline proyek" di [`SKILL-ROUTING.md`](../home/.omp/agent/ecosystem/SKILL-ROUTING.md). Dokumen ini adalah penjelasan untuk manusia.

Kamu cukup berbicara biasa ("aku mau bikin app X", "lanjut ke plan fitur login"); agen memilih skill dan menjalankan fase. Setiap fase punya **exit gate** yang bisa gagal. Proyek kecil boleh menggabung fase, tetapi gate-nya tetap dijalankan.

```mermaid
flowchart LR
  P0[0 Setup] --> P1[1 Spec fitur] --> P2[2 Design system] --> P3[3 Layar + library] --> P4[4 Plan + kontrak] --> P5[5 Tasks]
  P5 --> P6[6 UI di stack nyata]
  P5 --> P7[7 API dari kontrak]
  P6 --> P8[8 Integrasi + E2E]
  P7 --> P8
  P8 --> P9[9 Review + rilis]
```

## Struktur file proyek

```
proyek/
├─ AGENTS.md                         # pendek: perintah, aturan, hal yang tak terlihat di repo
├─ .specify/memory/constitution.md   # sekali per proyek: stack, prinsip, aturan keamanan
├─ docs/adr/                         # keputusan arsitektur (0001-pakai-better-auth.md, ...)
├─ design/
│  ├─ tokens.json                    # dari Figma Variables (format DTCG)
│  └─ DESIGN.md                      # aturan visual, larangan, referensi
└─ specs/
   └─ 001-<fitur>/
      ├─ spec.md                     # APA dan KENAPA: acceptance criteria, abuse case
      ├─ plan.md                     # BAGAIMANA
      ├─ research.md                 # alternatif teknis dan alasan memilih
      ├─ data-model.md               # tabel, relasi, index, RLS, migrasi
      ├─ threat-model.md             # ancaman per endpoint dan mitigasinya
      ├─ contracts/openapi.yaml      # kontrak API
      ├─ quickstart.md               # cara menjalankan dan mengetes fitur
      └─ tasks.md                    # task 2–5 menit, tiap task punya check
```

Nama file mengikuti konvensi Spec Kit; `threat-model.md` adalah tambahan pipeline ini.

**Spec Kit berjalan otomatis.** Agen menjalankan `specify init` (integrasi `omp`, preset lokal `omp-pipeline`) saat proyek belum punya `.specify/`, lalu constitution → specify → plan → tasks → analyze → implement → converge tanpa kamu mengetik `/speckit.*`. Agen berhenti hanya untuk sign-off `spec.md`, pertanyaan clarify yang tak terjawab dari konteks, dependency baru, dan permission gate. Preset menambahkan Abuse Cases, E2E stubs, threat model, kontrak API, design system/library, visual gates, dan aturan check per task ke template bawaan.

## Fase dan gate

| Fase | Yang dihasilkan | Gate |
|---|---|---|
| 0 Setup | AGENTS.md, constitution, ADR | Perintah di AGENTS.md jalan |
| 1 Spec | `spec.md` + stub test e2e dari acceptance criteria | Tiap requirement teruji; kamu sign-off |
| 2 Design system | Figma Variables → `tokens.json`, `DESIGN.md`, brief referensi dari taste pack | Token ter-build; nol hex/px mentah |
| 3 Layar + library | Daftar komponen per frame + **shortlist library** (agen yang menawarkan) | Tiap frame punya komponen + library atau alasan CSS biasa cukup |
| 4 Plan + kontrak | `plan.md`, `research.md`, `data-model.md`, `threat-model.md`, `contracts/` | OpenAPI lint lulus; checklist keamanan lengkap |
| 5 Tasks | `tasks.md` | Tiap task punya check pass/fail |
| 6 UI | Route di stack nyata; hero 3 varian lalu dipilih | Gate render: screenshot 375/768/1440, ikon center, hero tidak terpotong (`/ui-audit`) |
| 7 API | Handler dari kontrak + contract test | Contract test hijau; tanpa drift |
| 8 Integrasi | Client tergenerasi, flow Playwright, screenshot vs ekspor Figma | E2E hijau; diff visual dalam ambang |
| 9 Review | PR, Trivy/osv-scanner/gitleaks/zizmor, agen `design-critic` | Tanpa gap spec; scanner bersih; koreksi desain tercatat |

## Plan dan kontrak

`plan.md` berisi konteks teknis (stack + versi), cek constitution, arsitektur fitur, daftar komponen UI + library terpilih, file yang dibuat/diubah, strategi test, risiko dan rollback.

`contracts/openapi.yaml` adalah kesepakatan frontend–backend **sebelum** keduanya dibangun: endpoint, skema request/response, kode error, autentikasi, pagination/rate limit. Frontend menggenerate client bertipe dan bisa memakai mock; backend (Node/Bun, Axum, Chi, FastAPI) diuji dengan contract test. Untuk API internal kecil dalam monorepo TypeScript, kontrak boleh berupa skema bersama (zod/tRPC).

## Figma Variables

Variables adalah fitur Figma untuk menyimpan nilai desain sebagai nama (`color/primary`, `space/4`, `radius/md`). Desain dibuat lewat FigCraft seperti biasa, dengan satu kebiasaan: minta agen membuat dan memakai Variables, bukan nilai lepas. Nilainya diekspor menjadi `design/tokens.json` lalu menjadi CSS variables atau tema Tailwind, sehingga kode memakai nilai yang sama persis dengan desain. Ekspor langsung Variables oleh FigCraft belum diverifikasi; bila tidak bisa, agen membaca Variables lewat FigCraft dan menulis `tokens.json`.

## UI anti-AI-slop

- Taste pack global: `~/.omp/agent/ecosystem/taste-pack/` (prinsip, anti-pattern, library, gate render, sumber). Isi `refs/` dengan screenshot referensimu sendiri; inilah yang paling menentukan selera agen.
- Skill `pick-ui-library`, `prototype`, `learn-taste`, `fix-layout-shift`, `apple-design`.
- MCP `chrome-devtools` untuk melihat render, `shadcn` untuk registry komponen (React Bits, Arc UI free, Magic UI), `uberdesigner` untuk referensi template dan efek teks/gambar (akun gratis = pemakaian pribadi).
- Rules TTSR memberi peringatan saat agen menulis pola slop (gradien ungu, ✨, lorem ipsum, `transition: all`, hex mentah).

## Perintah praktis

| Perintah | Guna |
|---|---|
| `/ui-audit` | Gate render penuh di 3 lebar |
| `/infra-plan` | fmt/validate/plan Terraform + Trivy, tanpa apply |
| `/thesis-check` | Integritas akademik (sitasi, klaim) |
| `/cv-review` | Kritik CV |
