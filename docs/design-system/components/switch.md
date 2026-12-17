# Switch

알림처럼 켜거나 끌 수 있는 설정을 바꿔요.

## 미리보기

<ComponentPreview name="switch" detail />

## 사용 가이드

스위치를 조작하면 켜짐·꺼짐을 바로 보여줘요. 설정에 따라 값을 즉시 적용하거나, 저장 버튼이 있는 폼에서는 저장할 때 적용해요. 레이블에는 설정 이름을 적고 두 상태에서 같은 이름을 사용해요.

| 상태 | 설명 |
| --- | --- |
| 켜짐 · 꺼짐 | checked로 초기값을 표시하고 onCheckedChange에 전달된 다음 값을 설정에 연결해요. 스페이스바로 전환할 수 있어요. |
| 손잡이 · 조작 영역 | 손잡이의 위치와 크기가 상태를 보여줘요. 표시되는 트랙이 작아져도 레이블의 조작 영역은 유지돼요. |
| 비활성 | 다른 설정이나 권한 때문에 현재 바꿀 수 없을 때 disabled를 사용해요. |

## 코드 예제

<ComponentCode>

```ts
import 'keids/styles.css';

import { createSwitch } from 'keids/dom';

export function commentNotifications(
  checked: boolean,
  onChange: (enabled: boolean) => void,
) {
  return createSwitch({
    label: '댓글 알림 받기',
    checked,
    onCheckedChange: onChange,
  }).element;
}
```

</ComponentCode>

[TypeScript + Vite에서 사용하기](../../engineering/frontend/vite.md)
