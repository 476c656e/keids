import { el, icon } from './elements';
import { navigation } from './navigation';

const normalize = (text: string) => text.normalize().toLowerCase().replace(/[\s-]/g, '');

export function createSearch() {
  const dialog = el('dialog', 'search-dialog');
  dialog.setAttribute('aria-labelledby', 'search-title');
  const title = el('h2', 'visually-hidden', '가이드 검색');
  title.id = 'search-title';
  const input = el('input');
  input.placeholder = '가이드나 컴포넌트 검색';
  input.setAttribute('aria-label', '검색어');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-controls', 'search-results');
  input.setAttribute('aria-autocomplete', 'list');
  const close = el('button', 'icon-control', icon('x', 18));
  close.type = 'button';
  close.setAttribute('aria-label', '검색 닫기');
  close.onclick = () => dialog.close();
  const results = el('div', 'search-results');
  results.id = 'search-results';
  results.setAttribute('role', 'listbox');
  results.setAttribute('aria-label', '검색 결과');
  const empty = el('p', 'search-empty', '일치하는 가이드가 없습니다.');
  empty.setAttribute('role', 'status');
  const help = el('div', 'search-help', icon('arrow-up'), icon('arrow-down'), '이동', icon('corner-down-left'), '열기', el('kbd', '', 'esc'), '닫기');
  help.setAttribute('aria-hidden', 'true');
  dialog.append(el('div', 'search-body', title, el('div', 'search-input-row', icon('search', 21), input, close), results, empty, help));
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  let matches = navigation;
  let selected = 0;

  function select(index: number, scroll = false) {
    results.children[selected]?.setAttribute('aria-selected', 'false');
    selected = index;
    const option = results.children[index];
    if (!option) { input.removeAttribute('aria-activedescendant'); return; }
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: 'nearest' });
  }

  function visit(index: number) {
    const page = matches[index];
    if (!page) return;
    location.hash = page.path;
    dialog.close();
  }

  function filter() {
    const query = normalize(input.value);
    matches = navigation.filter(item => normalize([item.label, item.english, item.group, ...(item.keywords ?? [])].join(' ')).includes(query));
    results.replaceChildren(...matches.map((item, index) => {
      const option = el('div', '', icon(item.icon, 17), el('span', '', item.label), el('small', '', item.group));
      option.id = 'search-option-' + index;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.onmousemove = () => select(index);
      option.onclick = () => visit(index);
      return option;
    }));
    empty.hidden = matches.length > 0;
    results.scrollTop = 0;
    select(0);
  }

  input.oninput = filter;
  input.onkeydown = e => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (matches.length) select((selected + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length, true);
    } else if (e.key === 'Enter') { e.preventDefault(); visit(selected); }
  };
  return {
    dialog,
    open() {
      if (!dialog.open) {
        input.value = '';
        filter();
        dialog.showModal();
      }
      input.focus();
    },
  };
}
