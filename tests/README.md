# Pengujian

Folder ini disiapkan untuk pengujian otomatis. Saat ini verifikasi Phase 1 dilakukan secara manual dan melalui skrip browser headless di luar repository.

## Konvensi

- Buat subfolder hanya ketika sudah ada berkas pengujian.
- `unit/` untuk logika murni: RBAC, validasi, formatter, dan service.
- `integration/` untuk alur yang melibatkan database localStorage dan beberapa service.
- `e2e/` untuk alur pengguna end-to-end di browser.

## Target Awal

1. Unit test untuk `permission-catalog`, `rbac`, dan validator.
2. Integration test untuk CRUD user, role, cabang, program, dan tahun akademik.
3. E2E test untuk login, guard permission, dan persistensi setelah reload.
