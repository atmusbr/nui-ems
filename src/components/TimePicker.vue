<script setup>
import {
  ref,
  computed,
  useTemplateRef,
  inject,
  onMounted,
  onBeforeUnmount,
  watch,
  nextTick,
} from "vue";
import { useWindowSize, useElementBounding } from "@vueuse/core";
import { theme } from "@stores/theme";
import Container from "./Container.vue";
import ChevronDown from "@icons/ChevronDown.vue";

const props = defineProps({
  label: {},
  placeholder: { default: "Selecione um horário" },
  modelValue: {},
});
const emit = defineEmits(["update:modelValue"]);

const hours = ref(0);
const minutes = ref(0);
const isOpen = ref(false);
const timePickerRef = useTemplateRef("timePickerRef");
const dropdownRef = useTemplateRef("dropdownRef");
const dialogIgnore = inject("dialogIgnore", []);

const hoursList = computed(() => Array.from({ length: 24 }, (_, i) => i));
const minutesList = computed(() => Array.from({ length: 60 }, (_, i) => i));

const displayValue = computed(() => {
  if (!props.modelValue) return "";
  return `${String(props.modelValue.getHours()).padStart(2, "0")}:${String(
    props.modelValue.getMinutes(),
  ).padStart(2, "0")}`;
});

const setFromDate = (date) => {
  if (!date) {
    hours.value = 0;
    minutes.value = 0;
    return;
  }
  hours.value = date.getHours();
  minutes.value = date.getMinutes();
};

watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) setFromDate(value);
  },
  { immediate: true },
);

const confirm = () => {
  const date = props.modelValue ? new Date(props.modelValue) : new Date();
  date.setHours(hours.value);
  date.setMinutes(minutes.value);
  date.setSeconds(0);
  date.setMilliseconds(0);
  emit("update:modelValue", date);
  isOpen.value = false;
};

const { width, height } = useWindowSize();
const { top, bottom, left, width: elWidth } = useElementBounding(timePickerRef);
const styles = ref({});

const updatePosition = () => {
  if (timePickerRef.value) {
    const rect = timePickerRef.value.getBoundingClientRect();
    styles.value = {
      top: `${rect.bottom}px`,
      left: `${rect.left}px`,
      width: `${rect.width}px`,
    };
  }
};

const toggle = async (e) => {
  e.preventDefault();
  e.stopPropagation();
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    await nextTick();
    updatePosition();
  }
};

const onMouseDown = (e) => {
  if (
    e.target instanceof Node &&
    timePickerRef.value &&
    dropdownRef.value &&
    !timePickerRef.value.contains(e.target) &&
    !dropdownRef.value.contains(e.target)
  )
    isOpen.value = false;
};

const onScroll = (e) => {
  if (
    e.target instanceof Node &&
    isOpen.value &&
    !(dropdownRef.value && dropdownRef.value.contains(e.target))
  )
    isOpen.value = false;
};

onMounted(() => {
  if (props.modelValue !== undefined) setFromDate(props.modelValue);
  document.addEventListener("mousedown", onMouseDown);
});

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onMouseDown);
  document.removeEventListener("scroll", onScroll, true);
  const el = dropdownRef.value;
  if (el) {
    const i = dialogIgnore.indexOf(el);
    if (i !== -1) dialogIgnore.splice(i, 1);
  }
});

watch([width, height, top, bottom, left, elWidth], () => {
  if (isOpen.value) updatePosition();
});

watch(isOpen, async (value) => {
  if (!value) document.removeEventListener("scroll", onScroll, true);
  await nextTick();
  const el = dropdownRef.value;
  if (el)
    if (value) {
      dialogIgnore.push(el);
      updatePosition();
      setTimeout(() => {
        document.addEventListener("scroll", onScroll, true);
      }, 100);
    } else {
      const i = dialogIgnore.indexOf(el);
      if (i !== -1) dialogIgnore.splice(i, 1);
    }
});
</script>

<template>
  <div ref="timePickerRef" class="w-full relative">
    <Container
      :class="[
        'relative z-0 w-full pl-5 pt-7 pb-3 transition cursor-pointer',
        [isOpen ? (theme.grayscale ? '!ring-white' : '!ring-main') : ''],
      ]"
      @click="toggle"
    >
      <label
        class="absolute top-3 left-5 text-white/50 text-xs pointer-events-none"
        >{{ label }}</label
      >
      <div
        :class="[
          'w-full pr-10 rounded truncate',
          { 'text-white/50': !displayValue },
        ]"
      >
        {{ displayValue || placeholder }}
      </div>
      <div class="absolute inset-y-0 right-0 flex items-center pr-5">
        <ChevronDown class="size-4 text-white/50" aria-hidden="true" />
      </div>
    </Container>
    <Transition name="fade-down" mode="out-in">
      <Teleport v-if="isOpen" to="body">
        <div
          :style="styles"
          class="absolute z-[9999] bg-from ring-1 p-2 ring-white/5 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 animate-fade-in rounded-lg mt-2 flex flex-col items-stretch"
          ref="dropdownRef"
        >
          <div class="relative z-10 flex gap-2 h-64">
            <div class="flex-1 flex flex-col">
              <div class="text-center text-sm text-white/50 py-2 font-semibold">
                Hora
              </div>
              <div class="flex-1 overflow-y-auto scrollbar-hide space-y-0.5">
                <div
                  v-for="hour in hoursList"
                  :key="hour"
                  @click="hours = hour"
                  :class="[
                    'rounded py-2 px-3 cursor-pointer ring-1 transition text-center',
                    hours === hour
                      ? theme.grayscale
                        ? 'bg-white text-from ring-white'
                        : 'bg-main ring-main text-mainText'
                      : theme.grayscale
                        ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                        : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
                  ]"
                >
                  {{ String(hour).padStart(2, "0") }}
                </div>
              </div>
            </div>
            <div class="flex-1 flex flex-col">
              <div class="text-center text-sm text-white/50 py-2 font-semibold">
                Minuto
              </div>
              <div class="flex-1 overflow-y-auto scrollbar-hide space-y-0.5">
                <div
                  v-for="minute in minutesList"
                  :key="minute"
                  @click="minutes = minute"
                  :class="[
                    'rounded py-2 px-3 cursor-pointer ring-1 transition text-center',
                    minutes === minute
                      ? theme.grayscale
                        ? 'bg-white text-from ring-white'
                        : 'bg-main ring-main text-mainText'
                      : theme.grayscale
                        ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                        : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
                  ]"
                >
                  {{ String(minute).padStart(2, "0") }}
                </div>
              </div>
            </div>
          </div>
          <div class="relative z-10 mt-2 flex justify-end">
            <button
              @click="confirm"
              :class="[
                'w-full px-4 py-2 rounded-md transition-colors',
                theme.grayscale
                  ? 'bg-white text-from hover:bg-neutral-300'
                  : 'bg-main text-mainText hover:bg-mainHover',
              ]"
            >
              Confirmar
            </button>
          </div>
        </div>
      </Teleport>
    </Transition>
  </div>
</template>
