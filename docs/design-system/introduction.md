# 디자인 시스템 시작하기

KEIDS는 한국어 웹 제품에서 같은 행동을 일관되게 설계할 수 있도록 색상, 글자, 컴포넌트, 화면 패턴을 제공합니다. 이 문서에서는 설계 기준과 코드를 읽고, 각 미리보기에서 직접 조작해 볼 수 있습니다.

## 화면을 설계할 때

먼저 사용자가 완료할 작업과 되돌릴 방법을 정합니다. 예를 들어 프로필의 이메일 알림을 편집한다면 [스위치](./components/switch.md)를 눌렀을 때 바로 저장할지, [저장 버튼](./components/button.md)으로 이름과 함께 확정할지 결정합니다. 이 선택이 저장 중·저장 성공·실패 상태의 기준이 됩니다.

조건으로 항목을 찾는 작업에는 즉시 반영과 확인 후 반영을 함께 사용할 수 있습니다. 거래내역 예제에서는 거래 종류를 곧바로 반영하고 월과 정렬을 모아서 적용합니다. [필터가 있는 목록](./patterns/filtered-list.md) · [거래내역 필터 예제](../lab/transactions.md)

## 웹앱에 적용할 때

[TypeScript + Vite 연결 가이드](../engineering/frontend/vite.md)에 따라 CSS를 연결하고 필요한 DOM 함수를 가져옵니다. 디자인 토큰의 값은 [컬러](./foundations/color.md), [타이포그래피](./foundations/typography.md), [간격과 형태](./foundations/spacing.md)에서 확인하세요.

## 컴포넌트 찾기

| 할 일 | 컴포넌트 |
| --- | --- |
| 실행하거나 제출하기 | [버튼](./components/button.md) |
| 한 줄 입력과 오류 처리 | [텍스트 필드](./components/text-field.md) |
| 켜고 끄기, 여러 항목 선택 | [스위치](./components/switch.md) · [체크박스](./components/checkbox.md) |
| 정보를 나열하고 묶기 | [리스트 행](./components/list-row.md) · [카드](./components/card.md) |
| 상태와 실행 결과 알리기 | [배지](./components/badge.md) · [토스트](./components/toast.md) |

컴포넌트 카탈로그에서 여덟 가지를 한 화면에서 비교하고, 각 페이지의 미리보기를 조작하거나 사용 코드를 복사할 수 있습니다. [컴포넌트 카탈로그](./components/index.md)
