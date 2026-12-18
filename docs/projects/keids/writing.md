# Markdown 문서 작성

글을 추가할 때는 주제에 맞는 폴더에 `.md` 파일을 만들고 첫 줄에 `# 제목`을 적습니다. 제목은 사이드바와 검색 결과에 나타납니다. 파일 이름은 공유할 주소가 되므로 짧은 영문 소문자와 하이픈을 사용합니다.

## 폴더 선택

| 내용 | 저장 위치 |
| --- | --- |
| 색, 글자, 간격과 사용 원칙 | `docs/design-system/` |
| 실제 컴포넌트 명세와 화면 패턴 | `docs/design-system/components/`, `docs/design-system/patterns/` |
| 프론트엔드, 백엔드, Rust, 인프라 기술 노트 | `docs/engineering/` |
| 특정 프로젝트의 구조, 결정, 변경 이력 | `docs/projects/<프로젝트>/` |

## 기술 문서 추가하기

가령 `docs/engineering/frontend/forms.md`를 추가하면 로컬 빌드 후 미리보기의 `/engineering/frontend/forms`에서 열립니다.

~~~md
# 폼의 입력 오류 처리

입력한 값을 유지하면서 수정할 위치를 알려 줍니다.

## 오류를 표시할 때

비어 있는 필드에는 어떤 값을 입력할지 안내합니다.

[텍스트 필드 예제](../../design-system/components/text-field.md)
~~~

다른 문서는 상대 경로로 연결합니다. 이미지 파일은 `docs/public/images/`에 두고 본문에 `![이미지 설명](/images/파일이름.webp)`으로 삽입합니다. `##`와 `###` 제목을 쓰면 해당 문서의 목차가 만들어집니다.

## 미리보기 넣기

컴포넌트를 사용한 글에는 다음 한 줄을 넣어 독자가 직접 조작할 수 있게 합니다. 파일 이름인 `button`, `text-field`, `switch`, `checkbox`, `list-row`, `badge`, `card`, `toast` 중에서 선택합니다.

~~~md
<ComponentPreview name="switch" />
~~~

<ComponentPreview name="switch" />

컬러나 서체처럼 디자인 토큰을 확인하는 문서에서는 `<FoundationPreview name="color" />` 등을 사용합니다. 비교에 필요한 이름은 `color`, `typography`, `spacing`, `radius`입니다. [컬러에서 확인하기](../../design-system/foundations/color.md)

## 기존 명세 수정하기

[버튼 명세](../../design-system/components/button.md)처럼 컴포넌트 문서에는 제목과 요약, 미리보기, 사용 가이드와 상태 표, TypeScript 코드 블록을 둡니다. VitePress에서 Markdown 본문을 직접 렌더링합니다. [필터가 있는 목록](../../design-system/patterns/filtered-list.md)은 적용 방식과 화면 구성을 `###`의 작은 단락으로 나눕니다. 이 파일에서 패턴 본문과 다운로드용 Markdown을 함께 관리합니다.

## 로컬 확인

1. `npm run dev`를 실행하고 루트에서 본문과 링크를 확인합니다. 파일을 새로 만들거나 제목을 바꾼 뒤에는 개발 서버를 다시 시작해 메뉴에 반영합니다.
2. `npm run build`로 링크와 정적 출력물을 검사합니다. `npm run preview`에서 문서 주소로 바로 들어가 새로고침해 봅니다.

`main`에 push해도 공개 문서는 자동으로 갱신되지 않습니다. 게시할 때는 `npm run deploy`를 실행합니다. [Cloudflare Pages 직접 배포](../../engineering/infrastructure/cloudflare-pages.md)
