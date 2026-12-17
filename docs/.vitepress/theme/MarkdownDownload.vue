<script setup lang="ts">
import pattern from '../../design-system/patterns/filtered-list.md?raw';

const url = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(pattern);
</script>

<template>
  <a :href="url" download="filtered-list.md">패턴 명세 내려받기</a>
</template>
