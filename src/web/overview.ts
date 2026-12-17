import {
  createBadge, createButton, createCard, createCheckbox, createListRow,
  createSwitch, createTextField, createToast, setButtonState,
} from '../dom';
import heroUrl from '/images/keids-materials.webp?url';
import { el, icon } from './elements';
import {
  catalog, componentLinks, filteredListPattern, foundationDescriptions, foundations, principles, profile, transactionLab,
} from './navigation';
import type { ComponentId } from './navigation';

function guideLink(path: string, className: string, ...children: (string | Node)[]) {
  const link = el('a', className, ...children);
  link.href = `#${path}`;
  return link;
}

function artworkPanel(kind: string, illustration: HTMLElement) {
  const panel = el('div', `art-panel art-${kind}`, illustration);
  panel.setAttribute('aria-hidden', 'true');
  return panel;
}

function foundationArtwork(index: number) {
  if (index === 0) {
    const chips = ['ink', 'control-line', 'control-surface', 'accent-soft', 'brand'].map((token, position) => {
      const chip = el('i', '', el('b'));
      chip.style.setProperty('--chip', `var(--k-${token})`);
      chip.style.setProperty('--turn', `${(position - 2) * 11}deg`);
      return chip;
    });
    return artworkPanel('color', el('div', 'swatch-fan', ...chips));
  }

  if (index === 1) {
    return artworkPanel('type', el('div', 'type-rules', el('span', '', 'Aa'), el('i', '', '가')));
  }

  const shapes = [8, 12, 16].map((radius, position) => {
    const shape = el('i');
    shape.style.setProperty('--size', `${36 + position * 11}px`);
    shape.style.setProperty('--round', `${radius}px`);
    return el('div', '', shape, el('span', '', String(radius)));
  });
  return artworkPanel('spacing', el('div', 'shape-stack', ...shapes));
}

function foundationTiles() {
  const tiles = foundations.map((page, index) => guideLink(
    page.path,
    'foundation-tile',
    foundationArtwork(index),
    el('div', 'tile-caption',
      el('div', '', el('h3', '', page.label), el('p', '', foundationDescriptions[index])),
      icon('arrow-up-right', 17),
    ),
  ));
  return el('div', 'foundation-grid', ...tiles);
}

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

function componentPreview(id: ComponentId, inCatalog: boolean): HTMLElement {
  switch (id) {
    case 'button':
      return buttonPreview();
    case 'text-field':
      return el('div', 'mini-field', createTextField({ label: '이름', placeholder: '이름을 입력하세요' }).element);
    case 'switch': {
      const enabled = createSwitch({ label: '알림 받기', checked: true }).element;
      return inCatalog
        ? el('div', 'mini-choices', enabled, createSwitch({ label: '야간 알림' }).element)
        : enabled;
    }
    case 'checkbox': {
      const selected = createCheckbox({ label: '선택 항목', checked: true }).element;
      return inCatalog
        ? el('div', 'mini-choices', selected, createCheckbox({ label: '업데이트 소식' }).element)
        : selected;
    }
    case 'list-row':
      return listRowPreview();
    case 'badge':
      return el('div', inCatalog ? 'mini-badges' : 'mini-actions',
        createBadge('초안'), createBadge('진행 중', 'brand'), createBadge('완료', 'success'), createBadge('확인 필요', 'danger'),
      );
    case 'card':
      return cardPreview();
    case 'toast':
      return toastPreview();
  }
}

function componentTile({ id, link, description }: (typeof componentLinks)[number], inCatalog = false) {
  const caption = el('p', '', inCatalog ? description : link.english);
  caption.lang = inCatalog ? 'ko' : 'en';
  const anchor = guideLink(link.path, 'tile-caption',
    el('div', '', el(inCatalog ? 'h2' : 'h3', '', link.label), caption),
    icon('arrow-up-right', 17),
  );
  anchor.setAttribute('aria-label', `${link.label} 가이드`);
  const stage = el('div', 'mini-stage', componentPreview(id, inCatalog));
  stage.dataset.kDensity = 'compact';
  return el('article', `component-tile tile-${id}`, stage, anchor);
}

function hero() {
  const artwork = el('img', 'hero-art');
  artwork.src = heroUrl;
  artwork.width = 1774;
  artwork.height = 887;
  artwork.alt = '';
  artwork.fetchPriority = 'high';

  const marker = el('i');
  marker.setAttribute('aria-hidden', 'true');
  const title = el('h1', '', 'KEIDS', el('br'), 'Design System');
  title.id = 'overview-title';
  title.lang = 'en';
  const content = el('div', 'hero-content',
    el('span', 'release-tag', marker, 'v0.1.0'),
    title,
    el('p', '', '색과 글자, 컴포넌트의 사용 기준을 한곳에서 살펴보세요.'),
    guideLink(catalog.path, 'hero-link', '컴포넌트 탐색', icon('arrow-right', 16)),
  );
  const section = el('section', 'hero', artwork, content);
  section.setAttribute('aria-labelledby', title.id);
  return section;
}

function overviewSection(id: string, title: string, link: HTMLAnchorElement, content: HTMLElement) {
  const heading = el('h2', '', title);
  heading.id = id;
  const section = el('section', 'overview-section', el('div', 'section-heading', heading, link), content);
  section.setAttribute('aria-labelledby', id);
  return section;
}

export function renderOverview(): HTMLElement {
  const featured = new Set<ComponentId>(['button', 'text-field', 'switch']);
  const tiles = componentLinks.filter(({ id }) => featured.has(id)).map(item => componentTile(item));
  const examples = [
    [filteredListPattern, '필터가 있는 목록', '목록의 조건을 적용하고 취소하거나 결과가 없을 때의 기준을 확인하세요.'],
    [profile, '프로필 설정 예제', '입력부터 저장 피드백까지 컴포넌트를 함께 사용해 보세요.'],
    [transactionLab, '거래내역 필터 실험', '세그먼트로 전환하고 시트에서 조회 조건을 적용해 보세요.'],
  ] as const;
  return el('div', 'overview-page', hero(),
    overviewSection('foundation-heading', '파운데이션',
      guideLink(principles.path, 'text-link', '설계 원칙', icon('arrow-up-right', 14)), foundationTiles()),
    overviewSection('components-heading', '컴포넌트',
      guideLink(catalog.path, 'text-link', `전체 ${componentLinks.length}개 보기`, icon('arrow-right', 15)),
      el('div', 'component-grid', ...tiles)),
    el('div', 'overview-examples', ...examples.map(([page, title, description]) => guideLink(page.path, 'example-link',
      el('span', 'example-link-icon', icon(page.icon, 21)),
      el('span', '', el('strong', '', title), el('small', '', description)),
      icon('chevron-right', 19),
    ))),
  );
}

export function renderCatalog(): HTMLElement {
  const filters = el('div', 'category-filters');
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', '컴포넌트 분류');
  const status = el('p', 'catalog-count');
  status.setAttribute('role', 'status');
  const grid = el('div', 'component-grid');
  let cards = new Map<ComponentId, HTMLElement>();
  let selectedFamily = '';

  const buttons = ['전체', '액션', '입력·선택', '레이아웃', '피드백'].map(family => {
    const button = el('button', '', family);
    button.type = 'button';
    button.addEventListener('click', () => selectFamily(family));
    return { family, button };
  });

  function selectFamily(family: string) {
    if (family === selectedFamily) return;
    selectedFamily = family;
    for (const { family: value, button } of buttons) {
      button.setAttribute('aria-pressed', String(value === family));
    }
    const shown = componentLinks.filter(item => family === '전체' || item.family === family);
    cards = new Map(shown.map(item => [item.id, cards.get(item.id) ?? componentTile(item, true)]));
    grid.replaceChildren(...cards.values());
    status.textContent = `${shown.length}개 컴포넌트`;
  }

  filters.append(...buttons.map(({ button }) => button));
  selectFamily('전체');
  const term = el('span', 'page-term', 'Components');
  term.lang = 'en';
  return el('article', 'catalog-page',
    el('header', 'page-intro', term, el('h1', '', '컴포넌트'),
      el('p', '', 'KEIDS의 기본 컴포넌트를 조작하고 상태별 사용법과 코드를 확인하세요.'),
      el('div', 'catalog-resources',
        guideLink(filteredListPattern.path, 'text-link', '필터가 있는 목록 패턴', icon('arrow-right', 14)))),
    el('div', 'catalog-filter-bar', filters, status), grid,
  );
}
