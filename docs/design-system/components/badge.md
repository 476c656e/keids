# Badge

현재 상태를 짧은 단어로 표시해요.

## 미리보기

<ComponentPreview name="badge" detail />

## 사용 가이드

주요 정보 옆에 상태를 덧붙일 때 사용해요. 완료, 확인 필요처럼 색상 없이도 의미가 전달되는 문구를 선택해요.

| 상태 | 설명 |
| --- | --- |
| 중립 · 브랜드 | 중립에는 문구만, 브랜드처럼 강조할 상태에는 색상과 작은 점을 함께 표시해요. |
| 성공 · 위험 | 성공 색상은 완료를, 위험 색상은 주의가 필요한 상태를 나타내요. |

## 코드 예제

<ComponentCode>

```ts
import 'keids/styles.css';

import { createBadge } from 'keids/dom';

export function reviewStatus(reviewed: boolean) {
  return createBadge(
    reviewed ? '검토 완료' : '검토 대기',
    reviewed ? 'success' : 'neutral',
  );
}
```

</ComponentCode>

[TypeScript + Vite에서 사용하기](../../engineering/frontend/vite.md)
