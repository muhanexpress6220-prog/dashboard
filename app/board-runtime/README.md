# STEP 04 local board runtime

This is a separate local-only integration runtime. It does not modify the existing STEP 03 server, its files, or an operating server.

Run from this directory:

```powershell
$env:BOARD_ALLOW_LOCAL_BOOTSTRAP='true'
node scripts/bootstrap-admin.mjs
node server.mjs
```

Open `http://127.0.0.1:4184/dashboard/` or `http://127.0.0.1:4184/board/`.

The bootstrap command creates only a fictional test operator and prints a one-time local invitation URL. It is intentionally blocked unless `BOARD_ALLOW_LOCAL_BOOTSTRAP=true`. The URL is a bearer invitation: possession is not identity verification. No actual invitation or QR is issued by this project.

The local test database is `data/board-test.sqlite`. Reset it with `node scripts/reset-test-db.mjs`; this only deletes the explicit local test database after validating its path.

For a future approved deployment, use the separately selected Node/Next + Nginx + service-manager arrangement and a board-dedicated SQLite database with its own backup/retention plan. Do not reuse this local bootstrap procedure in production.
