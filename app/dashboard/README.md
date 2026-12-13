# 로컬 실행 안내

Node.js 20 이상이 필요합니다. 외부 패키지는 런타임에 설치하지 않으며 D3 7.9.0과 BSD-3-Clause 라이선스는 `vendor/`에 포함되어 있습니다.

작업 폴더에서 실행합니다.

```powershell
cd app
npm.cmd run serve
```

브라우저에서 `http://127.0.0.1:4173/dashboard/`를 엽니다. 서버는 localhost에만 바인딩하며 종료는 실행 창에서 `Ctrl+C`입니다. 재실행도 같은 명령을 사용합니다.

구조는 `dashboard/index.html`(화면), `styles.css`, `dashboard.js`, `data/*.csv`, `vendor/d3.v7.9.0.min.js`, `vendor/LICENSE-d3.txt`다. 데이터 교체 시 원본 CSV 헤더·UTF-8·분류를 보존한 파일만 `data/`에 배포하고, 이후 KPI·차트 회귀 테스트를 실행한다. `/board/` 링크는 후속 STEP 04 소통 보드 경로이며 이 단계에서는 구현되어 있지 않다.
