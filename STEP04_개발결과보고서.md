# STEP 04 개발 결과 보고서

작성일: 2026-12-12  
범위: **로컬 테스트 전용 구현·검증. 운영 서버, 운영 DB, 실제 교수 계정, 실제 초대/QR, Nginx와 서비스 설정은 변경하지 않음.**

## 1. 승인 기록과 기술 선택

사용자는 2026-12-12에 제안한 초대 7일, 교수 세션 30일, 운영자 세션 8시간 및 재발급 시 기존 세션 폐기를 포함한 STEP 04 진행안을 승인했다. QR은 초대 URL을 담는 전달 매체이며, 7일은 QR 이미지 자체가 아니라 그 안의 개인 초대 토큰 만료 시간이다.

실제 서버 조사 결과에 따라 Node.js 계열, 기존 HTML/CSS/Vanilla JS, Nginx HTTPS 프록시, 서비스 관리 도구, 보드 전용 SQLite DB라는 구성을 선택했다. 로컬 구현은 외부 패키지 설치 없이 Node 내장 SQLite를 사용했다. 운영 서버의 기존 Next 프로젝트에는 `better-sqlite3` 의존성이 있으므로, STEP 06 승인 시에는 배포 구조와 함께 해당 드라이버/DB 위치를 다시 확정한다. n8n PostgreSQL 및 기존 사이트 데이터베이스는 사용하지 않는다.

로컬 정책은 다음과 같다.

- 공개 화면은 표시명, 학과, 작성 시각, 의견만 표시한다. 내부 사용자 ID·세션·초대 검증값은 응답에 포함하지 않는다.
- 초대 재발급은 같은 사용자 ID에 연결하고 기존 세션을 폐기한다.
- 초기 운영자는 일반 화면에서 만들 수 없고 `BOARD_ALLOW_LOCAL_BOOTSTRAP=true`를 요구하는 로컬 가상 계정 절차로만 생성된다.
- 테스트 DB는 `app/board-runtime/data/board-test.sqlite`이며 테스트 종료 시 초기화할 수 있다. 운영 보존·백업·복구 책임자와 실제 보존 기한은 운영 배포 전 STEP 05/06에서 확정한다.

## 2. 구현 산출물

|위치|내용|
|---|---|
|`app/board-runtime/server.mjs`|127.0.0.1 전용 통합 서버, SQLite 스키마/마이그레이션, 14개 불변 시드, API, 세션·권한·감사 로그, 정적 제공|
|`app/board-runtime/board/`|독립 보드 UI. 공개 조회, 검색·필터, 스레드, 역할별 쓰기 UI, 25초 폴링|
|`app/board-runtime/tests/`|API 권한·초대·상태·감사 검증 및 Chrome 레이아웃·링크 검증|
|`app/board-runtime/scripts/`|명시적 로컬 테스트 DB 초기화와 가상 운영자 부트스트랩|
|`STEP04_원본_SHA256.txt`|작업 전 원본 및 STEP03 산출물 SHA-256 목록|

초기 시드는 원본 `2_discussion_board/seed_issues.json`을 읽어 `seed_key` (`t3-01`~`t3-14`)가 없을 때만 삽입한다. 재실행은 `INSERT OR IGNORE`이므로 기존 상태·내용을 덮어쓰지 않는다. 첫 의견과 `논의 전 → 논의 중` 변경은 `BEGIN IMMEDIATE` 트랜잭션에서 처리하며, 이미 더 진전된 상태를 되돌리지 않는다.

원본 보존을 위해 `app/dashboard/` 및 기존 `app/server.js`는 수정하지 않았다. 통합 실행기는 런타임 응답에서만 기존 대시보드의 “후속 단계” 안내 문구를 현재 보드 이용 안내로 바꾼다.

## 3. 실행 방법

```powershell
cd C:\Users\1\dev\dashboard\app\board-runtime
node server.mjs
```

- 대시보드: `http://127.0.0.1:4184/dashboard/`
- 소통 보드: `http://127.0.0.1:4184/board/`
- 테스트 운영자 가상 초대: `BOARD_ALLOW_LOCAL_BOOTSTRAP=true`를 설정한 뒤 `node scripts/bootstrap-admin.mjs`
- 로컬 DB 초기화: `node scripts/reset-test-db.mjs`

초대 링크·토큰은 출력된 순간에만 다루고 보고서, 캡처, 소스에 기록하지 않는다. 실제 QR 생성·교수 발송은 수행하지 않았다.

## 4. 테스트 결과

|ID|실행 결과|증빙|
|---|---|---|
|T01|PASS — `/dashboard/`·`/board/` 정상 로딩 및 양방향 링크|`app/board-runtime/tests/browser-test.mjs`|
|T02|PASS — 공개 API에서 초기 14건 확인; 재실행 시 `seed_key` 중복 방지 구현|`tests/api-test.mjs`|
|T03|PASS — 비로그인 쓰기 API `401`, 공개 조회 가능|`tests/api-test.mjs`|
|T04|PASS — 초대 GET 확인 후 POST 최초 수락, 재수락 `410`|`tests/api-test.mjs`|
|T05|PARTIAL — 세션 발급·로그아웃·만료 검증 로직·재발급 API 구현. 실제 시간 경과/다기기 브라우저 시나리오는 미실행|API 코드 및 후속 보안 검증 필요|
|T06|PASS — 교수 가상 계정의 의견 작성·본인 삭제 확인|`tests/api-test.mjs`|
|T07|PASS — 교수 상태 변경 `403` 확인|`tests/api-test.mjs`|
|T08|PASS — 운영자 상태 변경·초대 발급·감사 로그 확인|`tests/api-test.mjs`|
|T09|PARTIAL — 서버 allow-list·길이·세션 기반 작성자/학과 검증 구현. 전체 악성 입력 행렬은 미실행|후속 보안 테스트 필요|
|T10|PARTIAL — SQLite 즉시 트랜잭션과 조건부 상태 변경 구현. 동시 요청 부하 테스트는 미실행|후속 동시성 테스트 필요|
|T11|PASS — 필터·검색·스레드·25초 폴링 UI 구현, 공개 화면 렌더 확인|`tests/browser-test.mjs`|
|T12|PARTIAL — CSP, no-referrer, nosniff, SameSite, HttpOnly 세션 쿠키, CSRF/Origin, 속도 제한 구현. 전문 침투 테스트 미실행|STEP 05 이관|
|T13|PASS — Chrome headless 1440×900, 390×844, 320×800 확인|`app/board-runtime/test-evidence/board-*.png`|
|T14|PARTIAL — 파일 기반 SQLite이므로 재시작 보존 구조. 실제 백업·복구 리허설은 미실행|STEP 05/06 이관|
|T15|PASS — STEP03 논리 테스트 및 기록한 SHA-256 비교 통과|`STEP04_원본_SHA256.txt`, `app/dashboard/tests/logic-test.mjs`|

실행한 명령:

```powershell
node tests/api-test.mjs
node tests/browser-test.mjs
node ..\dashboard\tests\logic-test.mjs
```

## 5. STEP 05 인계 사항

완료 선언은 로컬 구현 범위에 한정한다. 운영 HTTPS에서의 `Secure` 쿠키, 실제 Nginx 프록시, 서비스 계정, 서버 비밀 관리, SQLite 백업·복구 리허설, 보존/삭제 책임자, 다기기·만료·동시성·침투 테스트는 STEP 05/06 승인 후 수행한다. 실제 교수 초대 QR의 생성·발송과 외부 공개는 STEP 07 승인 전까지 금지한다.
