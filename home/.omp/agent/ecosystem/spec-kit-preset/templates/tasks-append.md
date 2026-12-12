
## Task Rules (OMP)

- Tiap task: 2-5 menit, menyebut file persis dan satu **Check** yang bisa pass/fail (perintah + hasil yang diharapkan).
- Format: `- [ ] T0XX [P?] [Story] Aksi di path/file.ext | Check: <perintah> -> <hasil>`
- Task UI wajib memakai token dari `tokens.json` (tanpa hex/px mentah); task API wajib punya contract test.
- Stub e2e dari spec diaktifkan pada task integrasi, bukan dihapus.
