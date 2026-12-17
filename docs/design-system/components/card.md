# Card

하나의 주제나 동작에 관련된 내용을 시각적으로 묶어요.

## 미리보기

<ComponentPreview name="card" detail />

## 사용 가이드

독립적으로 읽을 수 있는 정보나 이어서 할 동작을 묶을 때 사용해요. 카드 안의 조작 요소는 목적에 맞는 버튼이나 링크를 사용해요.

| 상태 | 설명 |
| --- | --- |
| 정보형 | 제목과 짧은 설명을 담아요. 제목 단계는 페이지의 문서 구조에 맞춰요. |
| 동작형 | 버튼이나 링크가 필요한 경우 k-card__footer를 사용해 내용과 조작 영역을 구분해요. 미리보기의 세부 정보는 직접 펼칠 수 있어요. |

## 코드 예제

<ComponentCode>

```ts
import 'keids/styles.css';

import { createButton, createCard } from 'keids/dom';

export function securityCard(onReview: () => void) {
  const title = document.createElement('h3');
  title.textContent = '계정 보안';
  const description = document.createElement('p');
  description.textContent = '로그인 기록과 연결된 기기를 확인할 수 있어요.';
  const review = createButton({
    label: '로그인 기록 확인',
    variant: 'secondary',
    onClick: onReview,
  });
  const actions = document.createElement('div');
  actions.className = 'k-card__footer';
  actions.append(review);
  return createCard(title, description, actions);
}
```

</ComponentCode>

[TypeScript + Vite에서 사용하기](../../engineering/frontend/vite.md)
