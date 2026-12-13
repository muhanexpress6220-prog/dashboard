# STEP 05-4 안정성·복구 검증

환경: 격리 로컬 SQLite DB, Node 24.19.0 / Windows

## 동시성

`node app/board-runtime/tests/security-stability-test.mjs`에서 가상 교수 한 명으로 2, 10, 30개 동시 의견 등록을 실행했다. 각 규모에서 모든 요청이 `201`이었고, 첫 등록 쟁점은 `논의 전`에서 `논의 중`으로만 전환됐다. 30개 동시 동일 초대 수락은 1건 `201`, 29건 `410`이었다. SQLite 잠금 오류·유실·중복은 관찰되지 않았다.

이 결과는 로컬 단일 프로세스 검증이며 운영 SLA나 다중 인스턴스 보장을 의미하지 않는다.

## 백업·복구

정지 상태 테스트 DB에 `wal_checkpoint(TRUNCATE)` 후 `VACUUM INTO`를 사용해 백업했다. WAL 파일만 제외하고 DB 본체를 임의 복사하지 않았다.

```powershell
node app/board-runtime/scripts/backup-test-db.mjs
node app/board-runtime/scripts/restore-test-backup.mjs
```

복구 DB에서 `PRAGMA integrity_check = ok`, `foreign_key_check = 0` 및 테이블 건수를 확인했다. 복구는 별도 `board-test-restored.sqlite`에 수행했다. 복구본을 운영에 사용하기 전에는 모든 `sessions`를 폐기하는 절차가 필요하다. 실제 운영 백업 주기, 암호화, 보존 기간, RTO/RPO, 책임자는 미승인이다.
