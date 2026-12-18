# Cloudflare Pages에 직접 배포하기

KEIDS의 공개 주소는 [design.keikei.dev](https://design.keikei.dev/)입니다. 문서와 외부 앱용 `/v1/`을 한 번에 배포합니다. GitHub에 코드를 push해도 배포는 시작되지 않습니다.

## 처음 설정할 때

Node.js 22.19 이상에서 프로젝트 루트로 이동합니다. Wrangler가 설치되면 `keikei.dev`를 관리하는 계정으로 로그인합니다.

```sh
npm ci
npx wrangler login --scopes account:read user:read zone:read pages:write
npx wrangler pages project list
```

목록에 KEIDS용 프로젝트가 없을 때만 `npx wrangler pages project create keids --production-branch=main`으로 생성합니다. 같은 이름의 프로젝트가 있다면 용도와 계정을 먼저 확인합니다. [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## 확인하고 배포하기

1. `npm run build`로 정적 파일을 만들고 `npm run preview:pages`로 로컬에서 확인합니다. 문서의 하위 주소를 직접 열고 `/v1/dom.js`와 `/v1/styles.css`의 응답도 확인합니다.
2. `npm run deploy`를 실행합니다. 이 명령은 **현재 작업 디렉터리**를 다시 빌드하고 `dist/`를 `keids` 프로젝트의 프로덕션 브랜치 `main`에 직접 올립니다. 커밋하지 않은 변경도 포함됩니다.
3. Wrangler가 출력한 배포 URL에서 문서 홈, [버튼 예제](../../design-system/components/button.md), [거래내역](../../lab/transactions.md)을 확인합니다. 도메인을 연결한 뒤에는 `design.keikei.dev`에서도 같은 내용을 확인합니다.

| 경로 | 확인할 내용 |
| --- | --- |
| `/`, `/design-system/components/` | 문서와 컴포넌트 카탈로그가 로드됩니다. |
| `/v1/styles.css`, `/v1/dom.js`, `/v1/keids.d.ts` | 다른 출처의 앱에서 읽을 수 있고 다시 사용할 때 캐시를 재검증합니다. |
| `/engineering/infrastructure/github-pages` | 이 문서로 이동합니다. |

`docs/public/_headers`와 `docs/public/_redirects`는 빌드 시 `dist/` 루트로 복사됩니다. [응답 헤더](https://developers.cloudflare.com/pages/configuration/headers/) · [HTTP 캐시 확인하기](../backend/http-caching.md)

대시보드에서 직접 올릴 수도 있습니다. `npm run build` 직후 `dist/` 안의 파일을 압축해 ZIP 최상위에 `index.html`, `_headers`, `_redirects`, `v1/`이 있는지 확인합니다. 같은 Direct Upload 프로젝트에서 프로덕션 배포를 선택하고 ZIP을 업로드합니다.

## 기존 도메인을 처음 연결할 때

먼저 프로젝트의 기본 `*.pages.dev` 주소에서 프로덕션 배포본을 확인합니다. 배포마다 달라지는 미리보기 주소는 DNS에 사용하지 않습니다.

1. Cloudflare의 **Workers & Pages → keids → Custom domains**에서 **Set up a custom domain**을 선택하고 `design.keikei.dev`를 등록합니다.
2. 기존 `design` CNAME을 프로젝트의 기본 `*.pages.dev` 주소로 교체하는 내용을 확인합니다. 대시보드가 제안한 변경을 승인하면 같은 이름으로 레코드를 추가할 필요가 없습니다. 도메인 등록 전에 DNS만 변경하면 연결이 실패할 수 있습니다.
3. 도메인이 **Active**가 되면 HTTPS와 `/v1/` 파일을 확인합니다. 이 과정이 끝날 때까지 기존 사이트를 유지합니다. 이후 같은 프로젝트에 배포할 때는 DNS를 다시 변경할 필요가 없습니다.

[Cloudflare Pages 도메인 연결](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Vite 앱 연동](../frontend/vite.md)
