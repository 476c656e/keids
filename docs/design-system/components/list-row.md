# List Row

같은 구조가 반복되는 목록에서 정보와 조작 요소를 한 행에 배치해요.

## 미리보기

<ComponentPreview name="list-row" detail />

## 사용 가이드

제목과 보조 설명은 가운데에 둬요. 앞에는 항목을 구분하는 아이콘이나 이미지, 뒤에는 현재 상태나 스위치처럼 행과 직접 관련된 요소를 배치해요.

| 상태 | 설명 |
| --- | --- |
| 정보 표시 | title에 핵심 정보, description에 보조 정보를 전달해요. leading으로 행을 알아보기 쉽게 만들어요. |
| 상호작용 | trailing에 실제 버튼이나 스위치를 넣어요. 해당 컨트롤에 키보드 포커스가 이동해요. |
| 좁은 폭 | 미리보기에서 좁은 폭을 켜면 요소가 다음 줄로 이동하는 모습을 확인할 수 있어요. |

## 코드 예제

<ComponentCode>

```ts
import 'keids/styles.css';

import { createListRow, createSwitch } from 'keids/dom';

export function commentNotificationRow(onChange: (checked: boolean) => void) {
  const toggle = createSwitch({
    label: '댓글 알림',
    hideLabel: true,
    checked: true,
    onCheckedChange: onChange,
  });
  return createListRow({
    title: '댓글 알림',
    description: '내 게시글에 댓글이 달리면 알려드려요.',
    trailing: toggle.element,
  });
}
```

</ComponentCode>

[TypeScript + Vite에서 사용하기](../../engineering/frontend/vite.md)
