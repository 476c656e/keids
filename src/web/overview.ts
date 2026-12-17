import {
  createBadge, createButton, createCard, createCheckbox, createListRow,
  createSwitch, createTextField, createToast, setButtonState,
} from '../dom';
import { el, icon } from './elements';
import type { ComponentId } from './navigation';

function buttonPreview() {
  const add = createButton({ label: '추가', size: 'sm', onClick: () => updateButton(true) });
  let leading = icon('plus', 14);
  add.prepend(leading);

  function updateButton(applied: boolean) {
    const nextIcon = icon(applied ? 'check' : 'plus', 14);
    leading.replaceWith(nextIcon);
    leading = nextIcon;
    setButtonState(add, { label: applied ? '추가됨' : '추가' });
  }

  const reset = createButton({ label: '초기화', variant: 'secondary', size: 'sm', onClick: () => updateButton(false) });
  return el('div', 'mini-actions', add, reset);
}

function toastPreview() {
  const message = '변경 사항을 저장했어요.';
  const toast = createToast(() => {
    show.hidden = false;
    show.focus();
  });
  const show = createButton({
    label: '알림 표시',
    variant: 'secondary',
    size: 'sm',
    onClick: () => {
      toast.show(message);
      show.hidden = true;
      toast.element.querySelector('button')?.focus();
    },
  });
  show.hidden = true;
  toast.show(message);
  return el('div', 'mini-toast', toast.element, show);
}

function listRowPreview() {
  return el('div', 'mini-list',
    createListRow({
      title: '가입 이메일',
      description: 'hello@example.com',
      leading: el('span', 'mini-row-icon', icon('mail', 16)),
      trailing: createBadge('인증 완료', 'success'),
    }),
    createListRow({
      title: '이메일 알림',
      description: '새 활동을 알려드려요.',
      leading: el('span', 'mini-row-icon', icon('bell', 16)),
      trailing: createSwitch({ label: '이메일 알림', checked: true, hideLabel: true }).element,
    }),
  );
}

function cardPreview() {
  const title = '저장한 컬렉션';
  const card = createCard(
    el('div', 'mini-card-summary',
      el('strong', '', title),
      el('p', '', '프로젝트 참고 자료 8개'),
    ),
    el('div', 'k-card__footer', '마지막 편집 · 오늘 오전 9시'),
  );
  card.classList.add('mini-card');
  card.setAttribute('role', 'group');
  card.setAttribute('aria-label', title);
  return card;
}

export function renderCatalogPreview(id: ComponentId): HTMLElement {
  switch (id) {
    case 'button':
      return buttonPreview();
    case 'text-field':
      return el('div', 'mini-field', createTextField({ label: '이름', placeholder: '이름을 입력하세요' }).element);
    case 'switch': {
      const enabled = createSwitch({ label: '알림 받기', checked: true }).element;
      return el('div', 'mini-choices', enabled, createSwitch({ label: '야간 알림' }).element);
    }
    case 'checkbox': {
      const selected = createCheckbox({ label: '선택 항목', checked: true }).element;
      return el('div', 'mini-choices', selected, createCheckbox({ label: '업데이트 소식' }).element);
    }
    case 'list-row':
      return listRowPreview();
    case 'badge':
      return el('div', 'mini-badges',
        createBadge('초안'), createBadge('진행 중', 'brand'), createBadge('완료', 'success'), createBadge('확인 필요', 'danger'),
      );
    case 'card':
      return cardPreview();
    case 'toast':
      return toastPreview();
  }
}
