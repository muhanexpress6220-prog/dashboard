# STEP 05 통합 테스트 및 보안 검수 결과보고서

작성일: 2026-12-13  
최종 상태: **완료 — 로컬 및 Node 22 Linux 격리 검증 통과. 운영 배포 승인과 운영 전용 검증은 STEP 06으로 보류.**

## 요약

STEP04 런타임을 격리 로컬 DB와 가상 계정으로 재검증했다. 초기 14개 쟁점, 초대 단회 수락, 권한, CSRF/Origin, 입력 검증, XSS 문자열 렌더링, 2/10/30개 동시 의견, 30개 동시 초대 수락, SQLite 백업·별도 복구 무결성 검사를 실행했다. Windows Node 24 및 Linux Node 22.22.1 컨테이너에서 비브라우저 회귀를 수행했고, Chrome에서는 운영자·교수 A·교수 B의 독립 컨텍스트를 검증했다. 운영 서버에는 접속하거나 요청하지 않았고 설정·DB·서비스·DNS·TLS를 변경하지 않았다.

## 변경 이력

|파일|사유|
|---|---|
|`app/board-runtime/server.mjs`|WAL/busy timeout, 운영자 사용자 조회 API 추가|
|`app/board-runtime/board/index.html`, `board.js`|누락된 운영자 상태 변경·초대·재발급 UI 보완|
|`app/board-runtime/tests/security-stability-test.mjs`|만료, 입력, CSRF, 권한, 동시성 재현 테스트|
|`app/board-runtime/scripts/backup-test-db.mjs`, `restore-test-backup.mjs`|일관성 있는 테스트 DB 백업·복구|

원본 데이터와 STEP01~04 보고서, 기존 대시보드/보드 원본은 수정하지 않았다. `STEP05_작업전_SHA256.txt`는 작업 전 기준 목록이다.

## STEP04 검수 재평가

|ID|결과|비고|
|---|---|---|
|T01–T04|PASS|기존 API/브라우저 회귀|
|T05|PASS|격리 DB 만료값, 단회·동시 수락, 재사용·만료 차단|
|T06–T08|PASS (API)|교수/운영자 권한, 감사 기록|
|T09|PASS|경계·열거값·위조 필드·SQL/XSS 문자열|
|T10|PASS|2/10/30개 동시 등록과 30개 동시 수락|
|T11|PASS|검색·필터·스레드·폴링 구현과 공개 UI|
|T12|PARTIAL|로컬 보안 통제와 CSP nonce 초대 수락 통과, TLS·Nginx·전문 침투 검증은 STEP 06|
|T13|PASS|세 화면 크기 보드와 역할별 독립 Chrome 컨텍스트 확인|
|T14|PASS|WAL 체크포인트 후 백업, 별도 복구 DB integrity/FK 확인|
|T15|PASS|STEP03 논리 회귀 및 보호 대상 SHA-256 비교|

## 실행 명령

```powershell
cd C:\Users\1\dev\dashboard\app\board-runtime
node tests\api-test.mjs
node tests\security-stability-test.mjs
node scripts\backup-test-db.mjs
node scripts\restore-test-backup.mjs
node tests\browser-test.mjs
```

## STEP 06 전 차단/승인 사항

1. HTTPS Secure 쿠키, Nginx 로그 토큰 마스킹, 실제 포트 충돌, systemd 계정, 비밀 관리, 운영 백업/복구/RTO/RPO는 STEP 06에서 검증한다.
2. 공개 정보 범위, 보존·삭제 책임자, 운영자 복구 절차와 최종 SQLite 드라이버·백업 정책은 운영 배포 전에 별도 승인해야 한다.

따라서 STEP 06 배포에는 착수하지 않는다.
