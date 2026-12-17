import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import { useData } from 'vitepress';
import { watchEffect } from 'vue';
import SiteMenu from './SiteMenu.vue';
import ComponentPreview from './ComponentPreview.vue';
import '../../../src/keids/styles.css';
import '../../../src/web/component-page.css';
import './style.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('SiteMenu', SiteMenu);
    app.component('ComponentPreview', ComponentPreview);
  },
  setup() {
    const { isDark } = useData();
    if (typeof document !== 'undefined') {
      watchEffect(() => {
        document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light';
      });
    }
  },
} satisfies Theme;
