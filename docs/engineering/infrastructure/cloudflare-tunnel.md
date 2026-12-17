# Cloudflare Tunnel로 가이드 미리보기 공유하기

동료가 다른 기기에서 배포 전 웹 가이드를 확인해야 할 때 로컬 정적 서버를 잠시 공유할 수 있습니다. `cloudflared`는 원본 서버 쪽에서 Cloudflare에 연결합니다. 운영 가이드와 문서는 GitHub Pages에서 배포합니다. [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) · [KEIDS의 Pages 배포](github-pages.md)

## 빌드한 화면만 임시 공유하기

KEIDS를 빌드하고 `dist/`만 루프백 주소에 제공합니다. 아래 예시는 가이드의 해시 주소와 `/v1/` 파일을 미리 보는 데 사용할 수 있습니다.

```sh
npm run build
python3 -m http.server 4186 --bind 127.0.0.1 --directory dist
```

다른 터미널에서 `cloudflared`를 실행한 뒤 출력에 나타나는 임시 주소를 엽니다.

```sh
cloudflared tunnel --url http://127.0.0.1:4186
```

예를 들어 임시 주소 끝에 `/#/lab/transactions`를 붙이면 거래내역 필터를 열 수 있습니다. 연결이 안 되면 터널에 앞서 `http://127.0.0.1:4186/`이 열리는지 확인합니다. 이 단순 정적 서버에서는 문서의 확장자 없는 깊은 주소가 404일 수 있습니다. 문서 링크까지 검증하려면 Pages와 같은 경로 해석을 제공하는 미리보기 환경에서 확인합니다. [Quick Tunnels 설정](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

## 임시 주소의 공유 범위

Quick Tunnel 주소는 URL을 아는 사람이 열 수 있습니다. 공개 가능한 빌드만 제공하고 검토가 끝나면 터널 프로세스를 종료합니다. 접근을 계정별로 제한하거나 같은 주소를 계속 쓰는 미리보기에는 Cloudflare에서 관리하는 터널과 접근 정책을 구성할 수 있습니다. [Cloudflare Zero Trust 연결 문서](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/)
