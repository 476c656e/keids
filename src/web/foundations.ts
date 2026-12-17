import { el, icon } from './elements';
import { profile } from './navigation';
import type { GuideLink } from './navigation';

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
    el('div', 'section-heading detail-section-heading', el('h2', '', '의미별 색상')),
    el('p', 'section-note', '색상을 누르면 현재 화면 모드의 HEX 값을 복사합니다.'),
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
  const radiusScale = [['sm', 8, '버튼·필드'], ['md', 12, '피드백'], ['lg', 16, '카드']] as const;
  const radii = radiusScale.map(([key, size, role]) => {
    const example = el('i');
    example.style.borderRadius = `var(--k-radius-${key})`;
    example.setAttribute('aria-hidden', 'true');
    return el('div', '', example, el('strong', '', role), el('code', '', `--k-radius-${key} · ${size}px`));
  });
  const content = document.createDocumentFragment();
  content.append(el('h2', 'foundation-subtitle', '간격 척도'), el('div', 'spacing-table', ...spaces),
    el('h2', 'foundation-subtitle', '모서리'), el('div', 'radius-grid', ...radii),
  );
  return content;
}

function pageIntro(english: string, title: string, description: string) {
  const label = el('span', 'page-term', english);
  label.lang = 'en';
  return el('header', 'page-intro', label, el('h1', '', title), el('p', '', description));
}

export function renderFoundation(page: GuideLink, signal: AbortSignal): HTMLElement {
  const kind = page.path.split('/').at(-1);
  if (kind === 'color') {
    return el('article', 'foundation-page',
      pageIntro(page.english, page.label, '역할에 이름을 붙인 색상 토큰이 화면 모드에 맞는 값을 제공합니다.'), renderColors(signal));
  }
  if (kind === 'typography') {
    return el('article', 'foundation-page',
      pageIntro(page.english, page.label, '제목부터 보조 설명까지 여섯 가지 글자 단계를 비교해 보세요.'), renderTypography(signal));
  }
  return el('article', 'foundation-page',
    pageIntro(page.english, page.label, '4px 단위의 간격과 세 가지 모서리로 정보의 관계를 표현합니다.'), renderSpacing());
}

const principles = [
  ['역할이 보이는 색', '주요 버튼과 선택 상태에는 화면 모드에 맞는 그래파이트 계열을 씁니다. 배지는 옅은 바탕과 짧은 문구로 상태를 전하고, 토스트는 진한 그래파이트 표면으로 작업 결과를 구별합니다.'],
  ['설정의 정렬과 조작 밀도', '넓은 설정 카드에서는 항목 이름과 설명을 왼쪽에, 입력과 스위치를 오른쪽에 맞춥니다. 정밀 포인터에서는 컨트롤 표면을 작게 쓸 수 있고, 스위치는 레이블을 포함해 최소 44px 높이로 누를 수 있습니다.'],
  ['한 행에 하나의 조작', '알림 이름, 설명, 스위치를 조합합니다. 스위치가 키보드 입력과 상태 전달을 맡고, 프로필 폼이 두 설정의 저장 시점과 결과 안내를 맡습니다.'],
];

export function renderPrinciples(): HTMLElement {
  const sections = principles.map(([title, text]) => el('section', '', el('h2', '', title), el('p', '', text)));
  const example = el('a', 'text-link principles-example', '프로필 설정에서 사용해 보기', icon('arrow-right', 16));
  example.href = `#${profile.path}`;
  return el('article', 'principles-page',
    pageIntro('Principles', '설계 원칙', 'KEIDS v0.1은 한국어 제품 화면에서 사용자가 정보를 읽고, 선택하고, 행동의 결과를 확인하는 과정을 다룹니다.'),
    el('div', 'principles-list', ...sections), example,
  );
}
