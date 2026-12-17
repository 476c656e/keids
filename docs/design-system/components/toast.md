# Toast

저장이나 복사처럼 방금 실행한 동작의 결과를 알려줘요.

## 미리보기

<ComponentPreview name="toast" detail />

## 사용 가이드

사용자가 바로 읽고 넘어갈 수 있는 짧은 피드백에 사용해요. 결과를 확인하기 어렵거나 해결이 필요한 오류는 관련 입력이나 화면에 표시해요.

| 상태 | 설명 |
| --- | --- |
| 표시 | 빈 알림 요소를 작업 영역에 미리 추가하고, 동작이 완료되면 show로 실제 결과를 알려줘요. |
| 닫기 | 미리보기의 알림을 닫으면 알림 표시 버튼으로 포커스가 돌아가요. 코드에서는 clear로 메시지를 지울 수도 있어요. |

## 코드 예제

<ComponentCode>

```ts
import 'keids/styles.css';

import { createToast } from 'keids/dom';

export function addSaveFeedback(container: HTMLElement, onDismiss: () => void) {
  const toast = createToast(onDismiss);
  container.append(toast.element);

  // 저장이 완료된 뒤 이 함수를 호출해요.
  return () => toast.show('변경사항을 저장했어요.');
}
```

</ComponentCode>

[TypeScript + Vite에서 사용하기](../../engineering/frontend/vite.md)
