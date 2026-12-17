# Vite 앱에 KEIDS 연결하기

`design.keikei.dev/v1/`은 브라우저가 직접 읽는 KEIDS의 공개 배포 경로입니다. 연결해 두면 배포 경로를 그대로 사용하는 앱에서 호환되는 CSS와 DOM 코드 변경을 다음 로드부터 받을 수 있습니다. 팀에서 화면을 재현할 때마다 같은 버전이 필요하면 패키지 설치 방식을 사용합니다.

## 배포 경로에 한 번 연결하기

Vite 앱의 `index.html`에서 `<head>`에 스타일을 한 번 추가합니다.

```html
<link rel="stylesheet" href="https://design.keikei.dev/v1/styles.css">
```

[keids.d.ts](https://design.keikei.dev/v1/keids.d.ts)를 앱의 `src/keids.d.ts`에 저장하고 `tsconfig.json`의 검사 대상에 포함합니다. 선언 파일은 URL과 함수의 타입을 연결합니다. CSS 링크나 선언 파일을 컴포넌트별로 추가할 필요는 없습니다.

```ts
import { createButton } from 'https://design.keikei.dev/v1/dom.js';

const button = createButton({
  label: '저장',
  onClick: () => console.log('저장 요청'),
});
document.querySelector('#app')?.append(button);
```

컴포넌트 상세의 **코드 예제 → GitHub Pages**에서 해당 컴포넌트의 URL 가져오기 예제를 복사할 수 있습니다. 패키지 사용 앱에서 스타일만 이 경로로 받고 싶으면 기존 `import 'keids/styles.css'`를 위 링크로 교체합니다. [버튼 사용 예제](https://design.keikei.dev/#/components/button)

## 타입과 캐시 확인하기

- `TS2307`이 발생하면 `src/keids.d.ts`가 검사 대상에 들어 있는지와 `declare module`의 URL이 `import` 주소와 정확히 같은지 확인합니다.
- 새로고침 뒤에도 이전 디자인이 보이면 개발자 도구의 Network에서 `styles.css`와 `dom.js`의 응답 상태와 캐시 헤더를 확인합니다. 이미 열린 페이지의 모듈은 배포만으로 교체되지 않습니다.
- 새 API를 도입할 때는 선언 파일도 갱신하고 소비 앱을 다시 검사합니다. 브라우저 모듈과 타입 선언의 배포는 각각 런타임과 타입 검사에 영향을 줍니다. [HTTP 캐시 확인하기](../backend/http-caching.md)

## 일정한 버전으로 설치하기

KEIDS 저장소에서 `npm ci`, `npm run build:lib`, `npm pack`을 실행합니다. 소비 앱에서 생성한 `keids-0.1.0.tgz`를 `npm install --save-exact <파일 경로>`로 설치하고 잠금 파일을 함께 관리합니다. 빌드 환경에서도 같은 파일에 접근할 수 있어야 합니다.

```ts
import { createButton } from 'keids/dom';
import 'keids/styles.css';

document.querySelector('#app')?.append(createButton({ label: '저장' }));
```

웹 가이드를 직접 빌드할 때의 `base: './'`, 라이브러리 패키지, 공개 브라우저 파일은 각자의 진입점에서 관리합니다. [KEIDS 아키텍처](../../projects/keids/architecture.md) · [Vite 프로덕션 빌드](https://vite.dev/guide/build.html)
