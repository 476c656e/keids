import patternUrl from '../../docs/filtered-list.md?url&inline';
import { el } from './elements';
import { catalog, transactionLab } from './navigation';

function section(id: string, title: string, ...children: Node[]) {
  const heading = el('h2', '', title);
  heading.id = id;
  const area = el('section', 'kf-section', heading, ...children);
  area.setAttribute('aria-labelledby', id);
  return area;
}

function exampleLink(path: string, label: string) {
  const link = el('a', 'kf-link', label);
  link.href = `#${path}`;
  return link;
}

export function renderFilteredListPattern(): HTMLElement {
  const download = el('a', 'kf-link kf-download', '패턴 명세 내려받기');
  download.href = patternUrl;
  download.download = 'filtered-list.md';

  const timing = section('filtered-list-timing', '상황에 따라 적용 시점 선택',
    el('dl', 'kf-comparison',
      el('div', '', el('dt', '', '즉시 반영'),
        el('dd', '',
          el('p', '', '한 번의 선택으로 조회 의도가 완성되고 빠르게 되돌릴 수 있을 때, 선택과 함께 목록을 갱신해요.'),
          el('p', '', '카탈로그에서 ‘입력·선택’을 고르면 3개, ‘전체’를 고르면 8개가 보여요. 거래 종류를 고를 때도 목록에 즉시 반영돼요.'),
          exampleLink(catalog.path, '컴포넌트 카탈로그 예제 열기'),
        ),
      ),
      el('div', '', el('dt', '', '확인 후 반영'),
        el('dd', '',
          el('p', '', '조건을 함께 비교해야 하거나 선택할 때마다 조회하느라 흐름이 끊길 때 사용해요.'),
          el('p', '', '편집 중에는 현재 목록과 건수를 유지해요. 예상 건수를 보여줄 수 있으면 시트에서 ‘N건 보기’, 아직 알 수 없으면 ‘적용’으로 확정해요.'),
          el('p', 'kf-example', el('strong', '', '11월 · 오래된순 → 2건'),
            ' 기본 6건에서 이 조건을 골랐다가 취소하면 6건이 그대로 보여요. ‘2건 보기’를 누르면 주말 마켓, 도서 환불 순서로 표시돼요.',
          ),
          exampleLink(transactionLab.path, '거래내역 필터 예제 열기'),
        ),
      ),
    ),
  );

  const layoutItems = [
    ['제목', '어떤 내역의 목록인지 보여줘요.'],
    ['현재 조건', '목록 근처에 적용된 조건과 값을 표시해요. 예를 들어 거래 종류, 기간, 정렬을 확인할 수 있어요.'],
    ['결과 요약과 목록', '결과 건수와 목록을 가까이 배치하고 조건이 적용되면 함께 갱신해요.'],
    ['빈 상태', '결과가 없는 이유를 알려주고 목록을 다시 볼 수 있는 행동을 제공해요.'],
  ];
  const layout = section('filtered-list-layout', '목록에 보여줄 정보',
    el('dl', 'kf-layout', ...layoutItems.map(([name, detail]) =>
      el('div', '', el('dt', '', name), el('dd', '', detail)),
    )),
  );

  const cancellation = section('filtered-list-cancellation', '취소와 재열기',
    el('p', '', '확인 후 반영하는 시트에서 취소, 닫기, Escape 또는 허용된 배경 닫기를 사용하면 편집값을 폐기해요. 목록과 적용 조건, 정렬은 유지하고 포커스를 시트를 연 버튼으로 돌려요.'),
    el('p', '', '시트를 다시 열면 마지막으로 적용한 값부터 편집해요. 즉시 반영하는 필터는 이전 값이나 ‘전체’를 다시 선택해 되돌릴 수 있어요.'),
  );

  const empty = section('filtered-list-empty', '결과가 0건일 때',
    el('p', '', el('strong', '', '입금 + 10월 → 0건'),
      ' 거래 종류에서 ‘입금’을 고르고 시트에서 ‘10월’을 선택하면 ‘0건 보기’로 확정할 수 있어요. 목록에 현재 조건과 ‘결과 0건’을 함께 표시해요.',
    ),
    el('p', '', '거래내역 예제에서 ‘전체 내역 보기’를 누르면 ‘전체 · 전체 기간 · 최신순’으로 6건을 복구하고 포커스가 목록 제목으로 이동해요. 초기화 범위와 기본 정렬은 제품별로 명시해요.'),
    el('p', '', '원본 내역이 없으면 데이터를 추가하거나 불러오는 방법을, 조회에 실패하면 오류와 재시도 방법을 알려줘요.'),
  );

  return el('article', 'kf-guide',
    el('header', 'page-intro',
      el('h1', '', '필터가 있는 목록'),
      el('p', '', '사용자가 목록을 좁히고, 어떤 조건이 적용됐는지 확인하며, 필요할 때 전체 내역으로 돌아올 수 있게 설계해요.'),
      download,
    ),
    timing, layout, cancellation, empty,
  );
}
