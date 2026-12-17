export const catalog = { path: '/design-system/components/', label: '전체 컴포넌트' };
export const filteredListPattern = { path: '/design-system/patterns/filtered-list', label: '필터가 있는 목록' };

export const componentIds = ['button', 'text-field', 'switch', 'checkbox', 'list-row', 'badge', 'card', 'toast'] as const;
export type ComponentId = (typeof componentIds)[number];

function component(id: ComponentId, label: string, english: string, family: string, description: string) {
  const link = { path: catalog.path + id, label, english };
  return { id, link, family, description };
}

export const componentLinks = [
  component('button', '버튼', 'Button', '액션', '사용자의 다음 행동을 실행합니다.'),
  component('text-field', '텍스트 필드', 'Text Field', '입력·선택', '이름과 같은 짧은 텍스트를 입력받습니다.'),
  component('switch', '스위치', 'Switch', '입력·선택', '설정의 켜짐과 꺼짐을 전환합니다.'),
  component('checkbox', '체크박스', 'Checkbox', '입력·선택', '항목을 독립적으로 선택합니다.'),
  component('list-row', '리스트 행', 'List Row', '레이아웃', '제목과 보조 정보, 조작 요소를 한 행에 배치합니다.'),
  component('badge', '배지', 'Badge', '피드백', '짧은 문구로 항목의 상태를 표시합니다.'),
  component('card', '카드', 'Card', '레이아웃', '함께 읽을 내용을 하나의 표면에 묶습니다.'),
  component('toast', '토스트', 'Toast', '피드백', '진행 중인 작업을 방해하지 않고 결과를 알립니다.'),
];
