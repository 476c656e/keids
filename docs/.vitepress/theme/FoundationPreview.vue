<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { renderFoundationPreview, type FoundationPreviewName } from '../../../src/web/foundations';

const props = defineProps<{ name: FoundationPreviewName }>();
const stage = ref<HTMLDivElement>();

watchEffect(onCleanup => {
  const element = stage.value;
  if (!element) return;
  const controller = new AbortController();
  element.replaceChildren(renderFoundationPreview(props.name, controller.signal));
  onCleanup(() => controller.abort());
});
</script>

<template>
  <div ref="stage" class="foundation-preview vp-raw" />
</template>

<style>
.foundation-preview {
  container-type: inline-size;
  min-inline-size: 0;
  margin-block: var(--k-space-4) var(--k-space-6);
  color: var(--k-ink);
}

.foundation-preview .brand-color-sample {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  min-block-size: 150px;
  gap: var(--k-space-4);
  margin-block-end: var(--k-space-4);
  padding: clamp(16px, 4vw, 32px);
  border-radius: var(--k-radius-lg);
  color: #fff;
  background: var(--k-brand);
}

.foundation-preview .brand-color-sample span,
.foundation-preview .brand-color-sample strong {
  display: block;
}

.foundation-preview .brand-color-sample span { font-size: var(--k-type-caption); }
.foundation-preview .brand-color-sample strong { font-size: var(--k-type-title); line-height: 1.15; }

.foundation-preview code {
  font-family: var(--k-mono);
  font-size: var(--k-type-caption);
  overflow-wrap: anywhere;
}

.foundation-preview .color-token-grid {
  display: grid;
  gap: var(--k-space-2);
}

.foundation-preview .color-token {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--k-space-2);
  min-inline-size: 0;
  padding: var(--k-space-3);
  border: 1px solid var(--k-group-line);
  border-radius: var(--k-radius-md);
  color: var(--k-ink);
  background: var(--k-surface);
  text-align: start;
  cursor: pointer;
}

.foundation-preview .color-token:hover { border-color: var(--k-control-line); }
.foundation-preview .color-token strong,
.foundation-preview .color-token code { display: block; }
.foundation-preview .color-token strong { font-size: var(--k-type-caption); overflow-wrap: anywhere; }
.foundation-preview .color-token code { font-size: 0.75rem; }

.foundation-preview .color-disc {
  inline-size: 28px;
  block-size: 28px;
  border: 1px solid var(--k-group-line);
  border-radius: var(--k-radius-sm);
}

.foundation-preview .color-value {
  display: inline-flex;
  align-items: center;
  gap: var(--k-space-1);
  font: 0.75rem/1.45 var(--k-mono);
  white-space: nowrap;
}

.foundation-preview .foundation-status {
  min-block-size: 1.5em;
  margin-block-start: var(--k-space-2);
  font-size: var(--k-type-caption);
  color: var(--k-accent);
}

.foundation-preview .type-tools {
  display: grid;
  gap: var(--k-space-3);
  padding: var(--k-space-4);
  border-radius: var(--k-radius-md);
  background: var(--k-subtle);
}

.foundation-preview .type-tools label {
  display: grid;
  gap: var(--k-space-1);
  min-inline-size: 0;
  font-size: var(--k-type-label);
  font-weight: 650;
}

.foundation-preview .type-tools :is(input, select) {
  inline-size: 100%;
  min-inline-size: 0;
  min-block-size: var(--k-control-md);
  padding: var(--k-space-2);
  border: 1px solid var(--k-control-line);
  border-radius: var(--k-radius-sm);
  color: var(--k-ink);
  background: var(--k-field-surface);
  font: inherit;
}

.foundation-preview :is(button, input, select):focus-visible {
  outline: 2px solid var(--k-focus);
  outline-offset: 2px;
}

.foundation-preview .type-scale-row {
  display: grid;
  align-items: center;
  gap: var(--k-space-2) var(--k-space-4);
  padding-block: var(--k-space-4);
  border-block-end: 1px solid var(--k-group-line);
}

.foundation-preview .type-scale-row > div { display: flex; flex-wrap: wrap; gap: var(--k-space-1) var(--k-space-2); }
.foundation-preview .type-scale-row strong { font-size: var(--k-type-label); }
.foundation-preview .type-scale-row small { color: var(--k-muted); }
.foundation-preview .type-scale-row > span { min-inline-size: 0; line-height: 1.25; overflow-wrap: anywhere; }

.foundation-preview .spacing-table > div {
  display: grid;
  grid-template-columns: minmax(0, 9rem) minmax(32px, 1fr) auto;
  align-items: center;
  gap: var(--k-space-2);
  padding-block: var(--k-space-2);
  border-block-start: 1px solid var(--k-group-line);
}

.foundation-preview .spacing-table i { block-size: 12px; border-radius: 3px; background: var(--k-accent); }
.foundation-preview .spacing-table span { font-size: var(--k-type-caption); }

.foundation-preview .radius-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
  gap: var(--k-space-2);
}

.foundation-preview .radius-grid > div {
  display: grid;
  gap: var(--k-space-2);
  padding: var(--k-space-3);
  border: 1px solid var(--k-group-line);
  border-radius: var(--k-radius-md);
  background: var(--k-surface);
}

.foundation-preview .radius-grid i {
  inline-size: 48px;
  block-size: 48px;
  border: 1px solid var(--k-control-line);
  background: var(--k-accent-soft);
}

@container (min-width: 34rem) {
  .foundation-preview .color-token-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .foundation-preview .type-tools { grid-template-columns: minmax(0, 1fr) minmax(0, 9rem); }
  .foundation-preview .type-scale-row { grid-template-columns: minmax(0, 10rem) minmax(0, 1fr); }
  .foundation-preview .type-scale-row > div { display: grid; }
}
</style>
