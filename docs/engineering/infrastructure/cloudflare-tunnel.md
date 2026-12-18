# Cloudflare Tunnel로 가이드 미리보기 공유하기

동료가 다른 기기에서 배포 전 문서를 확인해야 할 때 로컬 미리보기를 잠시 공유할 수 있습니다. `cloudflared`는 원본 서버 쪽에서 Cloudflare에 연결합니다. 미리보기를 공유해도 `design.keikei.dev`의 공개본은 그대로 유지됩니다. [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) · [Cloudflare Pages 직접 배포](cloudflare-pages.md)

## 빌드한 화면만 임시 공유하기

KEIDS를 빌드하고 루프백 주소에서 미리보기를 실행합니다. 이 서버에서 문서의 확장자 없는 주소와 `/v1/` 파일을 확인할 수 있습니다.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4186
```

다른 터미널에서 `cloudflared`를 실행한 뒤 출력에 나타나는 임시 주소를 엽니다.

```sh
cloudflared tunnel --url http://127.0.0.1:4186
```

예를 들어 임시 주소 끝에 `/lab/transactions`를 붙이면 거래내역 필터를 열 수 있습니다. 연결이 안 되면 터널에 앞서 `http://127.0.0.1:4186/lab/transactions`가 열리는지 확인합니다. [Quick Tunnels 설정](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

## 임시 주소의 공유 범위

Quick Tunnel 주소는 URL을 아는 사람이 열 수 있습니다. 공개 가능한 빌드만 제공하고 검토가 끝나면 터널 프로세스를 종료합니다. 접근을 계정별로 제한하거나 같은 주소를 계속 쓰는 미리보기에는 Cloudflare에서 관리하는 터널과 접근 정책을 구성할 수 있습니다. [Cloudflare Zero Trust 연결 문서](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/)
