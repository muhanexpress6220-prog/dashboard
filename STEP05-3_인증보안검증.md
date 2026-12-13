# STEP 05-3 인증·보안 검증

환경: 격리 로컬 DB, 가상 계정, Node 24.19.0 / Windows  
실행: `node app/board-runtime/tests/security-stability-test.mjs`

|영역|결과|실제 확인|
|---|---|---|
|입력 경계·열거값|PASS|의견 최소/최대, 잘못된 종류, SQL 문자열, XSS 문자열 처리|
|세션 기반 작성자/학과|PASS|요청 본문에 작성자·학과 필드가 없어도 세션 값만 저장|
|권한|PASS|비로그인 `401`, 교수의 관리자 API·상태 변경 `403`|
|CSRF/Origin|PASS|토큰 누락 및 교차 Origin 삭제 요청 `403`|
|초대|PASS|GET은 nonce만 설정, POST 1회 수락, 재사용/만료 `410`, 동시 수락 1건만 `201`|
|응답·경로 노출|PASS|공개 의견 응답에 내부 작성자 ID·세션·토큰 없음; 상위 경로 접근 거부|
|쿠키·헤더|PARTIAL|HttpOnly 세션, SameSite=Strict, no-store, CSP, nosniff, no-referrer 확인. 로컬 HTTP이므로 Secure 쿠키/실제 TLS는 미검증|
|속도 제한|PARTIAL|메모리 기반 IP별 분당 120회 제한을 구현했으나 임계값 초과 부하 검증은 미실행|

초대 확인 화면의 CSP 차단 결함은 요청별 nonce를 적용해 수정했고, 실제 Chrome에서 초대 수락을 재검증했다. XSS 문자열은 저장 후 UI의 `textContent` 경로로 렌더하도록 설계되어 실행되지 않는다. 전문 침투 테스트, HTTPS/Nginx 접근 로그 마스킹 실증은 수행하지 않았으며 STEP 06 전 검증이 필요하다.
