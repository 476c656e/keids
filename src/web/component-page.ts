import guides from 'virtual:keids-component-guides';
import { createButton, setButtonState } from '../dom';
import { createSegmentedControl } from '../lab/controls';
import { renderComponentExample } from './component-examples';
import { distributionUrl } from './distribution.json';
import { el, icon } from './elements';
import type { ComponentId } from './navigation';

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
    pages: code.replace("import 'keids/styles.css';\n\n", '').replace("from 'keids/dom'", `from '${distributionUrl}dom.js'`),
    local: code,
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
