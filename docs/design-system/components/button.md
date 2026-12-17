# Button

저장, 확인, 삭제처럼 사용자가 직접 실행하는 동작을 표시해요.

## 미리보기

<ComponentPreview name="button" detail />

## 사용 가이드

한 화면에서 가장 중요한 동작에 기본 버튼을 사용해요. 대안은 보조 버튼으로, 중요도가 낮은 동작은 고스트 버튼으로 표시해요. 버튼 이름에는 실행할 동작을 적어요.

| 상태 | 설명 |
| --- | --- |
| 기본 · 보조 · 고스트 | variant로 동작의 중요도를 표시해요. size는 sm, md, lg 중에서 주변 UI의 밀도에 맞춰 선택해요. |
| 누름 | 누르는 동안 배경색이 달라져 입력을 받았다는 신호를 보여줘요. |
| 컴팩트 밀도 | 미리보기처럼 컨테이너에 data-k-density="compact"를 지정하면 넓은 정밀 포인터 화면에서 작은 버튼은 32px, 기본 버튼은 36px 높이부터 표시돼요. |
| 처리 중 | 결과를 기다리는 동안 setButtonState로 loading을 켜요. 비동기 요청이 끝나면 해제해요. |
| 비활성 | 조건을 충족해야 실행할 수 있는 동작이에요. 근처에 필요한 조건을 알려줘요. |

## 코드 예제

<ComponentCode>

```ts
import 'keids/styles.css';

import { createButton, setButtonState } from 'keids/dom';

export function addSaveActions(form: HTMLFormElement, onCancel: () => void) {
  const save = createButton({ label: '변경사항 저장', type: 'submit' });
  const cancel = createButton({
    label: '취소',
    variant: 'secondary',
    onClick: onCancel,
  });
  form.append(save, cancel);
  return (saving: boolean) => setButtonState(save, { loading: saving });
}
```

</ComponentCode>

[TypeScript + Vite에서 사용하기](../../engineering/frontend/vite.md)
