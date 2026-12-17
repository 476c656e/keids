import { createButton, setButtonState } from '../dom';
import { createSegmentedControl } from '../lab/controls';
import { renderComponentExample } from './component-examples';
import { distributionUrl } from './distribution.json';
import { el, icon } from './elements';
import type { ComponentId } from './navigation';

type ComponentGuide = {
  title: string;
  description: string;
  use: string;
  states: ReadonlyArray<readonly [string, string]>;
  code: string;
};

const guides: Record<ComponentId, ComponentGuide> = {
  button: {
    title: 'Button',
    description: '저장, 확인, 삭제처럼 사용자가 직접 실행하는 동작을 표시해요.',
    use: '한 화면에서 가장 중요한 동작에 기본 버튼을 사용해요. 대안은 보조 버튼으로, 중요도가 낮은 동작은 고스트 버튼으로 표시해요. 버튼 이름에는 실행할 동작을 적어요.',
    states: [
      ['기본 · 보조 · 고스트', 'variant로 동작의 중요도를 표시해요. size는 sm, md, lg 중에서 주변 UI의 밀도에 맞춰 선택해요.'],
      ['누름', '누르는 동안 배경색이 달라져 입력을 받았다는 신호를 보여줘요.'],
      ['컴팩트 밀도', '미리보기처럼 컨테이너에 data-k-density="compact"를 지정하면 넓은 정밀 포인터 화면에서 작은 버튼은 32px, 기본 버튼은 36px 높이부터 표시돼요.'],
      ['처리 중', '결과를 기다리는 동안 setButtonState로 loading을 켜요. 비동기 요청이 끝나면 해제해요.'],
      ['비활성', '조건을 충족해야 실행할 수 있는 동작이에요. 근처에 필요한 조건을 알려줘요.'],
    ],
    code: `import { createButton, setButtonState } from 'keids/dom';

export function addSaveActions(form: HTMLFormElement, onCancel: () => void) {
  const save = createButton({ label: '변경사항 저장', type: 'submit' });
  const cancel = createButton({
    label: '취소',
    variant: 'secondary',
    onClick: onCancel,
  });
  form.append(save, cancel);
  return (saving: boolean) => setButtonState(save, { loading: saving });
}`,
  },
  'text-field': {
    title: 'Text Field',
    description: '이름이나 이메일처럼 한 줄의 값을 입력받아요.',
    use: '레이블에는 입력할 정보의 이름을 적어요. 형식이나 제한은 입력 전부터 볼 수 있게 도움말에 적고, 오류가 생기면 고치는 방법을 안내해요.',
    states: [
      ['기본 · 포커스', '입력값과 레이블을 함께 보여줘요. 포커스는 키보드로 명확하게 확인할 수 있어요.'],
      ['오류', 'setError에 수정 방법을 전달해요. 이름을 지우고 다른 곳으로 이동하거나, 연락 이메일을 올바른 주소로 고쳐 봐요.'],
      ['비활성', 'disabled는 현재 입력할 수 없는 필드에만 사용해요.'],
    ],
    code: `import { createTextField } from 'keids/dom';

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
}`,
  },
  switch: {
    title: 'Switch',
    description: '알림처럼 켜거나 끌 수 있는 설정을 바꿔요.',
    use: '스위치를 조작하면 켜짐·꺼짐을 바로 보여줘요. 설정에 따라 값을 즉시 적용하거나, 저장 버튼이 있는 폼에서는 저장할 때 적용해요. 레이블에는 설정 이름을 적고 두 상태에서 같은 이름을 사용해요.',
    states: [
      ['켜짐 · 꺼짐', 'checked로 초기값을 표시하고 onCheckedChange에 전달된 다음 값을 설정에 연결해요. 스페이스바로 전환할 수 있어요.'],
      ['손잡이 · 조작 영역', '손잡이의 위치와 크기가 상태를 보여줘요. 표시되는 트랙이 작아져도 레이블의 조작 영역은 유지돼요.'],
      ['비활성', '다른 설정이나 권한 때문에 현재 바꿀 수 없을 때 disabled를 사용해요.'],
    ],
    code: `import { createSwitch } from 'keids/dom';

export function commentNotifications(
  checked: boolean,
  onChange: (enabled: boolean) => void,
) {
  return createSwitch({
    label: '댓글 알림 받기',
    checked,
    onCheckedChange: onChange,
  }).element;
}`,
  },
  checkbox: {
    title: 'Checkbox',
    description: '여러 항목 중 원하는 것을 선택하거나 조건에 동의할 때 사용해요.',
    use: '여러 항목을 선택할 수 있을 때는 그룹 이름을 먼저 제시해요. 폼에서는 제출하기 전까지 사용자가 선택을 바꿀 수 있어요.',
    states: [
      ['선택 · 미선택', '각 항목의 checked 값을 따로 읽을 수 있어요. 레이블을 클릭하거나 스페이스바로 선택을 바꿀 수 있어요.'],
      ['컴팩트 밀도', '컴팩트 설정에서는 체크 표시가 작아져요. 레이블을 포함한 최소 조작 영역은 44px이에요.'],
      ['비활성', '조건에 따라 선택할 수 없는 항목은 disabled로 표시해요.'],
    ],
    code: `import { createCheckbox } from 'keids/dom';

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
}`,
  },
  'list-row': {
    title: 'List Row',
    description: '같은 구조가 반복되는 목록에서 정보와 조작 요소를 한 행에 배치해요.',
    use: '제목과 보조 설명은 가운데에 둬요. 앞에는 항목을 구분하는 아이콘이나 이미지, 뒤에는 현재 상태나 스위치처럼 행과 직접 관련된 요소를 배치해요.',
    states: [
      ['정보 표시', 'title에 핵심 정보, description에 보조 정보를 전달해요. leading으로 행을 알아보기 쉽게 만들어요.'],
      ['상호작용', 'trailing에 실제 버튼이나 스위치를 넣어요. 해당 컨트롤에 키보드 포커스가 이동해요.'],
      ['좁은 폭', '미리보기에서 좁은 폭을 켜면 요소가 다음 줄로 이동하는 모습을 확인할 수 있어요.'],
    ],
    code: `import { createListRow, createSwitch } from 'keids/dom';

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
}`,
  },
  badge: {
    title: 'Badge',
    description: '현재 상태를 짧은 단어로 표시해요.',
    use: '주요 정보 옆에 상태를 덧붙일 때 사용해요. 완료, 확인 필요처럼 색상 없이도 의미가 전달되는 문구를 선택해요.',
    states: [
      ['중립 · 브랜드', '중립에는 문구만, 브랜드처럼 강조할 상태에는 색상과 작은 점을 함께 표시해요.'],
      ['성공 · 위험', '성공 색상은 완료를, 위험 색상은 주의가 필요한 상태를 나타내요.'],
    ],
    code: `import { createBadge } from 'keids/dom';

export function reviewStatus(reviewed: boolean) {
  return createBadge(
    reviewed ? '검토 완료' : '검토 대기',
    reviewed ? 'success' : 'neutral',
  );
}`,
  },
  card: {
    title: 'Card',
    description: '하나의 주제나 동작에 관련된 내용을 시각적으로 묶어요.',
    use: '독립적으로 읽을 수 있는 정보나 이어서 할 동작을 묶을 때 사용해요. 카드 안의 조작 요소는 목적에 맞는 버튼이나 링크를 사용해요.',
    states: [
      ['정보형', '제목과 짧은 설명을 담아요. 제목 단계는 페이지의 문서 구조에 맞춰요.'],
      ['동작형', '버튼이나 링크가 필요한 경우 k-card__footer를 사용해 내용과 조작 영역을 구분해요. 미리보기의 세부 정보는 직접 펼칠 수 있어요.'],
    ],
    code: `import { createButton, createCard } from 'keids/dom';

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
}`,
  },
  toast: {
    title: 'Toast',
    description: '저장이나 복사처럼 방금 실행한 동작의 결과를 알려줘요.',
    use: '사용자가 바로 읽고 넘어갈 수 있는 짧은 피드백에 사용해요. 결과를 확인하기 어렵거나 해결이 필요한 오류는 관련 입력이나 화면에 표시해요.',
    states: [
      ['표시', '빈 알림 요소를 작업 영역에 미리 추가하고, 동작이 완료되면 show로 실제 결과를 알려줘요.'],
      ['닫기', '미리보기의 알림을 닫으면 알림 표시 버튼으로 포커스가 돌아가요. 코드에서는 clear로 메시지를 지울 수도 있어요.'],
    ],
    code: `import { createToast } from 'keids/dom';

export function addSaveFeedback(container: HTMLElement, onDismiss: () => void) {
  const toast = createToast(onDismiss);
  container.append(toast.element);

  // 저장이 완료된 뒤 이 함수를 호출해요.
  return () => toast.show('변경사항을 저장했어요.');
}`,
  },
};

const densityPreviews = new Set<ComponentId>(['button', 'text-field', 'switch', 'checkbox']);

export function renderComponentPage(id: ComponentId, signal: AbortSignal): HTMLElement {
  const { title, description, use, states, code } = guides[id];
  const header = el('header', 'kg-page-header', el('h1', '', title), el('p', '', description));
  const stage = el('div', 'kg-preview', renderComponentExample(id, signal));
  stage.id = `component-${id}-stage`;
  stage.dataset.kDensity = 'compact';
  const preview = componentSection(`component-${id}-preview`, '미리보기', stage);
  if (densityPreviews.has(id)) {
    preview.classList.add('kg-preview-section--with-density');
    preview.insertBefore(densityToggle(stage, signal), stage);
  }
  const stateList = el('dl', 'kg-states', ...states.map(([name, detail]) =>
    el('div', 'kg-state', el('dt', '', name), el('dd', '', detail)),
  ));
  const usage = componentSection(`component-${id}-usage`, '사용 가이드',
    el('p', 'kg-section-description', use), stateList,
  );
  return el('article', 'kg-page', header, preview, usage, codeExample(id, code, signal));
}

function densityToggle(stage: HTMLElement, signal: AbortSignal) {
  const toggle = createButton({ label: '컴팩트 밀도', variant: 'ghost', size: 'sm' });
  toggle.classList.add('kg-preview-density');
  toggle.setAttribute('aria-controls', stage.id);
  toggle.setAttribute('aria-pressed', 'true');
  toggle.addEventListener('click', () => {
    const compact = stage.dataset.kDensity !== 'compact';
    if (compact) stage.dataset.kDensity = 'compact';
    else delete stage.dataset.kDensity;
    toggle.setAttribute('aria-pressed', String(compact));
  }, { signal });
  return toggle;
}

function componentSection(id: string, title: string, ...children: Node[]) {
  const heading = el('h2', '', title);
  heading.id = id;
  const section = el('section', 'kg-section', heading, ...children);
  section.setAttribute('aria-labelledby', id);
  return section;
}

function codeExample(id: ComponentId, code: string, signal: AbortSignal) {
  const sources = {
    pages: code.replace("from 'keids/dom'", `from '${distributionUrl}dom.js'`),
    local: `import 'keids/styles.css';\n\n${code}`,
  };
  const text = el('code', '', sources.pages);
  const pre = el('pre', '', text);
  pre.tabIndex = 0;
  pre.setAttribute('aria-label', 'TypeScript 예제 코드');

  const feedback = el('div', 'kg-copy-feedback');
  feedback.setAttribute('role', 'status');
  const copy = createButton({ label: '코드 복사', size: 'sm', variant: 'ghost' });
  copy.prepend(icon('copy', 15));
  let latestCopy = 0;

  const typesLink = el('a', '', 'keids.d.ts');
  typesLink.href = `${distributionUrl}keids.d.ts`;
  typesLink.download = 'keids.d.ts';
  typesLink.target = '_blank';
  typesLink.rel = 'noopener';
  const stylesheet = el('pre', '', el('code', '', `<link rel="stylesheet" href="${distributionUrl}styles.css">`));
  const setup = el('div', 'kg-code-setup',
    el('p', '', '처음 한 번 ', el('code', '', 'index.html'), '의 ', el('code', '', '<head>'), '에 스타일 링크를 추가해요.'),
    stylesheet,
    el('p', '', typesLink, ' 파일을 ', el('code', '', 'src/keids.d.ts'), '로 저장해요.'),
  );

  function showCopyFeedback(message: string, copied = false) {
    setButtonState(copy, { label: copied ? '복사 완료' : '코드 복사' });
    copy.querySelector('svg')?.replaceWith(icon(copied ? 'check' : 'copy', 15));
    feedback.textContent = message;
  }

  const distribution = createSegmentedControl<'pages' | 'local'>({
    label: '사용 방식',
    items: [{ value: 'pages', label: 'GitHub Pages' }, { value: 'local', label: '로컬 패키지' }],
    value: 'pages',
    onChange(mode) {
      if (signal.aborted) return;
      latestCopy++;
      setup.hidden = mode === 'local';
      text.textContent = sources[mode];
      showCopyFeedback('');
    },
  });
  distribution.element.classList.add('kg-code-distribution');

  copy.addEventListener('click', async () => {
    const request = ++latestCopy;
    try {
      await navigator.clipboard.writeText(text.textContent ?? '');
    } catch {
      if (signal.aborted || request !== latestCopy) return;
      const selection = window.getSelection();
      if (!selection) {
        showCopyFeedback('자동 복사를 사용할 수 없어요. 코드를 직접 선택해 복사해 주세요.');
        return;
      }
      const range = document.createRange();
      range.selectNodeContents(text);
      selection.removeAllRanges();
      selection.addRange(range);
      showCopyFeedback('코드를 선택했어요. 키보드나 메뉴에서 복사해 주세요.');
      return;
    }
    if (signal.aborted || request !== latestCopy) return;
    showCopyFeedback('코드를 클립보드에 복사했어요.', true);
  }, { signal });

  const codeHeader = el('div', 'kg-code-header', el('span', '', 'TypeScript'), copy);
  return componentSection(`component-${id}-code`, '코드 예제',
    distribution.element, setup, el('div', 'kg-code', codeHeader, pre), feedback,
  );
}
