# KEIDS v0.1 설계안

v0.1 당시 웹 가이드의 화면과 구현 결정을 기록한 문서입니다. 현재 문서·배포 구조는 [KEIDS 아키텍처](architecture.md)에서 확인할 수 있습니다.

KEIDS의 첫 적용처는 한국어 반응형 웹 제품이다. 이번 버전의 대표 과업은 사용자가 자신의 표시 이름과 알림 설정을 고치고 저장 결과를 확인하는 것이다. 디자이너는 화면에서 역할과 상태를 확인하고, 개발자는 같은 토큰과 TypeScript DOM 컴포넌트를 가져다 쓴다. 웹 가이드는 Vite로 개발하고 빌드한다.

![KEIDS 가이드의 개요, 파운데이션과 기본 컴포넌트](/images/guide-preview.webp)

## 디자인 방향

브랜드 기준색은 **`#212225`**다. 밝은 화면에서는 주요 행동과 선택에 이 흑연색을 쓰고, 어두운 화면에서는 밝은 회색 강조면 위에 기준색 글자를 놓는다. 종이색 바탕과 불투명한 카드, 얇은 윤곽을 사용한다. 상태 배지는 옅은 표면에, 결과 알림은 짙은 회색 표면에 표시한다. 성공과 오류에는 의미별 색과 문구를 함께 쓴다.

- 본문, 레이블, 도움말에 각각 글자 단계를 적용한다. 긴 레이블과 브라우저 확대 상태에서도 항목과 조작부가 함께 읽혀야 한다.
- 넓은 설정 카드에는 설명을 왼쪽, 조작부를 오른쪽에 둔다. 카드가 좁아지면 입력을 레이블 아래로 옮긴다.
- 설정 행에는 제목과 설명을 묶고, 항목의 상태를 바꾸는 컨트롤이 입력과 포커스를 맡는다.

## 파운데이션

### 색상

| 역할 | CSS 토큰 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 브랜드 기준색 | `--k-brand` | `#212225` | `#212225` |
| 주요 행동 배경 / 글자 | `--k-accent` / `--k-on-accent` | `#212225` / `#FFFFFF` | `#D6D7DB` / `#212225` |
| 페이지 배경 / 콘텐츠 표면 | `--k-canvas` / `--k-surface` | `#F7F5F0` / `#FFFFFF` | `#1B1C1F` / `#25262A` |
| 보조 버튼 / 입력 표면 | `--k-control-surface` / `--k-field-surface` | `#F1F0EB` / `#FFFFFF` | `#36373D` / `#202125` |
| 본문 / 보조 글자 | `--k-ink` / `--k-muted` | `#27282C` / `#56575D` | `#EEEFF1` / `#C0C1C7` |
| 구분선 / 컨트롤 윤곽 | `--k-line` / `--k-control-line` | `#DEDCD3` / `#77787F` | `#41434A` / `#8F9098` |
| 카드·인접 행의 그룹 선 | `--k-group-line` | `#D7D5D2` | `#505158` |
| 토스트 표면 / 글자 | `--k-toast-surface` / `--k-on-toast` | `#303136` / `#F6F6F7` | `#38393E` / `#F6F6F7` |
| 포커스 | `--k-focus` | `#4B4E58` | `#C5C7D0` |
| 성공 / 오류 | `--k-success` / `--k-danger` | `#306046` / `#9B3E37` | `#A8DAB8` / `#FFB4A8` |

주요 버튼의 기본 상태에서 글자와 배경 대비는 라이트 **15.91:1**, 다크 **11.06:1**이다. 토스트 문구는 각각 **12.02:1**, **10.67:1**이다. 높은 대비 설정에서는 윤곽과 보조 글자를 강화하고, 강제 색상 모드에서는 컨트롤과 초점에 시스템 색을 쓴다. [WCAG 텍스트 대비 기준](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

### 글자·간격·형태

- 텍스트 단계는 Display 56, Title 40, Heading 24, Body 16, Label 14, Caption 13이다. 값은 루트 글자 크기 16px 기준이며 실제 토큰 단위는 rem이다. 한글은 기기에 설치된 Pretendard, Apple SD Gothic Neo, 맑은 고딕, 시스템 글꼴 순서로 표시한다.
- 간격 척도는 4, 8, 12, 16, 20, 24, 32px이다. 조작 요소의 기본 모서리는 8px, 피드백 표면은 12px, 카드는 16px이다.
- 누름·선택을 표현할 때 스위치는 손잡이 위치를, 체크박스는 체크 표시를 바꾼다. 짧은 상태 전환에는 140ms를 사용하고 사용자가 동작 줄이기를 선택하면 전환과 회전을 끈다.

### 컨트롤 밀도

프로필 폼과 컴포넌트 미리보기에는 `data-k-density="compact"`를 지정한다. 이 속성은 뷰포트가 48rem 이상이고 기본 포인터가 정밀하며 호버를 지원할 때 적용된다. 카드의 실제 너비는 레이블과 입력을 같은 줄에 둘지 결정한다. 따라서 넓은 데스크톱 안에 놓인 좁은 카드에서도 입력은 아래로 내려갈 수 있다.

| KEIDS 웹 치수 | 기본 | 컴팩트 |
| --- | --- | --- |
| 버튼 최소 높이 sm / md / lg | 36 / 44 / 48px | 32 / 36 / 48px |
| 텍스트 필드 최소 높이 | 44px | 36px |
| 스위치 트랙 | 44×24px | 40×20px |
| 체크박스 표시 | 20×20px | 16×16px |
| 스위치·체크박스 레이블의 최소 조작 영역 | 44×44px | 44×44px |

## 기본 컴포넌트

| 컴포넌트 | 사용 기준 | 중요한 상태·동작 |
| --- | --- | --- |
| Button | 저장, 확인처럼 직접 실행하는 행동 | primary·secondary·ghost의 표면을 구분하고 눌렀을 때 안쪽 음영을 바꾼다. 처리 중에는 재입력을 막고 busy 상태를 노출한다. |
| TextField | 이름처럼 한 줄로 입력할 값 | 입력 표면에 키보드 포커스 링을 표시한다. 오류는 필드 테두리와 문구 앞의 선으로 표시하고, 도움말·수정 문구를 입력에 연결한다. |
| Switch | 켜거나 끄는 설정 | 손잡이의 위치와 크기가 함께 바뀐다. 저장 버튼이 있는 폼에서는 반영 시점을 안내한다. 보이는 레이블을 생략해도 접근성 이름을 제공한다. |
| Checkbox | 독립적으로 선택할 항목 | 선택 시 브랜드 강조색과 체크 획을 표시한다. 레이블 클릭·Space로 전환하고 비활성이면 입력을 받지 않는다. |
| ListRow | 제목, 부가 설명, 선택적 앞·뒤 요소를 한 행에 표시 | 인접 행의 선은 앞 요소가 있으면 들여쓴다. 뒤쪽의 스위치나 버튼이 입력과 포커스를 맡고 긴 내용은 다음 줄로 보낸다. |
| Badge | 초안·진행 중·완료처럼 짧은 상태 | 높이 24px부터 시작하는 캡슐이다. neutral은 문구, brand·success·danger는 작은 점과 문구를 쓴다. |
| Card | 함께 읽어야 하는 정보를 묶는 표면 | 얇은 그룹 선과 16px 모서리를 사용한다. 하단 정보나 별도 행동에는 선택적으로 `.k-card__footer`를 쓴다. |
| Toast | 작업을 마친 뒤 짧은 결과 안내 | `status` 노드를 유지하며 문구를 갱신한다. 한 줄 또는 여러 줄의 문구를 짙은 그래파이트 표면에 표시한다. 닫기 버튼과 표시 시간은 과업에 맞춰 정한다. |

카탈로그에서 각 타일의 컴포넌트를 조작할 수 있다. 토스트는 닫은 뒤 다시 표시할 수 있고, 카드 본문과 리스트 행의 뒤쪽 컨트롤은 각자 맡은 역할에 따라 동작한다.

## 첫 화면 패턴 · 필터가 있는 목록

카탈로그 분류와 거래 종류는 선택 즉시 반영한다. 조회 월·정렬처럼 함께 검토할 조건은 임시로 편집하고 확인할 때 목록과 건수를 갱신한다. 취소하면 적용값과 결과를 보존하고, 결과가 0건이면 적용한 조건과 복구 행동을 함께 보여준다. 두 예제로 확인할 수 있는 기준과 초기화 범위는 [패턴 명세](../../design-system/patterns/filtered-list.md)에 정의했다.

## 대표 과업과 완료 기준

![넓은 정밀 포인터 화면의 프로필 설정. 설명은 왼쪽, 입력과 스위치는 오른쪽에 정렬된다.](/images/profile-settings.webp)

프로필의 표시 이름과 이메일 알림 설정은 브라우저 로컬 저장소에 보관한다. 저장 전 이름 앞뒤 공백을 정리하고 두 글자 이상인지 확인한다. 불충분한 이름은 입력란으로 포커스를 돌려 수정 방법을 표시한다. 저장 중 필드와 버튼의 입력을 잠그고, 성공하면 토스트를 표시한다. 저장 공간에 쓸 수 없으면 입력값을 보존하고 오류 문구를 표시한다. 가이드 예제는 500ms 동안 대기 상태를 보여 준다.

- 디자이너가 가이드에서 색상을 복사하고, 글자 배율을 바꾸고, 각 컴포넌트의 상태를 조작할 수 있다.
- 같은 컴포넌트가 프로필 화면에서도 작동하고 저장한 값이 새로고침 뒤 복원된다.
- 마우스와 키보드로 탐색할 수 있다. 검색은 ⌘K 또는 Ctrl+K로 열고, 방향키와 Enter로 페이지를 고르며 Escape로 닫는다.
- 넓은 화면의 사이드바가 작은 화면에서는 서랍으로 바뀐다. 라이트·다크·시스템 모드를 선택할 수 있다.
- 빌드한 가이드는 웹 주소와 로컬 HTML 파일에서 모두 열린다. 배포 패키지에는 TypeScript DOM 컴포넌트의 `keids/dom` 진입점, React 호환 진입점, 타입 선언과 CSS가 함께 포함된다.

## 실험실 · 거래내역 필터

거래 종류를 고르고 조회 조건을 바꾸는 짧은 흐름으로 세 가지 부품을 시험한다. 화면 위치와 확정 방식은 KEIDS의 웹 설계이고, 데이터는 2026년 10~12월의 가상 내역 6건이다. 시범 부품의 소스는 `src/lab/controls.ts`와 `src/lab/controls.css`에 있다. [거래내역 필터 열기](../../lab/transactions.md)

![거래내역에서 11월과 오래된순을 선택했을 때의 조회 조건 시트](/images/transaction-lab.webp)

- 같은 목록에 영향을 주는 전체·입금·출금을 같은 폭에 둔다. 선택 상태를 강조면과 체크 표시로 나타내고 방향키로 선택할 수 있게 한다.
- 조회 조건 시트는 좁은 화면에서 하단, 넓은 화면에서 가운데에 연다. 취소하면 편집값을 버리고 적용 중인 조건을 보존한다.
- 시트 본문을 스크롤해도 취소와 확정 버튼에 닿을 수 있다. 확정 버튼은 임시 조건에 맞는 건수를 `N건 보기`로 표시한다.

## 표지 이미지

가이드의 [표지 원본](/images/keids-materials.webp)은 내장 ImageGen으로 생성한 1774 × 887 WebP다. 당시 개요 화면에서는 원본의 질감과 실루엣을 흑연색 배경에 맞게 CSS로 무채색 처리했다.

<details>
<summary>생성 프롬프트 원문</summary>

~~~text
Use case: stylized-concept
Asset type: panoramic hero artwork for a design system guide
Scene/backdrop: a seamless matte deep desaturated petrol teal backdrop and floor, approximately #364F53 to #3D585C.
Subject: one sculptural arrangement of three interlocking bent rounded-square bands with substantial material thickness and generous open centres, stacked and cantilevered at oblique angles. Give one band pale frosted sea-glass, one ivory satin ceramic, and one muted dark-teal anodized metal.
Style/medium: an art-directed studio product photograph of a real fabricated sculptural object, with crisp milled edges, soft touch surfaces and physically plausible reflections.
Composition/framing: panoramic 2.5:1 framing. Position the sculpture on the right, with its visual centre at about 72% of canvas width. Reserve the full left third as clean dark teal negative space for type applied later. Show the whole sculpture and leave breathing room beyond its top, bottom and right edges. If the canvas is taller than 2.5:1, keep the complete sculpture in the central 60% vertically so the image can be cropped to a panoramic hero.
Lighting/mood: dramatic soft studio light from the upper left with nuanced gradients on the materials and visible contact shadows on the floor.
Constraints: no text, letters, words, watermark, logos, screens, symbols, icons, UI, or named brand assets.
~~~

</details>
