---
description: Rencana infra plan-only (terraform fmt/validate/plan, trivy config); tanpa apply
argument-hint: "<direktori terraform>"
---

Plan-only untuk: $ARGUMENTS (bila kosong, direktori kerja). Dilarang `terraform apply`, `destroy`, `import`, `state` mutasi, atau perubahan resource apa pun.

1. Baca `ecosystem/POLICY-DOMAINS.md` bagian HashiCorp/infra dan pakai binary terpin dari `ecosystem/ACTIVE.md`.
2. `terraform fmt -check -recursive` (laporkan diff; jangan menulis ulang kecuali diminta), `terraform init -backend=false` bila perlu validasi offline, `terraform validate`.
3. `terraform plan -input=false -out=<file sementara>` hanya bila kredensial/backend sudah ada lewat bridge DPAPI; jika perlu login atau akan menimbulkan biaya, berhenti dan tanya.
4. `trivy config <dir>` (versi terpin) untuk misconfiguration.
5. Laporkan: ringkasan perubahan plan (add/change/destroy dengan nama resource), temuan trivy berurutan menurut keparahan, risiko dan rollback, dan perintah apply yang BELUM dijalankan. Label verified / untested / failed.
