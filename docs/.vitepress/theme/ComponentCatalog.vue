<script setup lang="ts">
import { computed, ref, type Directive } from 'vue';
import { componentLinks, type ComponentId } from '../../../src/web/navigation';
import { renderCatalogPreview } from '../../../src/web/overview';
import './catalog.css';

const categories = ['전체', '액션', '입력·선택', '레이아웃', '피드백'] as const;
const selected = ref<(typeof categories)[number]>('전체');
const shown = computed(() => componentLinks.filter(item => selected.value === '전체' || item.family === selected.value));

const vPreview: Directive<HTMLElement, ComponentId> = {
  mounted(element, { value }) {
    element.append(renderCatalogPreview(value));
  },
};
</script>

<template>
  <div class="catalog-page vp-raw">
    <div class="catalog-filter-bar">
      <div class="category-filters" role="group" aria-label="컴포넌트 분류">
        <button v-for="category in categories" :key="category" type="button"
          :aria-pressed="category === selected" @click="selected = category">{{ category }}</button>
      </div>
      <p class="catalog-count" role="status">{{ shown.length }}개 컴포넌트</p>
    </div>
    <div class="component-grid">
      <article v-for="item in shown" :key="item.id" :class="['component-tile', 'tile-' + item.id]">
        <div v-preview="item.id" class="mini-stage" data-k-density="compact" />
        <a :href="item.link.path" class="tile-caption" :aria-label="item.link.label + ' 가이드'">
          <div>
            <h2>{{ item.link.label }}</h2>
            <p>{{ item.description }}</p>
          </div>
          <span aria-hidden="true">↗</span>
        </a>
      </article>
    </div>
  </div>
</template>
