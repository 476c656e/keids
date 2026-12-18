# KEIDS 아키텍처

KEIDS는 디자인 토큰, 브라우저에서 조작할 수 있는 TypeScript 컴포넌트, VitePress 사이트로 구성됩니다. 문서와 예제는 같은 사이트에서 열리고, 외부 앱에는 라이브러리만 연결할 수 있습니다.

## 소스의 책임

| 위치 | 역할 |
| --- | --- |
| `src/keids/tokens.css`, `src/keids/styles.css` | 역할별 색과 치수, 테마, 컴포넌트 스타일 |
| `src/dom/index.ts` | 버튼, 입력, 선택, 목록 행과 피드백의 공개 DOM API |
| `src/library.ts`, `src/keids/index.ts` | React 소비 앱을 위한 호환 API |
| `src/web/` | 파운데이션, 카탈로그, 컴포넌트와 과업의 라이브 예제 |
| `src/lab/controls.ts` | 거래내역 실험의 세그먼트, 시트, 하단 액션 |
| `docs/` | 시작 문서, 컴포넌트 사용법, 화면 패턴, 프로젝트 결정과 변경 이력 |
| `docs/.vitepress/` | 사이트 주소, 사이드바, 검색, 테마와 미리보기 연결 |

VitePress가 Markdown을 공개 경로의 HTML로 빌드합니다. 컴포넌트별 상태와 예제 소스, 화면 패턴의 적용 기준은 각 Markdown 문서에 적습니다. `ComponentPreview`나 `FoundationPreview`가 있는 곳에서는 브라우저에서 해당 DOM 예제를 그립니다. [버튼](../../design-system/components/button.md) · [컬러](../../design-system/foundations/color.md) · [필터가 있는 목록](../../design-system/patterns/filtered-list.md)

## 컴포넌트와 사용 흐름

`createTextField()`는 입력과 레이블을 연결하며 오류가 바뀔 때 접근성 설명도 갱신합니다. 프로필 예제는 이 API 위에 표시 이름 검증, 저장 중 입력 잠금, 로컬 저장과 실패 안내를 적용합니다. 거래내역에서는 거래 종류가 즉시 적용되고 시트의 월과 정렬은 확정 시 적용됩니다. 이 정책은 예제 화면이 소유하므로 입력과 버튼을 다른 과업에서도 사용할 수 있습니다.

미리보기를 떠나면 해당 인스턴스의 `AbortController`를 종료해 이벤트와 대기 중인 작업을 정리합니다. 거래내역 시트를 같은 화면에서 닫을 때는 시트를 연 버튼으로 포커스를 돌려줍니다. [프로필 설정](../../examples/profile.md) · [거래내역 필터](../../lab/transactions.md)

## 빌드 결과와 소비 방식

- VitePress는 사이트를 `dist/`에 출력합니다. `npm run dev`에서 사이트를 편집하고 `npm run preview`로 완성된 빌드의 주소를 확인합니다.
- `vite.library.config.ts`와 `tsconfig.lib.json`은 `dist-lib/`에 ESM, 타입 선언, CSS를 만듭니다. `scripts/build-browser.mjs`는 DOM 모듈과 CSS를 `dist/v1/`로 복사하고 원격 URL용 타입 선언을 생성합니다.
- `npm run build`와 그 별칭인 `npm run docs:build`는 사이트와 라이브러리, 라이선스, 기존 URL용 호환 진입점을 `dist/`에 준비합니다. [Vite 앱 연동](../../engineering/frontend/vite.md)
- `wrangler.jsonc`는 Cloudflare Pages 프로젝트 `keids`와 업로드 대상 `dist/`를 지정합니다. `npm run preview:pages`로 배포 대상 파일을 미리 확인하고 `npm run deploy`로 빌드를 마친 뒤 직접 배포합니다. 공개 주소는 `design.keikei.dev`입니다. [배포 가이드](../../engineering/infrastructure/cloudflare-pages.md)
- `docs/public/_headers`는 외부 앱용 파일의 응답 헤더를 관리합니다. `docs/.vitepress/redirects.ts`는 이전 `/docs/` 및 해시 주소가 대응하는 문서로 이어지게 합니다.

동작을 바꿀 때는 예제 결과와 공개 API 설명을 함께 확인합니다. 문서를 이동할 때에는 기존 링크가 새 주소로 이어지는지 확인합니다. [v0.1 설계안](KEIDS-v0.1.md) · [변경 이력](changelog.md)
