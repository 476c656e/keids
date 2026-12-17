import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import { useData, useRoute } from 'vitepress';
import { onMounted, onUnmounted, watch, watchEffect } from 'vue';
import ComponentCatalog from './ComponentCatalog.vue';
import ComponentCode from './ComponentCode.vue';
import ComponentPreview from './ComponentPreview.vue';
import FoundationPreview from './FoundationPreview.vue';
import TaskExample from './TaskExample.vue';
import MarkdownDownload from './MarkdownDownload.vue';
import '../../../src/keids/styles.css';
import '../../../src/lab/controls.css';
import '../../../src/web/component-page.css';
import '../../../src/web/transaction-lab.css';
import './style.css';

function restoreSearchFocus(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !(event.target instanceof Element)) return;
  if (!event.target.closest('.VPLocalSearchBox')) return;
  // Restore focus after VitePress unmounts the search overlay.
  requestAnimationFrame(() => {
    if (document.activeElement === document.body) {
      document.querySelector<HTMLButtonElement>('#local-search button')?.focus({ preventScroll: true });
    }
  });
}

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ComponentCatalog', ComponentCatalog);
    app.component('ComponentCode', ComponentCode);
    app.component('ComponentPreview', ComponentPreview);
    app.component('FoundationPreview', FoundationPreview);
    app.component('TaskExample', TaskExample);
    app.component('MarkdownDownload', MarkdownDownload);
  },
  setup() {
    const { isDark } = useData();
    const route = useRoute();
    onMounted(() => document.addEventListener('keydown', restoreSearchFocus));
    onUnmounted(() => document.removeEventListener('keydown', restoreSearchFocus));
    if (typeof document !== 'undefined') {
      watch(() => route.path, () => {
        const main = document.querySelector('main');
        if (!main) return;
        main.tabIndex = -1;
        main.focus({ preventScroll: true });
      }, { flush: 'post' });
      watchEffect(() => {
        document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light';
      });
    }
  },
} satisfies Theme;
