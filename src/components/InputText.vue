<script setup>
import { computed } from "vue";
import Container from "./Container.vue";

const props = defineProps({
  label: {},
  value: {},
  truncate: { type: Boolean },
  html: { type: Boolean },
});

const classes = computed(() => [
  "w-full pt-7 pb-3 px-5 bg-transparent placeholder:text-white/50",
  { truncate: props.truncate },
]);
</script>

<template>
  <Container class="relative">
    <label
      class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
      >{{ label }}</label
    >
    <p v-if="html" :class="classes" v-html="value"></p>
    <p v-else :class="classes">{{ value }}</p>
  </Container>
</template>
