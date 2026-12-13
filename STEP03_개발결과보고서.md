# STEP 03 개발 결과보고서

작성일: 2026-12-12  
결과: **완료 — 로컬 HTTP 서버와 실제 Chrome 브라우저에서 독립 실행 검증 완료.** 운영 서버 배포와 소통 보드 구현은 수행하지 않았다.

## 1. 구현 결과

독립 실행 대시보드를 `app/dashboard/`에 구현했다. Claude 계정·`dash.*`·Claude CSS 토큰·외부 CDN 없이 작동하며, D3 `7.9.0` 배포본과 BSD-3-Clause 라이선스를 `app/dashboard/vendor/`에 포함했다. CSV는 상대 경로 `./data/*.csv`로 `fetch`하며, 데이터 로딩·HTTP 실패·필수 열 누락·학기 값 오류를 명시적인 화면 오류로 처리한다.

로컬 URL: `http://127.0.0.1:4173/dashboard/`  
실행: `cd app; npm.cmd run serve`  
종료: 서버 창에서 `Ctrl+C`

## 2. 변경 파일 목록

|경로|용도|
|---|---|
|`app/package.json`, `app/server.js`|Node 내장 모듈 기반 localhost 전용 정적 서버와 명령|
|`app/dashboard/index.html`, `styles.css`, `dashboard.js`|대시보드 UI, 반응형 스타일, Claude 의존성 제거·D3 렌더링|
|`app/dashboard/data/*.csv`|원본 CSV의 동일 복사본|
|`app/dashboard/vendor/d3.v7.9.0.min.js`, `LICENSE-d3.txt`|고정 D3 런타임과 라이선스|
|`app/dashboard/README.md`, `TESTING.md`|실행·데이터 교체·테스트 안내|
|`app/dashboard/tests/*.mjs`, `app/test-tools/playwright-core/`|재현 가능한 논리·실제 Chrome 테스트 도구|
|`app/dashboard/test-evidence/*.png`|데스크톱·모바일·좁은 화면·툴팁·오류 경로 실제 브라우저 증빙|

원본 `1_report_dashboard/`, `2_discussion_board/`, `3_qr/`, `4_report_figures/`, `README_인수인계.md`는 수정하지 않았다.

## 3. Claude 종속성 제거 내역

|기존 의존성|이식 결과|
|---|---|
|`dash.calc` (`1_report_dashboard/index.html:149-179`)|`dashboard.js`의 `calculate()` 순수 계산 함수|
|`dash.data`, `dash.draw` (`185-306`)|`loadCsv()` 상태 처리와 각 `render*()` 함수|
|`dash.colors`·Claude CSS 변수|명시적 색상 상수와 `styles.css` CSS 변수|
|전역 제공 D3|로컬 `vendor/d3.v7.9.0.min.js`|
|Claude 아티팩트 링크|`/board/` 경로. STEP 04 전까지 보드 미구현을 화면에 명시|

## 4. 데이터·계산 비교

|검증 항목|원본 독립 계산|이식본 결과|판정|
|---|---:|---:|---|
|교과목 CSV|51행|51행|일치|
|수업 시연 CSV|14행|14행|일치|
|공통 한계 CSV|14행|14행|일치|
|고유 학과 수|15|15|일치|
|시연 학과 수|14|14|일치|
|현장 연계 학과 수 (`has_field=1`)|7|7|일치|
|평가 개설 학과 수|7|7|일치|
|공통 한계 쟁점 수|14|14|일치|
|유형별 쟁점|시간 4, 사람 3, 연결 5, 외부 제도 2|동일|일치|

계열별 평균(교과교육론/논리및논술/교재연구및지도법/평가)은 수학·과학 `3.5/5.8/4.7/6.5`, 사회과학 `3.3/4.3/3.8/6.0`, 교육·특수·유아·국어·영어 `3.2/3.3/5.4/5.5`로 원본 `sem_idx` 기준 소수 첫째 자리 반올림과 일치한다. 복사 CSV SHA-256은 각 원본과 일치한다.

## 5. 테스트 결과

환경: Windows 로컬, Node `v24.19.0`, Chrome 설치본, `http://127.0.0.1:4173`; 2026-12-12 실행. `npm.cmd run test:logic`, `npm.cmd run test:browser`를 실행했다.

|ID|결과|증빙/실제 결과|
|---|---|---|
|T01 독립 실행|PASS|Claude 런타임 없이 localhost HTTP에서 화면·D3·CSV 로딩|
|T02 데이터|PASS|51/14/14행, CSV SHA-256 원본 일치|
|T03 계산|PASS|상단 비교표 및 `test:logic`|
|T04 차트·표|PASS|KPI, SVG 차트 2종, 평균표, 시연표, 쟁점 카드 14건 확인|
|T05 필터|PASS|전체+3계열 및 4과목 선택 시 점도표·시연 도표/표 갱신|
|T06 툴팁|PASS|마우스 hover 및 점 클릭/키보드 Enter·Space 처리; `test-evidence/tooltip.png`|
|T07 반응형|PASS|1440×900, 390×844, 320×800 자동 검증; `desktop.png`, `mobile.png`, `narrow.png`|
|T08 오류 처리|PASS|`issues.csv` 요청 실패 및 필수 열 누락을 요청 가로채기로 검증; `error-missing.png`, `error-invalid.png`|
|T09 링크|PASS|CTA `href`가 `/board/`, 미구현 상태 고지 확인|
|T10 런타임|PASS|정상 경로 콘솔 오류 및 필수 리소스 요청 실패 0건|
|T11 재실행|PASS|서버 종료 후 `npm.cmd run serve`로 재기동, HTTP 200 확인|
|T12 원본 보존|PASS|완료 후 필수 원본 SHA-256이 작업 전 기록과 동일|

스크린샷은 원본 Claude 화면과의 시각적 동일성을 증명하는 자료가 아니라, 원본 HTML을 기준으로 이식한 화면의 실제 로컬 Chrome 실행 증빙이다.

## 6. 알려진 문제 및 STEP 04 연동 요구사항

- `/board/`는 STEP 04 소통 보드 이식 전까지 404일 수 있다. 링크는 의도적으로 미래 서비스 경로만 가리킨다.
- 현 단계는 정적 CSV 읽기 전용이다. CSV 교체는 배포 절차로 수행하고, 이후 두 테스트를 재실행해야 한다.
- 원본 Claude 아티팩트의 실제 렌더링은 인수인계 당시에도 검증되지 않았으므로 픽셀 단위 동일성은 주장하지 않는다.
- STEP 04에서는 보드 API, DB, 초대·세션·서버측 권한을 구현해야 하며, 이 단계의 `/board/` 경로와 양방향 링크를 실제 서비스로 연결해야 한다.

## 7. 원본 보존 결과

작업 전후 SHA-256 비교에서 기존 자료의 해시는 변하지 않았다. 신규 파일은 모두 `app/`과 본 결과보고서에만 생성했다.
