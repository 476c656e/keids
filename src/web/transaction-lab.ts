import { createButton, createListRow } from '../dom';
import { createActionBar, createAdaptiveSheet, createSegmentedControl } from '../lab/controls';
import { el, icon } from './elements';
import { filteredListPattern } from './navigation';

const kinds = [
  { value: 'all', label: '전체' },
  { value: 'incoming', label: '입금' },
  { value: 'outgoing', label: '출금' },
] as const;

const months = [
  { value: 'all', label: '전체 기간' },
  { value: '2026-12', label: '12월' },
  { value: '2026-11', label: '11월' },
  { value: '2026-10', label: '10월' },
] as const;

const orders = [
  { value: 'newest', label: '최신순' },
  { value: 'oldest', label: '오래된순' },
] as const;

type Kind = (typeof kinds)[number]['value'];
type Month = (typeof months)[number]['value'];
type Order = (typeof orders)[number]['value'];
type Conditions = { month: Month; order: Order };
type Transaction = {
  date: string;
  name: string;
  kind: Exclude<Kind, 'all'>;
  amount: number;
};

const defaultConditions: Conditions = { month: 'all', order: 'newest' };
const transactions: readonly Transaction[] = [
  { date: '2026-12-04', name: '동네 서점', kind: 'outgoing', amount: 18_500 },
  { date: '2026-12-03', name: '모임 정산', kind: 'incoming', amount: 32_000 },
  { date: '2026-12-01', name: '원두 구독', kind: 'outgoing', amount: 14_000 },
  { date: '2026-11-28', name: '도서 환불', kind: 'incoming', amount: 12_000 },
  { date: '2026-11-17', name: '주말 마켓', kind: 'outgoing', amount: 24_600 },
  { date: '2026-10-23', name: '전시 관람', kind: 'outgoing', amount: 16_000 },
];

const formatAmount = new Intl.NumberFormat('ko-KR');
const formatDate = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', timeZone: 'UTC' });

function findTransactions(kind: Kind, { month, order }: Conditions) {
  const direction = order === 'newest' ? -1 : 1;
  return transactions.filter(item =>
    (kind === 'all' || item.kind === kind) && (month === 'all' || item.date.startsWith(month))
  ).sort((first, second) => direction * first.date.localeCompare(second.date));
}

function transactionRow(item: Transaction): HTMLLIElement {
  const incoming = item.kind === 'incoming';
  const date = el('time', '', formatDate.format(new Date(item.date)));
  date.dateTime = item.date;
  const amount = el('span', 'kt-amount', `${incoming ? '+' : '−'}${formatAmount.format(item.amount)}원`);
  amount.dataset.kind = item.kind;

  return el('li', '', createListRow({
    title: item.name,
    description: el('span', '', date, incoming ? ' · 입금' : ' · 출금'),
    trailing: amount,
  }));
}

function labeledControl(control: HTMLElement, label: string, id: string) {
  const heading = el('p', 'kt-control-label', label);
  heading.id = id;
  control.setAttribute('aria-labelledby', id);
  return el('div', 'kt-control', heading, control);
}

function filterInstructions() {
  const heading = el('h2', '', '필터 구성');
  heading.id = 'transaction-filter-heading';
  const descriptions = [
    ['거래 종류', '동급의 선택지를 같은 폭으로 나누고, 선택한 항목은 체크 표시로도 알려줘요.'],
    ['조회 조건', '조회 조건은 좁은 화면의 하단, 넓은 화면의 중앙에 열려요. 같은 화면 안에서 월과 정렬을 고를 수 있어요.'],
    ['확인과 취소', '건수를 보여주는 확정 버튼 하나를 브랜드색으로 강조해요. 취소하면 고르던 조건을 버려요.'],
  ];
  const notes = el('aside', 'kt-notes', heading,
    el('dl', '', ...descriptions.map(([name, description]) => {
      const term = el('dt', '', name);
      return el('div', 'kt-note', term, el('dd', '', description));
    })),
  );
  notes.setAttribute('aria-labelledby', heading.id);
  const patternLink = el('a', 'text-link kt-pattern-link', '필터가 있는 목록 패턴', icon('arrow-right', 14));
  patternLink.href = '#' + filteredListPattern.path;
  notes.append(patternLink);
  return notes;
}

export function renderTransactionLab(signal: AbortSignal): HTMLElement {
  let kind: Kind = 'all';
  let applied = { ...defaultConditions };
  let draft = { ...applied };

  const resultHeading = el('h2', '', '예시 거래내역');
  resultHeading.id = 'transaction-results-heading';
  resultHeading.tabIndex = -1;
  const filterButton = createButton({ label: '필터 설정', variant: 'secondary' });
  filterButton.prepend(icon('sliders-horizontal', 17));
  filterButton.setAttribute('aria-haspopup', 'dialog');

  const period = el('dd');
  const order = el('dd');
  const resultCount = el('p', 'kt-count');
  resultCount.setAttribute('role', 'status');
  const results = el('div', 'kt-results');
  const list = el('ul', 'kt-entries');
  list.setAttribute('aria-label', '조회 결과');

  const kindControl = createSegmentedControl<Kind>({
    label: '거래 종류',
    items: kinds,
    value: kind,
    onChange: value => {
      kind = value;
      renderResults();
    },
  });

  const reset = createButton({ label: '전체 내역 보기', variant: 'secondary' });
  reset.addEventListener('click', () => {
    kind = 'all';
    applied = { ...defaultConditions };
    kindControl.setValue(kind);
    renderResults();
    resultHeading.focus();
  }, { signal });
  const empty = el('div', 'kt-empty', el('p', '', '선택한 조건에 맞는 내역이 없어요.'), reset);

  function renderResults() {
    const matching = findTransactions(kind, applied);
    period.textContent = months.find(item => item.value === applied.month)?.label ?? '';
    order.textContent = orders.find(item => item.value === applied.order)?.label ?? '';
    resultCount.textContent = `결과 ${matching.length}건`;
    list.replaceChildren(...matching.map(transactionRow));
    results.replaceChildren(matching.length ? list : empty);
  }

  function draftCount() {
    return `${findTransactions(kind, draft).length}건 보기`;
  }

  const monthControl = createSegmentedControl<Month>({
    label: '조회 월',
    items: months,
    value: draft.month,
    onChange: month => {
      draft.month = month;
      actions.setPrimaryLabel(draftCount());
    },
  });
  monthControl.element.classList.add('kt-month-picker');
  const orderControl = createSegmentedControl<Order>({
    label: '정렬',
    items: orders,
    value: draft.order,
    onChange: value => {
      draft.order = value;
      actions.setPrimaryLabel(draftCount());
    },
  });
  const actions = createActionBar({
    primaryLabel: draftCount(),
    secondaryLabel: '취소',
    onPrimary: () => {
      applied = { ...draft };
      sheet.close();
      renderResults();
    },
    onSecondary: () => sheet.close(),
  });
  const sheet = createAdaptiveSheet({
    title: '조회 조건',
    content: el('div', 'kt-sheet-options',
      labeledControl(monthControl.element, '조회 월', 'transaction-month-label'),
      labeledControl(orderControl.element, '정렬', 'transaction-order-label'),
    ),
    footer: actions.element,
    signal,
  });
  sheet.element.id = 'transaction-filter-sheet';
  filterButton.setAttribute('aria-controls', sheet.element.id);
  filterButton.addEventListener('click', () => {
    draft = { ...applied };
    monthControl.setValue(draft.month);
    orderControl.setValue(draft.order);
    actions.setPrimaryLabel(draftCount());
    sheet.open(filterButton);
  }, { signal });

  const summary = el('div', 'kt-summary',
    el('dl', 'kt-conditions',
      el('div', '', el('dt', '', '기간'), period),
      el('div', '', el('dt', '', '정렬'), order),
    ),
    resultCount,
  );
  const work = el('section', 'kt-work',
    el('div', 'kt-toolbar', resultHeading, filterButton),
    labeledControl(kindControl.element, '거래 종류', 'transaction-kind-label'),
    summary,
    results,
  );
  work.setAttribute('aria-labelledby', resultHeading.id);

  renderResults();
  return el('article', 'kt-lab',
    el('header', 'kt-header', el('h1', '', '거래내역 필터'),
      el('p', '', '2026년 예시 거래내역에서 거래 종류, 조회 월, 정렬을 바꿔 필요한 내역을 찾아보세요.'),
    ),
    el('div', 'kt-layout', work, filterInstructions()),
    sheet.element,
  );
}
