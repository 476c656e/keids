# KEIDS · Kei Design System

KEIDS v0.1은 `#212225`를 브랜드 기준색으로 쓰는 한국어 웹 디자인 시스템입니다. 웹 가이드는 순수 TypeScript로 DOM을 만들고 Vite로 실행·빌드합니다. 카탈로그의 8개 컴포넌트를 조작하거나, 상세 화면에서 복사 가능한 예제와 사용법을 확인할 수 있습니다. [KEIDS 웹 가이드](https://476c656e.github.io/keids/) · [v0.1 설계안](docs/KEIDS-v0.1.md)

## 가이드 실행

Node.js 22.12 이상에서 프로젝트 루트의 다음 명령을 실행합니다.

~~~sh
npm ci
npm run dev
~~~

개발 서버의 기본 주소는 [KEIDS 로컬 가이드](http://127.0.0.1:5173/)입니다. 소스를 바꾸면 이 화면에 반영됩니다.

첫 화면 패턴 **필터가 있는 목록**은 카탈로그와 거래내역을 예로 들어 즉시 반영과 확인 후 반영의 기준, 취소 시 복귀, 0건일 때의 초기화를 정의합니다. [화면 패턴 가이드](https://476c656e.github.io/keids/#/patterns/filtered-list) · [Markdown 명세](docs/filtered-list.md)

**실험실 · 거래내역 필터**에서는 거래 종류를 전환하거나 시트에서 월과 정렬을 정한 뒤 결과를 확인해 보세요. [거래내역 필터 실험 열기](https://476c656e.github.io/keids/#/lab/transactions)

브라우저에서 파일로 보려면 `npm run build` 후 프로젝트의 `index.html`을 엽니다. 이 파일은 `dist/`에서 최근에 빌드한 JavaScript와 CSS를 불러옵니다. 다른 위치로 옮길 때는 `dist/` 폴더 전체를 복사한 뒤 그 안의 `index.html`을 여세요. 두 방식 모두 개발 서버를 종료한 상태에서 사용할 수 있습니다.

## 다른 TypeScript 프로젝트에서 사용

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

라이브러리는 기본 라이트 토큰을 제공합니다. 어두운 테마는 `<html data-theme="dark">`로 적용합니다. 가이드 앱에서는 사용자의 시스템 설정을 따르거나 라이트·다크 모드를 직접 선택할 수 있습니다. React 프로젝트에서는 선택적 호환 진입점 `keids`에서 `Button`, `ListRow`, `Switch` 등의 컴포넌트를 가져올 수 있습니다.

여러 설정을 모은 폼에는 `data-k-density="compact"`를 지정할 수 있습니다. 뷰포트가 48rem 이상이고 기본 포인터가 정밀하며 호버를 지원하면 기본 버튼과 입력 필드의 최소 높이는 36px입니다. 터치 환경에서는 44px입니다. [프로필 예제](https://476c656e.github.io/keids/#/examples/profile)

## 빌드와 검사

~~~sh
npm run build
npm test
npm run preview -- --port 4186
~~~

- `dist/`에는 파일과 웹 서버에서 모두 열리는 정적 가이드가 생성됩니다. `dist-lib/`에는 DOM 및 React 진입점, 타입 선언, CSS가 생성됩니다.
- 브라우저 검사는 설치된 Chrome 또는 Playwright Chromium을 사용합니다. Chromium 설치 명령은 `npx playwright install chromium`입니다. 별도 실행 파일은 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`로 지정합니다.
- 테스트 서버는 루프백 포트 4197을 사용합니다. 개발 서버와 파일 직접 열기, 키보드, 검색, 테마, 입력 오류와 저장을 확인합니다. 프로필은 카드 너비에 따른 행 정렬, 정밀 포인터·터치별 컨트롤 크기와 스위치 클릭 영역을 검사합니다. 개요·프로필의 라이트와 다크 화면에는 axe 검사를 실행합니다.
- 8종 카탈로그에서는 분류 필터, 배지와 구분선, 카드 푸터, 토스트를 닫고 다시 표시할 때의 키보드 초점, 좁은 화면의 배치를 확인합니다.
