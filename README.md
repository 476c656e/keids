# KEIDS · Kei Design System

KEIDS는 `#212225`를 기준색으로 쓰는 한국어 웹 디자인 시스템입니다. VitePress 사이트에서 컴포넌트를 직접 조작하고 사용 코드, 설계 원칙, 기술 노트를 함께 확인할 수 있습니다. [KEIDS Docs](https://design.keikei.dev/) · [컴포넌트 카탈로그](https://design.keikei.dev/design-system/components/) · [문서 작성법](https://design.keikei.dev/projects/keids/writing)

## 로컬에서 실행하기

Node.js 22.19 이상에서 프로젝트 루트의 다음 명령을 실행합니다.

~~~sh
npm ci
npm run dev
~~~

[로컬 문서 홈](http://127.0.0.1:5173/)에서 색상 토큰을 복사하고, 컴포넌트 8종과 실제 화면 예제를 조작할 수 있습니다. 빌드 결과를 확인할 때는 `npm run build` 후 `npm run preview`로 정적 사이트를 엽니다.

- [필터가 있는 목록](https://design.keikei.dev/design-system/patterns/filtered-list)에서 조건 적용·취소·빈 결과 처리 기준을 읽고 Markdown 명세를 내려받습니다.
- [거래내역 필터](https://design.keikei.dev/lab/transactions)에서 거래 종류를 전환하거나 시트에서 월과 정렬을 고르고 결과를 확인합니다.

## Markdown 문서 작성

주제에 맞는 디렉터리에 `.md` 파일과 `# 제목`을 추가하세요. 문서 경로가 공개 URL이 되고, 빌드 시 제목과 본문이 메뉴와 검색에 반영됩니다. 예를 들어 `docs/engineering/rust/ownership.md`는 [Rust의 소유권과 빌림](https://design.keikei.dev/engineering/rust/ownership)으로 열립니다.

- `docs/design-system/`에는 설계 원칙과 기초 규칙, 컴포넌트와 화면 패턴을 둡니다. 개별 Markdown 문서에 사용법, 상태, 코드와 조작 예제를 함께 둡니다.
- `docs/engineering/`에는 개발 방법을, `docs/projects/`에는 프로젝트별 설계와 변경 이력을 둡니다.
- `docs/examples/`와 `docs/lab/`에는 실제 화면에서 동작을 확인하는 예제를 둡니다.
- `docs/public/images/`에는 문서 이미지를 보관합니다. 미리보기는 Markdown에 `<ComponentPreview name="button" />`을 넣어 기존 DOM 예제를 사용합니다.

`npm run docs:build`와 `npm run build`는 모두 문서와 브라우저 라이브러리를 함께 빌드합니다. [작성 예제와 검증 방법](https://design.keikei.dev/projects/keids/writing)

## 다른 TypeScript + Vite 앱에서 사용

### 공개 URL로 불러오기

외부 앱이 실행될 때 KEIDS의 CSS와 DOM 모듈을 불러옵니다. 처음 연결한 뒤에는 같은 `/v1/` 주소에 배포한 디자인과 호환되는 동작 변경을 앱 재빌드 없이 받을 수 있습니다.

1. 앱의 `index.html`에서 `<head>`에 다음 링크를 한 번 추가합니다.

   ~~~html
   <link rel="stylesheet" href="https://design.keikei.dev/v1/styles.css">
   ~~~

2. [타입 선언 파일](https://design.keikei.dev/v1/keids.d.ts)을 앱의 `src/keids.d.ts`로 저장합니다. 이 파일이 앱의 TypeScript 검사 대상에 포함되어야 합니다.
3. `src/main.ts`에서 필요한 컴포넌트를 가져옵니다. 각 컴포넌트의 **코드 예제 → 공개 URL**에서 전체 사용 예제를 복사할 수 있습니다. [버튼 예제](https://design.keikei.dev/design-system/components/button)

   ~~~ts
   import { createButton } from 'https://design.keikei.dev/v1/dom.js';

   const save = createButton({ label: '저장' });
   document.querySelector('#app')?.append(save);
   ~~~

기존 패키지 앱에서 **디자인만** 자동으로 받으려면 `import 'keids/styles.css'`를 1번의 링크로 교체합니다. 이 경우 컴포넌트 코드와 타입은 설치한 패키지를 사용합니다. 동일한 스타일을 두 번 불러오면 나중에 적용된 규칙이 앞선 규칙을 덮어쓸 수 있습니다.

브라우저는 다음 방문이나 새로고침 때 `/v1/` 파일의 변경 여부를 서버에 확인합니다. 이미 열린 화면은 새로고침하면 갱신됩니다. 새 API를 사용하려면 타입 선언도 새로 받고 앱 코드를 빌드합니다.

### 로컬 패키지로 설치하기

이 프로젝트에서 아래 두 명령을 실행하면 설치 가능한 로컬 패키지가 만들어집니다.

~~~sh
npm run build:lib
npm pack
~~~

사용할 프로젝트에서 생성한 `keids-0.1.0.tgz`를 `npm install <파일 경로>`로 설치합니다. DOM 컴포넌트는 `keids/dom`에서 가져옵니다. Vite처럼 CSS 가져오기를 처리하는 번들러에서는 앱 진입점에서 스타일을 한 번 불러옵니다.

~~~ts
import { createListRow, createSwitch } from 'keids/dom';
import 'keids/styles.css';

const email = createSwitch({ label: '이메일 알림', hideLabel: true, checked: true });
const row = createListRow({
  title: '이메일 알림',
  description: '계정에 관한 소식을 이메일로 받아요.',
  trailing: email.element,
});
document.body.append(row);
~~~

라이브러리는 기본 라이트 토큰을 제공합니다. 어두운 테마는 `<html data-theme="dark">`로 적용합니다. 문서 사이트에서는 사용자의 시스템 설정을 따르거나 라이트·다크 모드를 직접 선택할 수 있습니다. React 프로젝트에서는 선택적 호환 진입점 `keids`에서 `Button`, `ListRow`, `Switch` 등의 컴포넌트를 가져올 수 있습니다.

여러 설정을 모은 폼에는 `data-k-density="compact"`를 지정할 수 있습니다. 뷰포트가 48rem 이상이고 기본 포인터가 정밀하며 호버를 지원하면 기본 버튼과 입력 필드의 최소 높이는 36px입니다. 터치 환경에서는 44px입니다. [프로필 예제](https://design.keikei.dev/examples/profile)

## Cloudflare Pages에 직접 배포

문서와 `/v1/` 파일은 Cloudflare Pages의 `keids` 프로젝트에서 함께 제공합니다. [design.keikei.dev](https://design.keikei.dev/)와 [keids.pages.dev](https://keids.pages.dev/)는 같은 배포본을 가리킵니다. `main`에 push해도 자동 배포되지 않습니다.

처음 사용하는 컴퓨터에서는 `npm ci` 후 Wrangler에 로그인합니다.

~~~sh
npx wrangler login --scopes account:read user:read zone:read pages:write
~~~

`npm run build` 후 `npm run preview:pages`로 Cloudflare Pages의 응답 헤더와 문서 경로를 확인합니다. 게시할 때는 **`npm run deploy`**를 실행합니다. 이 명령은 커밋하지 않은 변경까지 포함해 다시 빌드한 뒤 `wrangler.jsonc`에 지정한 `dist/`를 프로덕션 브랜치 `main`에 업로드합니다. [배포 및 확인 방법](https://design.keikei.dev/engineering/infrastructure/cloudflare-pages)

## 빌드와 검사

~~~sh
npm run build
npm test
npm run preview -- --port 4186
~~~

- `npm run build`는 `dist/`에 정적 문서와 라이선스를, `dist/v1/`에 외부 앱용 `styles.css`, `dom.js`, `keids.d.ts`를 만듭니다. `npm pack`은 라이브러리용 `dist-lib/`와 패키지 메타데이터, README, 라이선스를 포함합니다.
- 브라우저 검사는 설치된 Chrome 또는 Playwright Chromium을 사용합니다. Chromium 설치 명령은 `npx playwright install chromium`입니다. 별도 실행 파일은 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`로 지정합니다.
- 테스트 서버는 루프백 포트 4197을 사용합니다. 기존 해시 링크와 `/docs/` 주소의 이동, 키보드, 검색, 테마, 입력 오류와 저장을 확인합니다. 프로필은 카드 너비에 따른 행 정렬, 정밀 포인터·터치별 컨트롤 크기와 스위치 클릭 영역을 검사합니다. 개요·프로필의 라이트와 다크 화면에는 axe 검사를 실행합니다.
- 8종 카탈로그에서는 분류 필터, 배지와 구분선, 카드 푸터, 토스트를 닫고 다시 표시할 때의 키보드 초점, 좁은 화면의 배치를 확인합니다.
