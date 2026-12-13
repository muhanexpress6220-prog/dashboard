# STEP 05-5 독립 서비스 배포 설계 (미적용)

운영 변경은 하지 않았다. STEP 06 승인 후에만 다음 구조를 검토한다.

```text
Nginx HTTPS
  /dashboard/  -> board service (loopback candidate 4184)
  /board/      -> board service
  /api/        -> board service
  /invite/     -> board service
기존 /         -> Next.js 127.0.0.1:3000
```

- 전용 비특권 systemd 계정·전용 앱 경로·전용 SQLite 데이터/백업 경로를 사용한다.
- 서비스는 loopback만 바인딩하고 Nginx만 외부 TLS를 종단한다.
- 쿠키 이름과 Path/Domain, `X-Forwarded-*` 신뢰 경계, HTTPS Origin, `/invite/` 로그 토큰 마스킹을 사전 검토한다.
- 운영 배포물에는 테스트 DB, 가상 계정, bootstrap 스크립트, 테스트 백업을 포함하지 않는다.
- 배포 전 백업, `nginx -t`, 포트 충돌 확인, HTTPS smoke test, 롤백 책임자는 STEP 06 승인 항목이다.
