<script setup lang="ts">
import { onMounted, onUnmounted, onUpdated, ref } from 'vue';
import { renderCodeExample } from '../../../src/web/component-page';

const fallback = ref<HTMLDivElement>();
const example = ref<HTMLDivElement>();
const activated = ref(false);
let controller: AbortController | undefined;
let lastSource: string | undefined;

function syncExample() {
  const source = fallback.value?.querySelector('pre code')?.textContent?.trimEnd();
  if (source === lastSource || !example.value) return;
  controller?.abort();
  lastSource = source;
  if (!source) {
    example.value.replaceChildren();
    activated.value = false;
    return;
  }
  controller = new AbortController();
  example.value.replaceChildren(renderCodeExample(source, controller.signal));
  activated.value = true;
}

onMounted(syncExample);
onUpdated(syncExample);
onUnmounted(() => controller?.abort());
</script>

<template>
  <section class="kg-code-region" aria-label="코드 예제">
    <div v-show="!activated" ref="fallback">
      <slot />
    </div>
    <div ref="example" class="vp-raw" />
  </section>
</template>
