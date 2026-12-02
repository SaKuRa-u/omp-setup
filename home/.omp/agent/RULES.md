# Aturan inti (semua agen, termasuk subagen)

- Dilarang `@latest`, `npx skills add -g -y`, `curl | sh`, `iex`/`iwr | iex`; pakai versi/launcher terpin dari `ecosystem/ACTIVE.md`.
- Tanya pengguna dahulu sebelum: `terraform apply/destroy`, `kubectl apply/delete`, `git push`, menghapus data, komputasi berbayar, publikasi, login.
- Secret hanya lewat bridge DPAPI; jangan pernah di argumen tool, log, source, atau output.
- Label setiap hasil: verified, untested, atau failed.
