<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { renderProfile } from '../../../src/web/profile';
import { renderTransactionLab } from '../../../src/web/transaction-lab';

const props = defineProps<{ name: 'profile' | 'transactions' }>();
const stage = ref<HTMLDivElement>();
const controller = new AbortController();

onMounted(() => {
  const render = props.name === 'profile' ? renderProfile : renderTransactionLab;
  stage.value?.replaceChildren(render(controller.signal));
});
onBeforeUnmount(() => controller.abort());
</script>

<template>
  <div ref="stage" class="task-example vp-raw" />
</template>

<style scoped>
.task-example {
  min-inline-size: 0;
  margin-block: var(--k-space-6);
}

.task-example :deep(.kg-profile-heading h2) {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 1.375rem;
  font-weight: 720;
  line-height: 1.35;
}

.task-example :deep(:is(.k-field__hint, .k-field__error, .kg-profile-error)) {
  margin: 0;
  line-height: 1.5;
}
</style>
