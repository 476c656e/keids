# Cloudflare Pages에 직접 배포하기

KEIDS는 Cloudflare Pages의 **Direct Upload**로 문서와 외부 앱용 `/v1/` 파일을 함께 게시합니다. `main`에 push해도 사이트는 바뀌지 않습니다. 공개할 때 프로젝트 루트에서 `npm run deploy`를 실행합니다.

| 항목 | 현재 설정 |
| --- | --- |
| 공개 주소 | [design.keikei.dev](https://design.keikei.dev/) |
| 프로젝트 기본 주소 | [keids.pages.dev](https://keids.pages.dev/) |
| 프로젝트와 빌드 경로 | `wrangler.jsonc`의 `name`은 `keids`, `pages_build_output_dir`은 `./dist` |
| 프로덕션 브랜치 | `package.json`의 `deploy` 명령에서 `--branch=main`으로 지정 |

## 처음 사용하는 컴퓨터에서 로그인하기

Node.js 22.19 이상에서 의존성을 설치합니다. 브라우저가 열리면 `keikei.dev`를 관리하는 Cloudflare 계정으로 로그인합니다.

```sh
npm ci
npx wrangler login --scopes account:read user:read zone:read pages:write
npx wrangler pages project list
```

목록에서 `keids`와 연결된 두 도메인을 확인합니다. 프로젝트가 보이지 않으면 `npx wrangler whoami`로 계정을 확인하고 Pages 접근 권한을 점검합니다. [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## 로컬에서 확인하기

```sh
npm run build
npm run preview:pages
```

Wrangler가 출력한 로컬 주소에서 하위 문서로 바로 접속한 뒤 새로고침합니다. `docs/public/_headers`는 빌드할 때 `dist/_headers`로 복사됩니다. 브라우저 개발자 도구의 네트워크 탭에서 `/v1/` 응답을 확인합니다.

| 경로 | 확인할 내용 |
| --- | --- |
| `/`, `/design-system/components/` | 문서와 컴포넌트 카탈로그가 로드됩니다. |
| `/engineering/infrastructure/cloudflare-pages` | 이 문서를 직접 열 수 있습니다. |
| `/v1/styles.css`, `/v1/dom.js`, `/v1/keids.d.ts` | `Access-Control-Allow-Origin: *`와 `Cache-Control: public, no-cache`가 적용됩니다. |

## 프로덕션에 배포하기

**커밋하지 않은 변경도 게시됩니다.** 아래 명령은 현재 작업 디렉터리를 다시 빌드하고, 빌드가 성공하면 `dist/`를 업로드합니다. `--branch=main`은 배포 대상을 지정합니다. 로컬에서 체크아웃한 브랜치는 바뀌지 않습니다.

```sh
npm run deploy
```

Wrangler가 출력한 배포 URL과 `design.keikei.dev`에서 [버튼 예제](../../design-system/components/button.md)와 [거래내역](../../lab/transactions.md)을 확인합니다. 두 주소에서 보이는 내용이 다르면 [HTTP 캐시와 재검증](../backend/http-caching.md)을 참고합니다.

대시보드에서 직접 업로드할 때는 `npm run build` 직후 `dist/`의 **내용물**을 압축합니다. ZIP 최상위에 `index.html`, `_headers`, `v1/`이 있어야 합니다. `keids` 프로젝트의 프로덕션 배포를 선택하고 ZIP을 업로드합니다.

## 도메인 확인하기

`design.keikei.dev`는 이미 연결되어 있습니다. 일반 배포에서는 DNS를 그대로 둡니다. 기본 주소만 열릴 경우 Cloudflare의 **Workers & Pages → keids → Custom domains**에서 `design.keikei.dev`가 **Active**인지, `design` CNAME이 `keids.pages.dev`를 가리키는지 확인합니다.

[Cloudflare Pages 도메인 연결](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Vite 앱 연동](../frontend/vite.md)
