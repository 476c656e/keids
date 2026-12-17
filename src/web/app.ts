import { renderComponentPage } from './component-page';
import { el, icon } from './elements';
import type { IconName } from './elements';
import { renderFoundation, renderPrinciples } from './foundations';
import { renderFilteredListPattern } from './filtered-list-pattern';
import { catalog, componentLinks, filteredListPattern, foundations, groups, navigation, overview, principles, profile, siteMenu, transactionLab } from './navigation';
import { renderCatalog, renderOverview } from './overview';
import { renderProfile } from './profile';
import { createSearch } from './search';
import { renderTransactionLab } from './transaction-lab';

type Theme = 'system' | 'light' | 'dark';

function wordmark() {
  const symbol = el('span', 'brand-symbol', el('i'), el('i'), el('i'));
  symbol.setAttribute('aria-hidden', 'true');
  const link = el('a', 'wordmark', symbol, el('span', '', 'Keids', el('span', 'wordmark-period', '.')));
  link.href = '#/';
  link.setAttribute('aria-label', 'KEIDS 개요');
  return link;
}

function makeNavigation() {
  const nav = el('nav', 'guide-navigation');
  nav.setAttribute('aria-label', '디자인 가이드');
  for (const group of groups) {
    const section = el('div', 'nav-group', el('p', '', group));
    for (const page of navigation.filter(page => page.group === group)) {
      const link = el('a', '', icon(page.icon, 16, 1.7), el('span', '', page.label));
      link.href = '#' + page.path;
      section.append(link);
    }
    nav.append(section);
  }
  return nav;
}

function makeSiteNavigation(className: string) {
  const nav = el('nav', `site-navigation ${className}`);
  nav.setAttribute('aria-label', '사이트 메뉴');
  for (const [label, href] of siteMenu) {
    const link = el('a', '', label);
    link.href = href.replace(/^\/#/, '#');
    if (label === 'Docs' && location.protocol === 'file:') link.href = 'https://design.keikei.dev/docs/';
    link.lang = 'en';
    if (label === 'GitHub') link.append(icon('arrow-up-right', 13));
    nav.append(link);
  }
  return nav;
}

function readTheme(): Theme {
  try {
    const value = localStorage.getItem('keids.theme');
    if (value === 'light' || value === 'dark') return value;
  } catch { /* Use the system setting when storage is unavailable. */ }
  return 'system';
}

function makeThemeControl(onChange: (value: Theme) => void) {
  const group = el('div', 'theme-buttons');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', '화면 모드');
  const options = [
    ['light', '라이트', 'sun'], ['dark', '다크', 'moon'], ['system', '시스템', 'monitor'],
  ] as const;
  for (const [value, label, symbol] of options) {
    const button = el('button', '', icon(symbol));
    button.type = 'button';
    button.title = label;
    button.dataset.mode = value;
    button.setAttribute('aria-label', label + ' 모드');
    button.onclick = () => onChange(value);
    group.append(button);
  }
  return el('div', 'theme-control', el('span', '', '화면 모드'), group);
}

function iconButton(label: string, name: IconName, className = '') {
  const button = el('button', 'icon-control ' + className, icon(name, 20));
  button.type = 'button';
  button.setAttribute('aria-label', label);
  return button;
}

export function mountGuide(root: HTMLElement) {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let view = new AbortController();
  let theme = readTheme();
  const media = matchMedia('(prefers-color-scheme: dark)');
  const studio = el('div', 'studio');
  const main = el('main', 'main-content');
  main.id = 'guide-main';
  main.tabIndex = -1;
  const skip = el('a', 'skip-link', '본문으로 건너뛰기');
  skip.href = '#guide-main';
  skip.onclick = e => { e.preventDefault(); main.focus(); };
  const search = createSearch();
  const drawer = el('dialog', 'nav-dialog');
  drawer.setAttribute('aria-label', '내비게이션');
  const closeDrawer = iconButton('내비게이션 닫기', 'x');
  closeDrawer.onclick = () => drawer.close();
  drawer.onclick = e => {
    if (e.target === drawer || (e.target instanceof Element && e.target.closest('a'))) drawer.close();
  };
  const sideNav = makeNavigation();
  const drawerNav = makeNavigation();
  const topSiteNav = makeSiteNavigation('site-navigation--topbar');
  const drawerSiteNav = makeSiteNavigation('site-navigation--drawer');
  const drawerLinks = el('div', 'drawer-links', drawerSiteNav, drawerNav);

  function applyTheme() {
    document.documentElement.dataset.theme = theme === 'system' ? media.matches ? 'dark' : 'light' : theme;
    for (const button of studio.querySelectorAll<HTMLButtonElement>('[data-mode]')) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === theme));
    }
  }
  function setTheme(next: Theme) {
    theme = next;
    try { localStorage.setItem('keids.theme', next); } catch { /* Apply the choice for this visit. */ }
    applyTheme();
  }
  const side = el('aside', 'sidebar', el('div', 'brand-row', wordmark()), sideNav, makeThemeControl(setTheme));
  drawer.append(el('div', 'drawer-body', el('div', 'brand-row', wordmark(), closeDrawer), drawerLinks, makeThemeControl(setTheme)));
  const drawerTrigger = iconButton('내비게이션 열기', 'menu', 'drawer-trigger');
  drawerTrigger.onclick = () => drawer.showModal();
  const groupLabel = el('span', 'crumb-group');
  const pageLabel = el('strong');
  const book = icon('book-open');
  book.classList.add('crumb-icon');
  const crumb = el('div', 'topbar-path', drawerTrigger, book, groupLabel, icon('chevron-right', 13), pageLabel);
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  const searchButton = el('button', 'search-trigger', icon('search'), el('span', '', '가이드 검색'), el('kbd', '', shortcut));
  searchButton.type = 'button';
  searchButton.setAttribute('aria-label', '가이드 검색');
  searchButton.setAttribute('aria-keyshortcuts', 'Meta+K Control+K');
  searchButton.onclick = search.open;
  const topbar = el('header', 'topbar', topSiteNav, el('div', 'guide-tools', crumb, searchButton));
  studio.append(skip, side, el('div', 'studio-body', topbar, main), search.dialog, drawer);
  root.replaceChildren(studio);
  applyTheme();
  media.addEventListener('change', applyTheme, { signal });
  const wide = matchMedia('(min-width: 861px)');
  wide.addEventListener('change', () => { if (wide.matches && drawer.open) drawer.close(); }, { signal });
  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (main.querySelector('dialog[open]')) return;
      if (drawer.open) drawer.close();
      search.open();
    }
  }, { signal });

  function render(focus: boolean) {
    view.abort();
    view = new AbortController();
    const path = location.hash.slice(1).replace(/\/$/, '') || '/';
    const active = navigation.find(page => page.path === path);
    const component = componentLinks.find(item => item.link === active);
    const foundation = foundations.find(page => page === active);
    const label = active?.label ?? '페이지 없음';
    document.title = label + ' · KEIDS Design System';
    groupLabel.textContent = active?.group ?? '가이드';
    pageLabel.textContent = label;
    let sitePath = overview.path;
    if (active === catalog || component) sitePath = catalog.path;
    if (active === transactionLab) sitePath = transactionLab.path;
    for (const nav of [topSiteNav, drawerSiteNav]) {
      for (const link of nav.querySelectorAll('a')) {
        if (active && link.hash === `#${sitePath}`) {
          link.setAttribute('aria-current', sitePath === path ? 'page' : 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
    for (const [nav, scrollArea] of [[sideNav, sideNav], [drawerNav, drawerLinks]]) {
      for (const link of nav.querySelectorAll('a')) {
        if (link.hash === '#' + path) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      const selected = nav.querySelector<HTMLElement>('[aria-current="page"]');
      if (scrollArea.clientHeight && selected) {
        const item = selected.getBoundingClientRect();
        const box = scrollArea.getBoundingClientRect();
        if (item.top < box.top) scrollArea.scrollTop -= box.top - item.top;
        else if (item.bottom > box.bottom) scrollArea.scrollTop += item.bottom - box.bottom;
      }
    }
    let page: HTMLElement;
    if (active === overview) page = renderOverview();
    else if (active === principles) page = renderPrinciples();
    else if (foundation) page = renderFoundation(foundation, view.signal);
    else if (active === catalog) page = renderCatalog();
    else if (component) page = renderComponentPage(component.id, view.signal);
    else if (active === filteredListPattern) page = renderFilteredListPattern();
    else if (active === profile) page = renderProfile(view.signal);
    else if (active === transactionLab) page = renderTransactionLab(view.signal);
    else {
      const home = el('a', 'text-link', '개요로 이동 ', icon('arrow-right'));
      home.href = '#/';
      page = el('article', 'standalone-intro', el('h1', '', '페이지를 찾을 수 없습니다'), home);
    }
    main.replaceChildren(page);
    if (focus) {
      if (drawer.open) drawer.close();
      if (search.dialog.open) search.dialog.close();
      window.scrollTo({ top: 0 });
      main.focus({ preventScroll: true });
    }
  }
  render(false);
  window.addEventListener('hashchange', () => render(true), { signal });
  return () => { view.abort(); lifetime.abort(); };
}
