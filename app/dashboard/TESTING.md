# 테스트 실행

로컬 서버를 먼저 실행한 상태에서 별도 PowerShell 창에서 다음을 실행한다.

```powershell
cd app
npm.cmd run test:logic
npm.cmd run test:browser
```

`test:logic`은 원본과 복사본 CSV의 SHA-256, 51/14/14행, KPI, 계열별 평균, 유형별 건수를 검증한다. `test:browser`는 로컬 Chrome(설치 경로: `C:\Program Files\Google\Chrome\Application\chrome.exe`)을 headless로 실행하여 1440×900, 390×844, 320×800 화면, 4개 계열·4개 과목 필터, 툴팁, `/board/` 링크, CSV 누락·필수 열 누락 오류 화면, 정상 경로의 콘솔/필수 요청 오류를 검사한다. 스크린샷은 `test-evidence/`에 저장된다.

테스트 자동화에만 `test-tools/playwright-core` 1.52.0을 사용하며, 대시보드 실행에는 Node.js와 `vendor/d3.v7.9.0.min.js`만 필요하다.
