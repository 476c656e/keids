<script setup lang="ts">
import { onMounted, onUnmounted, ref, useId } from 'vue';
import { renderComponentExample } from '../../../src/web/component-examples';
import { renderPreviewDensity } from '../../../src/web/component-page';
import { componentLinks, type ComponentId } from '../../../src/web/navigation';

const props = defineProps<{ name: ComponentId; detail?: boolean }>();
const component = componentLinks.find(item => item.id === props.name);
if (!component) throw new Error(`알 수 없는 KEIDS 컴포넌트: ${props.name}`);
const stage = ref<HTMLDivElement>();
const toolbar = ref<HTMLDivElement>();
const stageId = `keids-preview-${useId()}`;
const controller = new AbortController();

onMounted(() => {
  if (!stage.value) return;
  stage.value.replaceChildren(renderComponentExample(props.name, controller.signal));
  if (toolbar.value) {
    const density = renderPreviewDensity(props.name, stage.value, controller.signal);
    if (density) toolbar.value.append(density);
  }
});
onUnmounted(() => controller.abort());
</script>

<template>
  <div v-if="detail" ref="toolbar" class="kg-preview-toolbar vp-raw" />
  <div :id="stageId" ref="stage" class="kg-preview vp-raw" data-k-density="compact" role="group"
    :aria-label="component.link.label + ' 미리보기'" />
  <a v-if="!detail" :href="component.link.path" class="preview-guide-link">
    {{ component.link.label }} 가이드에서 상태와 코드 확인하기
  </a>
</template>
