# KEIDS 아키텍처

KEIDS는 디자인 토큰, 브라우저에서 조작할 수 있는 TypeScript 컴포넌트, 웹 가이드, VitePress 문서로 구성됩니다. 가이드와 문서는 같은 도메인에 배포하고, 외부 앱은 필요에 따라 라이브러리만 가져갑니다.

## 소스의 책임

| 위치 | 역할 |
| --- | --- |
| `src/keids/tokens.css`, `src/keids/styles.css` | 역할별 색과 치수, 테마, 컴포넌트 스타일 |
| `src/dom/index.ts` | 버튼, 입력, 선택, 목록 행과 피드백의 공개 DOM API |
| `src/library.ts`, `src/keids/index.ts` | React 소비 앱을 위한 호환 API |
| `src/web/` | 가이드 탐색, 검색, 카탈로그, 패턴 설명과 예제 화면 |
| `src/lab/controls.ts` | 거래내역 실험의 세그먼트, 시트, 하단 액션 |
| `docs/` | 프로젝트 결정, 구현 노트와 변경 이력 |

가이드 진입점 `src/main.ts`는 스타일을 불러오고 `mountGuide()`를 실행합니다. `src/web/navigation.ts`의 목록에서 사이드바와 검색 결과를 만들고, `src/web/app.ts`는 현재 해시에 따라 화면을 그립니다. `#/components/button`과 `#/patterns/filtered-list`는 같은 가이드 HTML의 화면입니다. [버튼 가이드](https://design.keikei.dev/#/components/button) · [필터가 있는 목록](https://design.keikei.dev/#/patterns/filtered-list)

## 컴포넌트와 사용 흐름

`createTextField()`는 입력과 레이블을 연결하며 오류가 바뀔 때 접근성 설명도 갱신합니다. 프로필 예제는 이 API 위에 표시 이름 검증, 저장 중 입력 잠금, 로컬 저장과 실패 안내를 적용합니다. 거래내역에서는 거래 종류가 즉시 적용되고 시트의 월과 정렬은 확정 시 적용됩니다. 이 정책은 예제 화면이 소유하므로 입력과 버튼을 다른 과업에서도 사용할 수 있습니다.

라우트가 바뀌면 가이드는 이전 화면의 `AbortController`를 종료합니다. 이전 화면의 시트와 이벤트를 정리하고 다음 화면의 본문으로 포커스를 옮깁니다. 거래내역 시트를 닫을 때는 시트를 연 버튼으로 돌아가므로, 화면을 떠날 때와 화면 안에서 닫을 때의 포커스 목적지가 각각 분명합니다. [프로필 설정](https://design.keikei.dev/#/examples/profile) · [거래내역 필터](https://design.keikei.dev/#/lab/transactions)

## 빌드 결과와 소비 방식

- `vite.config.ts`는 웹 가이드의 개발 진입점과 파일 직접 열기가 가능한 빌드 진입점을 만듭니다. `dist/index.html`은 상대 주소로 CSS와 스크립트를 불러옵니다.
- `vite.library.config.ts`와 `tsconfig.lib.json`은 `dist-lib/`에 ESM, 타입 선언, CSS를 만듭니다. `scripts/build-browser.mjs`는 DOM 모듈과 CSS를 `dist/v1/`로 복사하고 원격 URL용 타입 선언을 생성합니다.
- VitePress는 `/docs/`용 문서를 `dist/docs/`에 출력합니다. GitHub Pages는 가이드와 라이브러리, 문서가 들어 있는 `dist/`를 올립니다. [Vite 앱 연동](../../engineering/frontend/vite.md) · [GitHub Pages 배포](../../engineering/infrastructure/github-pages.md)

동작을 바꿀 때는 예제 화면에서 결과를 확인한 뒤 필요한 경우 CSS와 공개 API 설명을 함께 고칩니다. 배포 경로나 폴더 구조를 바꿀 때에는 문서 주소, 가이드 해시, `/v1/`의 모듈·타입·CSS 주소를 각각 확인합니다. [v0.1 설계안](KEIDS-v0.1.md) · [변경 이력](changelog.md)
