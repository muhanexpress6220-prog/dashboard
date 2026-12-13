# STEP 05-2 통합 기능·브라우저 검증

환경: Chrome headless, 127.0.0.1 loopback, 가상/비로그인 데이터만 사용.

|항목|결과|증빙|
|---|---|---|
|보드 공개 열람·14개 카드|PASS|`app/board-runtime/tests/browser-test.mjs`|
|대시보드↔보드 링크·통합 안내|PASS|동일 브라우저 테스트|
|1440×900 / 390×844 / 320×800 보드|PASS|`app/board-runtime/test-evidence/board-*.png`|
|STEP03 논리 데이터/KPI 회귀|PASS|`app/dashboard/tests/logic-test.mjs`|
|교수·운영자 API 권한 흐름|PASS|`app/board-runtime/tests/api-test.mjs`|
|교수 A/B·운영자 독립 Chrome 컨텍스트의 전체 UI 흐름|PASS|`app/board-runtime/tests/role-browser-test.mjs`, `test-evidence/roles-operator.png`|

결함 수정: 운영자 상태 변경·초대 발급·사용자 재발급 UI가 없던 점을 보완했다. 또한 초대 확인 페이지의 인라인 스크립트가 CSP에 막혀 브라우저에서 수락되지 않는 결함을 발견해, 요청별 CSP nonce로 수정했다. `board.js`는 운영자 세션에서만 해당 UI를 표시하며 서버 API가 독립적으로 권한을 검증한다.
