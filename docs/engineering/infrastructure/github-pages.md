# GitHub Pages 공개 상태와 로컬 빌드

`design.keikei.dev/`에는 GitHub Pages에서 마지막으로 게시한 VitePress 사이트와 브라우저용 라이브러리가 공개되어 있습니다. `main`에 push할 때 GitHub Actions로 자동 배포하던 방식은 종료했습니다. 다음 호스팅 방식은 정해지지 않았습니다.

## 출력 디렉터리 확인하기

```sh
npm ci
npm run build
npm run preview
```

| 공개 경로 | 로컬 빌드 위치 | 역할 |
| --- | --- | --- |
| `/`, `/design-system/components/`, `/lab/transactions` | `dist/index.html`, `dist/design-system/`, `dist/lab/` | 라이브 미리보기를 포함한 VitePress 문서 |
| `/v1/` | `dist/v1/` | 외부 Vite 앱이 참조하는 `styles.css`, `dom.js`, `keids.d.ts` |
| 예전 `/docs/` 및 해시 주소 | `dist/`의 호환 진입점 | 기존 북마크에서 새 문서 주소로 이동 |

VitePress는 루트 주소에 맞춰 자산 경로를 만들고, 문서에서 문서로 연결할 때는 상대 `.md`를 사용합니다. `npm run docs:build`는 `npm run build`와 같은 전체 빌드를 실행합니다. 로컬 미리보기에서 `cleanUrls`가 적용된 깊은 주소를 직접 열고 새로고침해 파일 해석을 확인합니다. [VitePress 라우팅](https://vitepress.dev/guide/routing) · [VitePress 배포](https://vitepress.dev/guide/deploy)

## 현재 공개본과 로컬 산출물

로컬에서 만든 `dist/`에는 현재 소스가 반영됩니다. GitHub Pages는 브랜치에서 게시할 때도 GitHub Actions를 실행하므로 브랜치 자동 게시도 설정하지 않았습니다. [GitHub Pages 게시 원본 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

로컬 미리보기에서 문서 홈, 컴포넌트 상세, 외부 앱용 파일의 세 주소를 확인합니다. 한 주소만 404라면 먼저 빌드한 파일이 `dist/`의 해당 위치에 있는지 확인합니다. 기존 공개 도메인에 접속되지 않으면 커스텀 도메인의 DNS와 Pages 설정을 확인합니다. [컴포넌트 문서](../../design-system/components/index.md) · [Vite 앱 연동](../frontend/vite.md) · [GitHub Pages 커스텀 도메인](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)
