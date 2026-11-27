<template>
  <svg xmlns="http://www.w3.org/2000/svg" width="39" height="34" viewBox="0 0 39 34" fill="none" shape-rendering="crispEdges">
    <rect x="3" y="2" width="9" height="9" :fill="base" /><rect x="15" y="2" width="9" height="30" :fill="base" />
    <rect x="27" y="2" width="9" height="9" :fill="accent" />
  </svg>
</template>
<script setup>
defineProps({
  base: { type: String, default: 'white' },
  accent: { type: String, default: 'var(--lime-400)' },
});
</script>
