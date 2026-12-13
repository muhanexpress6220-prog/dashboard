# STEP 05-1 운영 환경 호환성 검증

작성일: 2026-12-13  
상태: **PASS (배포 전 호환성 범위) — Node 22.22.1 Linux 격리 실행 완료. 운영 배포 검증은 STEP 06 범위.**

|항목|결과|
|---|---|
|개발 환경|Windows x64, Node.js 24.19.0|
|운영 조사 기록|Ubuntu 26.04.1, Node.js 22.22.1, Nginx, Next.js 16.3.3|
|바인딩|`server.mjs`는 `127.0.0.1` loopback만 사용|
|DB|Node 내장 `node:sqlite`, `DatabaseSync`, SQLite 파일 DB|
|SQLite 설정|`foreign_keys=ON`, `busy_timeout=5000`, `journal_mode=WAL`|
|경로·인코딩|`path.resolve` 기반 경로 제한, UTF-8 정적 파일/JSON 시드 실행 확인|
|Node 22/Linux|공식 `node:22.22.1-bookworm` Linux amd64 컨테이너에서 API·보안·동시성·백업/복구 테스트 통과|

## 드라이버 판단

로컬 후보는 Node 내장 SQLite다. 공식 `node:22.22.1-bookworm` 컨테이너에서 Node `v22.22.1`, Linux, SQLite `3.51.2` 및 전체 비브라우저 테스트를 실제 실행했다. Node 22은 `node:sqlite`에 **ExperimentalWarning**을 표시한다. 따라서 기능 호환성은 확인됐지만, 운영 드라이버를 최종 확정하기 전에는 실험적 API 변경 위험을 책임자에게 승인받아야 한다. 운영 서버의 기존 Next 프로젝트에는 `better-sqlite3`가 선언되어 있으나, 보드가 이를 공유해서는 안 된다. `better-sqlite3`은 Node 22 ABI용 Linux 네이티브 빌드/배포와 취약점·업데이트 관리가 필요하다.

실행 명령은 다음과 같다.

```powershell
docker run --rm -v "${PWD}:/work" -w /work/app/board-runtime node:22.22.1-bookworm sh -lc "node tests/api-test.mjs && node tests/security-stability-test.mjs && node scripts/backup-test-db.mjs && node scripts/restore-test-backup.mjs"
```

STEP 06 전에는 이 결과와 `better-sqlite3`의 운영 빌드·유지 비용을 비교해 드라이버를 최종 확정한다.
