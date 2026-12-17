<script setup lang="ts">
import { siteMenu } from '../../../src/web/navigation';

defineProps<{ screenMenu?: boolean }>();
</script>

<template>
  <div class="docs-menu" :class="{ 'docs-menu--mobile': screenMenu }">
    <a v-for="[label, href] in siteMenu" :key="href" :href="href" lang="en"
      :target="href.startsWith('/#') ? '_self' : undefined"
      :aria-current="label === 'Docs' ? 'location' : undefined">
      {{ label }}
      <span v-if="label === 'GitHub'" aria-hidden="true">↗</span>
    </a>
  </div>
</template>
