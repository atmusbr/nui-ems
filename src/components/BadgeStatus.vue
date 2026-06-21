<script setup>
import { computed } from "vue";

const props = defineProps({
  date: {},
  male: { type: Boolean },
});

const status = computed(() => {
  const date = new Date(1000 * props.date);
  date.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return date.getTime() < now.getTime()
    ? "late"
    : date.getTime() === now.getTime()
      ? "today"
      : "scheduled";
});

const classes = computed(() => {
  switch (status.value) {
    case "late":
      return "bg-red-400/20 text-red-400";
    case "today":
      return "bg-yellow-400/20 text-yellow-400";
    case "scheduled":
      return "bg-white/20 text-white";
    default:
      return "bg-gray-500/20 text-gray-500";
  }
});

const label = computed(() => {
  switch (status.value) {
    case "late":
      return props.male ? "Atrasado" : "Atrasada";
    case "today":
      return "Hoje";
    case "scheduled":
      return props.male ? "Agendado" : "Agendada";
    default:
      return "Desconhecido";
  }
});
</script>

<template>
  <div
    :class="[
      'rounded-full whitespace-nowrap px-2 text-xs py-0.5',
      classes,
    ]"
  >
    {{ label }}
  </div>
</template>
