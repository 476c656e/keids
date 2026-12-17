# Text Field

이름이나 이메일처럼 한 줄의 값을 입력받아요.

## 미리보기

<ComponentPreview name="text-field" detail />

## 사용 가이드

레이블에는 입력할 정보의 이름을 적어요. 형식이나 제한은 입력 전부터 볼 수 있게 도움말에 적고, 오류가 생기면 고치는 방법을 안내해요.

| 상태 | 설명 |
| --- | --- |
| 기본 · 포커스 | 입력값과 레이블을 함께 보여줘요. 포커스는 키보드로 명확하게 확인할 수 있어요. |
| 오류 | setError에 수정 방법을 전달해요. 이름을 지우고 다른 곳으로 이동하거나, 연락 이메일을 올바른 주소로 고쳐 봐요. |
| 비활성 | disabled는 현재 입력할 수 없는 필드에만 사용해요. |

## 코드 예제

<ComponentCode>

```ts
import 'keids/styles.css';

import { createTextField } from 'keids/dom';

export function createNameField() {
  const field = createTextField({ label: '이름', name: 'name', autoComplete: 'name' });
  let visited = false;

  function validate() {
    field.setError(visited && !field.input.value.trim() ? '이름을 입력해 주세요.' : undefined);
  }

  field.input.addEventListener('blur', () => {
    visited = true;
    validate();
  });
  field.input.addEventListener('input', validate);
  return field.element;
}
```

</ComponentCode>

[TypeScript + Vite에서 사용하기](../../engineering/frontend/vite.md)
