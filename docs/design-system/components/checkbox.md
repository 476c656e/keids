# Checkbox

여러 항목 중 원하는 것을 선택하거나 조건에 동의할 때 사용해요.

## 미리보기

<ComponentPreview name="checkbox" detail />

## 사용 가이드

여러 항목을 선택할 수 있을 때는 그룹 이름을 먼저 제시해요. 폼에서는 제출하기 전까지 사용자가 선택을 바꿀 수 있어요.

| 상태 | 설명 |
| --- | --- |
| 선택 · 미선택 | 각 항목의 checked 값을 따로 읽을 수 있어요. 레이블을 클릭하거나 스페이스바로 선택을 바꿀 수 있어요. |
| 컴팩트 밀도 | 컴팩트 설정에서는 체크 표시가 작아져요. 레이블을 포함한 최소 조작 영역은 44px이에요. |
| 비활성 | 조건에 따라 선택할 수 없는 항목은 disabled로 표시해요. |

## 코드 예제

<ComponentCode>

```ts
import 'keids/styles.css';

import { createCheckbox } from 'keids/dom';

export function createPreferences() {
  const group = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = '받아볼 소식';
  const email = createCheckbox({ label: '이메일 소식' });
  const updates = createCheckbox({ label: '제품 업데이트' });
  group.append(legend, email.element, updates.element);
  return {
    element: group,
    read: () => ({ email: email.input.checked, updates: updates.input.checked }),
  };
}
```

</ComponentCode>

[TypeScript + Vite에서 사용하기](../../engineering/frontend/vite.md)
