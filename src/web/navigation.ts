import type { IconName } from './elements.ts';

export interface GuideLink {
  path: string;
  label: string;
  english: string;
  group: string;
  icon: IconName;
  keywords?: readonly string[];
}

export const overview: GuideLink = { path: '/', label: '개요', english: 'Overview', group: '시작하기', icon: 'layout-grid' };
export const principles: GuideLink = { path: '/principles', label: '설계 원칙', english: 'Principles', group: '시작하기', icon: 'book-open' };

export const foundations: GuideLink[] = [
  { path: '/foundations/color', label: '컬러', english: 'Color', group: '파운데이션', icon: 'palette' },
  { path: '/foundations/typography', label: '타이포그래피', english: 'Typography', group: '파운데이션', icon: 'type' },
  { path: '/foundations/spacing', label: '간격과 형태', english: 'Spacing & Shape', group: '파운데이션', icon: 'ruler' },
];

export const catalog: GuideLink = { path: '/components', label: '전체 컴포넌트', english: 'Components', group: '컴포넌트', icon: 'component' };
export const componentIds = ['button', 'text-field', 'switch', 'checkbox', 'list-row', 'badge', 'card', 'toast'] as const;
export type ComponentId = (typeof componentIds)[number];

function component(id: ComponentId, label: string, english: string, icon: IconName, family: string, description: string) {
  const link: GuideLink = { path: '/components/' + id, label, english, group: '컴포넌트', icon };
  return { id, link, family, description };
}

export const componentLinks = [
  component('button', '버튼', 'Button', 'mouse-pointer', '액션', '사용자의 다음 행동을 실행합니다.'),
  component('text-field', '텍스트 필드', 'Text Field', 'text-cursor-input', '입력·선택', '이름과 같은 짧은 텍스트를 입력받습니다.'),
  component('switch', '스위치', 'Switch', 'toggle-right', '입력·선택', '설정의 켜짐과 꺼짐을 전환합니다.'),
  component('checkbox', '체크박스', 'Checkbox', 'square-check', '입력·선택', '항목을 독립적으로 선택합니다.'),
  component('list-row', '리스트 행', 'List Row', 'list', '레이아웃', '제목과 보조 정보, 조작 요소를 한 행에 배치합니다.'),
  component('badge', '배지', 'Badge', 'tag', '피드백', '짧은 문구로 항목의 상태를 표시합니다.'),
  component('card', '카드', 'Card', 'panel-top', '레이아웃', '함께 읽을 내용을 하나의 표면에 묶습니다.'),
  component('toast', '토스트', 'Toast', 'bell-ring', '피드백', '진행 중인 작업을 방해하지 않고 결과를 알립니다.'),
];

export const profile: GuideLink = { path: '/examples/profile', label: '프로필 설정', english: 'Profile settings', group: '패턴 예제', icon: 'user-round' };
export const filteredListPattern: GuideLink = {
  path: '/patterns/filtered-list', label: '필터가 있는 목록', english: 'Filtered list', group: '화면 패턴', icon: 'list',
  keywords: ['즉시 반영', '확인 후 반영', '임시 조건', '적용', '취소', '결과 0건', '초기화'],
};
export const transactionLab: GuideLink = {
  path: '/lab/transactions', label: '거래내역 필터', english: 'Transaction filters', group: '실험실', icon: 'sliders-horizontal',
  keywords: ['거래 종류', '조회 조건', '확인 버튼', '세그먼트', '시트', '하단 액션'],
};
export const navigation = [overview, principles, ...foundations, catalog, ...componentLinks.map(item => item.link), filteredListPattern, profile, transactionLab];
export const groups = ['시작하기', '파운데이션', '컴포넌트', '화면 패턴', '패턴 예제', '실험실'];
export const siteMenu = [
  ['Design System', `/#${overview.path}`],
  ['Components', `/#${catalog.path}`],
  ['Docs', '/docs/'],
  ['Lab', `/#${transactionLab.path}`],
  ['GitHub', 'https://github.com/476c656e/keids'],
] as const;
export const foundationDescriptions = ['브랜드 팔레트와 의미별 색상', '글자 크기와 정보의 위계', '여백의 단위와 모서리 규칙'];
