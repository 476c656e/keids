# GitHub Pages에 가이드와 문서 함께 배포하기

KEIDS는 VitePress 사이트와 브라우저용 라이브러리를 하나의 정적 산출물로 GitHub Pages에 올립니다. `design.keikei.dev/`가 문서의 시작 주소이며, 컴포넌트와 패턴, 실험은 각각의 문서 경로에서 열립니다.

## 출력 디렉터리 확인하기

```sh
npm ci
npm run build
```

| 배포 경로 | Pages 아티팩트 안의 위치 | 역할 |
| --- | --- | --- |
| `/`, `/design-system/components/`, `/lab/transactions` | `dist/index.html`, `dist/design-system/`, `dist/lab/` | 라이브 미리보기를 포함한 VitePress 문서 |
| `/v1/` | `dist/v1/` | 외부 Vite 앱이 참조하는 `styles.css`, `dom.js`, `keids.d.ts` |
| 예전 `/docs/` 및 해시 주소 | `dist/`의 호환 진입점 | 기존 북마크에서 새 문서 주소로 이동 |

VitePress는 루트 주소에 맞춰 자산 경로를 만들고, 문서에서 문서로 연결할 때는 상대 `.md`를 사용합니다. `npm run docs:build`는 `npm run build`와 같은 전체 빌드를 실행합니다. `cleanUrls`가 적용된 깊은 문서 주소를 직접 열고 새로고침해 파일 해석을 확인합니다. [VitePress 라우팅](https://vitepress.dev/guide/routing) · [VitePress 배포](https://vitepress.dev/guide/deploy)

## Actions에서 빌드와 배포 확인하기

`.github/workflows/pages.yml`의 `build`가 의존성을 설치하고 `dist/`를 Pages 아티팩트로 업로드합니다. `deploy`는 빌드가 끝난 뒤 `main`에서 실행되며 Pages 쓰기 권한과 OIDC 토큰 권한을 사용합니다. 저장소의 Pages 게시 원본은 **GitHub Actions**로 두고, 아티팩트의 루트에서 `index.html`, `design-system/`, `v1/`을 확인합니다. [GitHub Pages 사용자 지정 워크플로](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

배포가 끝나면 문서 홈, 컴포넌트 상세, 외부 앱용 파일의 세 주소를 각각 확인합니다. 한 주소만 404라면 먼저 빌드한 파일이 아티팩트의 해당 위치에 들어갔는지 확인합니다. 도메인 자체에 접속되지 않으면 커스텀 도메인의 DNS와 Pages 설정을 확인합니다. [컴포넌트 문서](../../design-system/components/index.md) · [Vite 앱 연동](../frontend/vite.md) · [GitHub Pages 커스텀 도메인](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)
