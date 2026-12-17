import { el, icon } from './elements';

const colorTokens = [
  ['brand', '브랜드 기준색'], ['accent', '주요 행동'], ['on-accent', '주요 행동 위의 글자'],
  ['canvas', '페이지 배경'], ['surface', '콘텐츠 표면'], ['subtle', '보조 표면'],
  ['control-surface', '보조 버튼 표면'], ['field-surface', '입력 표면'],
  ['group-line', '그룹 구분선'], ['toast-surface', '토스트 표면'], ['on-toast', '토스트 위의 글자'],
  ['ink', '기본 글자'], ['muted', '보조 글자'], ['line', '구분선'], ['focus', '키보드 포커스'],
  ['success', '성공'], ['danger', '오류'],
] as const;

function renderColors(signal: AbortSignal) {
  const feedback = el('p', 'foundation-status');
  feedback.setAttribute('role', 'status');
  const brandValue = el('code');
  let copiedValue: HTMLElement | undefined;
  let copyRequest = 0;

  function setCopied(value?: HTMLElement) {
    copiedValue?.lastElementChild?.replaceWith(icon('copy', 13));
    copiedValue = value;
    copiedValue?.lastElementChild?.replaceWith(icon('check', 13));
  }

  async function copy(value: string, display: HTMLElement) {
    if (!value) return;
    const request = ++copyRequest;
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      // The status area shows the value when clipboard access is unavailable.
    }
    if (signal.aborted || request !== copyRequest) return;
    if (copied) {
      setCopied(display);
      feedback.textContent = `${value} 색상값을 복사했습니다.`;
    } else {
      feedback.textContent = `복사할 색상값은 ${value}입니다.`;
    }
  }

  const tokens = colorTokens.map(([key, label]) => {
    const property = `--k-${key}`;
    const disc = el('i', 'color-disc');
    disc.style.background = `var(${property})`;
    disc.setAttribute('aria-hidden', 'true');
    const text = document.createTextNode('');
    const display = el('span', 'color-value', text, icon('copy', 13));
    const button = el('button', 'color-token', disc, el('span', '', el('strong', '', label), el('code', '', property)), display);
    button.type = 'button';
    button.setAttribute('aria-label', `${label} 색상 복사`);
    button.addEventListener('click', () => { void copy(text.data, display); }, { signal });
    return { property, text, button };
  });

  const root = document.documentElement;
  function updateTokens() {
    const style = getComputedStyle(root);
    const readToken = (property: string) => style.getPropertyValue(property).trim().toUpperCase();
    brandValue.textContent = readToken('--k-brand');
    for (const { property, text } of tokens) {
      text.data = readToken(property);
    }
    copyRequest++;
    setCopied();
    feedback.textContent = '';
  }

  updateTokens();
  if (!signal.aborted) {
    const observer = new MutationObserver(updateTokens);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
    matchMedia('(prefers-contrast: more)').addEventListener('change', updateTokens, { signal });
  }

  const content = document.createDocumentFragment();
  content.append(
    el('div', 'brand-color-sample',
      el('div', '', el('span', '', '브랜드 기준색'), el('strong', '', 'Graphite')), brandValue),
    el('div', 'color-token-grid', ...tokens.map(({ button }) => button)),
    feedback,
  );
  return content;
}

const typeScale = [
  ['display', '디스플레이', 56], ['title', '페이지 제목', 40], ['heading', '섹션 제목', 24],
  ['body', '본문', 16], ['label', '레이블', 14], ['caption', '보조 설명', 13],
] as const;

function renderTypography(signal: AbortSignal) {
  const sample = el('input');
  sample.value = '읽기 편한 글자';
  sample.maxLength = 60;

  const options = [100, 135, 170].map(percent => {
    const option = el('option', '', `${percent}%`);
    option.value = String(percent);
    return option;
  });
  const scale = el('select', '', ...options);

  const previews = typeScale.map(([key, label, size]) => {
    const example = el('span');
    example.style.fontWeight = size > 18 ? '650' : '400';
    const row = el('div', 'type-scale-row',
      el('div', '', el('strong', '', label), el('code', '', `--k-type-${key}`), el('small', '', `${size}px 기준`)), example,
    );
    return { key, example, row };
  });

  function updatePreviews() {
    const factor = Number(scale.value) / 100;
    for (const { key, example } of previews) {
      example.style.fontSize = `calc(var(--k-type-${key}) * ${factor})`;
      example.textContent = sample.value || 'Aa 가나다';
    }
  }

  sample.addEventListener('input', updatePreviews, { signal });
  scale.addEventListener('change', updatePreviews, { signal });
  updatePreviews();
  const content = document.createDocumentFragment();
  content.append(el('div', 'type-tools', el('label', '', '견본 문구', sample), el('label', '', '미리보기 배율', scale)),
    el('div', 'type-scale', ...previews.map(({ row }) => row)),
  );
  return content;
}

function renderSpacing() {
  const spaces = [1, 2, 3, 4, 5, 6, 8].map(step => {
    const bar = el('i');
    bar.style.width = `var(--k-space-${step})`;
    bar.setAttribute('aria-hidden', 'true');
    return el('div', '', el('code', '', `--k-space-${step}`), bar, el('span', '', `${step * 4}px`));
  });
  return el('div', 'spacing-table', ...spaces);
}

function renderRadii() {
  const radiusScale = [['sm', 8, '버튼·필드'], ['md', 12, '피드백'], ['lg', 16, '카드']] as const;
  const radii = radiusScale.map(([key, size, role]) => {
    const example = el('i');
    example.style.borderRadius = `var(--k-radius-${key})`;
    example.setAttribute('aria-hidden', 'true');
    return el('div', '', example, el('strong', '', role), el('code', '', `--k-radius-${key} · ${size}px`));
  });
  return el('div', 'radius-grid', ...radii);
}

const previews = {
  color: renderColors,
  typography: renderTypography,
  spacing: renderSpacing,
  radius: renderRadii,
};

export type FoundationPreviewName = keyof typeof previews;

export function renderFoundationPreview(name: FoundationPreviewName, signal: AbortSignal) {
  return previews[name](signal);
}
