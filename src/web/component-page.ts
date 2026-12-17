import { createButton, setButtonState } from '../dom';
import { createSegmentedControl } from '../lab/controls';
import { distributionUrl } from './distribution.json';
import { el, icon } from './elements';
import type { ComponentId } from './navigation';

const densityPreviews = new Set<ComponentId>(['button', 'text-field', 'switch', 'checkbox']);

export function renderPreviewDensity(id: ComponentId, stage: HTMLElement, signal: AbortSignal) {
  if (!densityPreviews.has(id)) return;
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

export function renderCodeExample(code: string, signal: AbortSignal): HTMLElement {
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
  return el('div', 'kg-code-example',
    distribution.element, setup, el('div', 'kg-code', codeHeader, pre), feedback,
  );
}
