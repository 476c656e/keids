import { defineConfig } from 'vitepress';
import { legacyHashRedirect, legacyPaths } from './redirects';
import { sidebar } from './sidebar';

export default defineConfig({
  lang: 'ko-KR',
  title: 'KEIDS Docs',
  description: 'KEIDS 디자인 시스템 사용법과 실시간 예제, 웹 개발과 인프라, 프로젝트 설계 기록',
  base: '/',
  outDir: '../dist',
  cleanUrls: true,
  ...legacyPaths,
  markdown: {
    theme: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
    config(md) {
      // Downloadable Markdown keeps public URLs. Render these as same-site links on every host.
      const normalize = md.normalizeLink;
      md.normalizeLink = url => normalize(url.replace(/^https:\/\/design\.keikei\.dev(?=\/(?:design-system|lab|projects)\/)/, ''));
    },
  },
  appearance: { storageKey: 'keids.theme' },
  head: [
    ['script', {}, legacyHashRedirect],
    ['link', { rel: 'icon', href: '/keids-mark.png' }],
    ['meta', { name: 'theme-color', content: '#212225' }],
    ['script', {}, `(() => {
      const html = document.documentElement;
      let mode;
      try {
        mode = localStorage.getItem('keids.theme');
        if (mode === 'system') localStorage.setItem('keids.theme', 'auto');
      } catch {}
      const dark = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
      html.dataset.theme = dark ? 'dark' : 'light';
      html.classList.toggle('dark', dark);
    })()`],
  ],
  themeConfig: {
    siteTitle: 'Keids.',
    logoLink: '/',
    nav: [
      { text: 'Design System', link: '/design-system/introduction', activeMatch: '^/design-system/(?!components)' },
      { text: 'Components', link: '/design-system/components/', activeMatch: '^/design-system/components/' },
      { text: 'Engineering', link: '/engineering/frontend/vite', activeMatch: '^/engineering/' },
      { text: 'Lab', link: '/lab/transactions', activeMatch: '^/lab/' },
      { text: 'GitHub', link: 'https://github.com/476c656e/keids' },
    ],
    sidebar,
    outline: { level: [2, 3], label: '이 페이지에서' },
    docFooter: { prev: '이전 문서', next: '다음 문서' },
    sidebarMenuLabel: '문서 목록',
    returnToTopLabel: '맨 위로',
    skipToContentLabel: '본문으로 건너뛰기',
    darkModeSwitchLabel: '화면 모드',
    darkModeSwitchTitle: '다크 모드로 전환',
    lightModeSwitchTitle: '라이트 모드로 전환',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '문서 검색', buttonAriaLabel: '문서 검색' },
          modal: {
            displayDetails: '상세 내용 표시',
            resetButtonTitle: '검색어 지우기',
            backButtonTitle: '검색 닫기',
            noResultsText: '일치하는 문서가 없습니다.',
            footer: {
              selectText: '열기', selectKeyAriaLabel: '엔터',
              navigateText: '이동', navigateUpKeyAriaLabel: '위', navigateDownKeyAriaLabel: '아래',
              closeText: '닫기', closeKeyAriaLabel: '이스케이프',
            },
          },
        },
      },
    },
  },
});
