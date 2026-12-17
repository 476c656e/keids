<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { renderComponentExample } from '../../../src/web/component-examples';
import { componentLinks, type ComponentId } from '../../../src/web/navigation';

const props = defineProps<{ name: ComponentId }>();
const component = componentLinks.find(item => item.id === props.name);
if (!component) throw new Error(`알 수 없는 KEIDS 컴포넌트: ${props.name}`);
const stage = ref<HTMLDivElement>();
const controller = new AbortController();

onMounted(() => {
  stage.value?.replaceChildren(renderComponentExample(props.name, controller.signal));
});
onUnmounted(() => controller.abort());
</script>

<template>
  <div ref="stage" class="kg-preview vp-raw" data-k-density="compact" role="group"
    :aria-label="component.link.label + ' 미리보기'" />
  <a :href="'/#' + component.link.path" target="_self" class="preview-guide-link">
    {{ component.link.label }} 가이드에서 상태와 코드 확인하기
  </a>
</template>
