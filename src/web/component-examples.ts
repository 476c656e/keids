import {
  createBadge, createButton, createCard, createCheckbox, createListRow,
  createSwitch, createTextField, createToast, setButtonState,
} from '../dom';
import type { BadgeTone } from '../dom';
import { el, icon } from './elements';
import type { ComponentId } from './navigation';

let previewId = 0;

export function renderComponentExample(id: ComponentId, signal: AbortSignal): HTMLElement {
  return examples[id](signal);
}

function buttonExample(signal: AbortSignal) {
  const status = el('p', 'kg-live-status');
  status.setAttribute('role', 'status');

  const save = createButton({ label: '변경사항 저장', size: 'lg' });
  const secondary = createButton({ label: '보조 버튼', variant: 'secondary' });
  const ghost = createButton({ label: '고스트 버튼', variant: 'ghost', size: 'sm' });
  const disabled = createButton({ label: '비활성 버튼', disabled: true });
  let timer: number | undefined;

  save.addEventListener('click', () => {
    if (timer !== undefined) return;
    setButtonState(save, { loading: true });
    status.textContent = '저장 중이에요.';
    timer = window.setTimeout(() => {
      timer = undefined;
      setButtonState(save, { loading: false });
      status.textContent = '예제 작업이 완료됐어요.';
    }, 500);
  }, { signal });
  signal.addEventListener('abort', () => window.clearTimeout(timer), { once: true });

  secondary.addEventListener('click', () => {
    status.textContent = '보조 동작을 실행했어요.';
  }, { signal });
  ghost.addEventListener('click', () => {
    status.textContent = '고스트 동작을 실행했어요.';
  }, { signal });

  return el('div', 'kg-example-stack', el('div', 'kg-example-actions', save, secondary, ghost, disabled), status);
}

function textFieldExample(signal: AbortSignal) {
  const name = createTextField({ label: '이름', value: '김민서', hint: '프로필에 표시되는 이름이에요.' });
  const email = createTextField({ label: '가입 이메일', value: 'hello@example.com', disabled: true });
  const contactError = '이메일 주소 형식을 확인해 주세요.';
  const contact = createTextField({ label: '연락 이메일', type: 'email', value: 'minseo', error: contactError });
  let visited = false;

  function validate() {
    name.setError(visited && !name.input.value.trim() ? '이름을 입력해 주세요.' : undefined);
  }

  name.input.addEventListener('blur', () => {
    visited = true;
    validate();
  }, { signal });
  name.input.addEventListener('input', validate, { signal });
  contact.input.addEventListener('input', () => {
    contact.setError(contact.input.validity.typeMismatch ? contactError : undefined);
  }, { signal });
  return el('div', 'kg-example-columns', name.element, contact.element, email.element);
}

function switchExample() {
  return el('div', 'kg-control-list',
    createSwitch({ label: '댓글 알림', checked: true }).element,
    createSwitch({ label: '이메일 알림' }).element,
    createSwitch({ label: '관리자가 제한한 알림', disabled: true }).element,
  );
}

function checkboxExample() {
  return el('fieldset', 'kg-fieldset', el('legend', '', '받아볼 소식'),
    el('div', 'kg-control-list',
      createCheckbox({ label: '이메일 소식', checked: true }).element,
      createCheckbox({ label: '제품 업데이트' }).element,
      createCheckbox({ label: '신청이 마감된 소식', disabled: true }).element,
    ),
  );
}

function listRowExample(signal: AbortSignal) {
  const email = createListRow({
    title: '가입 이메일',
    description: 'hello@example.com',
    leading: el('span', 'kg-row-icon', icon('mail', 18)),
    trailing: createBadge('인증 완료', 'success'),
  });
  const notifications = createListRow({
    title: '댓글 알림',
    description: '내 게시글에 댓글이 달리면 알려드려요.',
    leading: el('span', 'kg-row-icon', icon('bell', 18)),
    trailing: createSwitch({ label: '댓글 알림', hideLabel: true, checked: true }).element,
  });
  const card = createCard(email, notifications);
  card.classList.add('kg-row-demo');
  card.id = `component-list-row-width-${++previewId}`;

  const widthToggle = createButton({ label: '좁은 폭', variant: 'secondary', size: 'sm' });
  widthToggle.setAttribute('aria-controls', card.id);
  widthToggle.setAttribute('aria-pressed', 'false');
  widthToggle.addEventListener('click', () => {
    const narrow = card.classList.toggle('kg-row-demo--narrow');
    widthToggle.setAttribute('aria-pressed', String(narrow));
  }, { signal });
  return el('div', 'kg-example-stack', widthToggle, card);
}

function badgeExample(signal: AbortSignal) {
  const states: readonly (readonly [string, BadgeTone])[] = [
    ['검토 대기', 'neutral'],
    ['새 기능', 'brand'],
    ['저장 완료', 'success'],
    ['확인 필요', 'danger'],
  ];
  const select = el('select', '', ...states.map(([label]) => el('option', '', label)));
  select.selectedIndex = 2;
  const preview = el('div', 'kg-badge-result');
  preview.setAttribute('role', 'status');

  function updateBadge() {
    const [label, tone] = states[select.selectedIndex] ?? states[0];
    preview.replaceChildren(createBadge(label, tone));
  }

  updateBadge();
  select.addEventListener('change', updateBadge, { signal });
  return el('div', 'kg-badge-examples', el('label', 'kg-badge-label', '상태', select), preview);
}

function cardExample(signal: AbortSignal) {
  const details = el('p', 'kg-card-details', '프로필에는 표시 이름과 프로필 이미지가 공개돼요.');
  details.id = `component-card-details-${++previewId}`;
  details.hidden = true;

  const toggle = createButton({ label: '세부 정보 보기', variant: 'secondary', size: 'sm' });
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', details.id);
  toggle.addEventListener('click', () => {
    details.hidden = !details.hidden;
    toggle.setAttribute('aria-expanded', String(!details.hidden));
    setButtonState(toggle, { label: details.hidden ? '세부 정보 보기' : '세부 정보 접기' });
  }, { signal });

  const heading = el('div', 'kg-card-heading',
    el('span', 'kg-row-icon', icon('user-round', 18)),
    el('div', '', el('h3', '', '공개 프로필'), el('p', '', '다른 사람에게 보이는 정보를 확인해요.')),
  );
  const body = el('div', 'kg-card-body', heading, details);
  const card = createCard(body, el('div', 'k-card__footer', toggle));
  card.classList.add('kg-inner-card');
  return card;
}

function toastExample(signal: AbortSignal) {
  const trigger = createButton({ label: '알림 표시', variant: 'secondary' });
  const toast = createToast(() => trigger.focus());
  const message = '변경사항을 저장했어요.';
  toast.show(message);
  trigger.addEventListener('click', () => toast.show(message), { signal });
  return el('div', 'kg-example-stack kg-toast-preview', trigger, toast.element);
}

const examples: Record<ComponentId, (signal: AbortSignal) => HTMLElement> = {
  button: buttonExample,
  'text-field': textFieldExample,
  switch: switchExample,
  checkbox: checkboxExample,
  'list-row': listRowExample,
  badge: badgeExample,
  card: cardExample,
  toast: toastExample,
};
