# GitHub Pages에 가이드와 문서 함께 배포하기

KEIDS는 웹 가이드, 브라우저용 라이브러리, VitePress 문서를 하나의 정적 산출물로 GitHub Pages에 올립니다. 공개 도메인은 `design.keikei.dev`입니다. 가이드는 해시로 화면을 찾고, 문서는 `/docs/` 아래 각 페이지 주소로 열립니다.

## 출력 디렉터리 확인하기

```sh
npm ci
npm run build
```

| 배포 경로 | Pages 아티팩트 안의 위치 | 역할 |
| --- | --- | --- |
| `/`과 `/#/components` 같은 가이드 주소 | `dist/index.html`, `dist/assets/` | TypeScript 웹 가이드와 정적 파일 |
| `/v1/` | `dist/v1/` | 외부 Vite 앱이 참조하는 `styles.css`, `dom.js`, `keids.d.ts` |
| `/docs/` | `dist/docs/` | `npm run docs:build`로 만든 VitePress 문서 |

VitePress는 `base: '/docs/'`에 맞춰 자산 경로를 만듭니다. 문서에서 문서로 갈 때는 상대 `.md` 링크를 사용합니다. `cleanUrls`가 적용된 상태에서는 공개 주소와 새로고침이 모두 작동하는지 확인합니다. 가이드의 해시 경로와 문서 주소의 파일 해석 방식이 다르므로 `/docs/` 첫 화면만 확인하면 깊은 링크의 문제를 놓칠 수 있습니다. [VitePress 라우팅](https://vitepress.dev/guide/routing) · [VitePress 배포](https://vitepress.dev/guide/deploy)

## Actions에서 빌드와 배포 확인하기

`.github/workflows/pages.yml`의 `build`가 의존성을 설치하고 `dist/`를 Pages 아티팩트로 업로드합니다. `deploy`는 빌드가 끝난 뒤 `main`에서 실행되며 Pages 쓰기 권한과 OIDC 토큰 권한을 사용합니다. 저장소의 Pages 게시 원본은 **GitHub Actions**로 두고, 아티팩트의 루트에서 `index.html`, `docs/`, `v1/`을 확인합니다. [GitHub Pages 사용자 지정 워크플로](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

배포가 끝나면 가이드, 문서의 깊은 링크, 외부 앱용 파일의 세 주소를 각각 확인합니다. 한 주소만 404라면 먼저 빌드한 파일이 아티팩트의 해당 위치에 들어갔는지 확인합니다. 도메인 자체에 접속되지 않으면 커스텀 도메인의 DNS와 Pages 설정을 확인합니다. [컴포넌트 가이드](https://design.keikei.dev/#/components) · [Vite 앱 연동](../frontend/vite.md) · [GitHub Pages 커스텀 도메인](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)
