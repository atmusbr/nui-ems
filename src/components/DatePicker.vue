<script setup>
import { ref, computed, watch } from "vue";
import { theme } from "@stores/theme";
import formatDate from "@utils/formatDate";
import InputText from "./InputText.vue";
import CaretLeft from "@icons/CaretLeft.vue";
import CaretRight from "@icons/CaretRight.vue";

const props = defineProps({
  modelValue: { default: null },
  minDate: { default: null },
  maxDate: { default: null },
  label: {},
  disabled: { type: Boolean },
});
const emit = defineEmits(["update:modelValue", "confirm"]);

const show = ref(false);
const currentMonth = ref(new Date().getMonth());
const currentYear = ref(new Date().getFullYear());
const selectedDate = ref(props.modelValue || new Date());
const tempDate = ref(null);
const showMonthSelect = ref(false);
const showYearSelect = ref(false);
const decadeStart = ref(10 * Math.floor(new Date().getFullYear() / 10));

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const monthNames = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const currentMonthName = computed(() => monthNames[currentMonth.value]);
const decadeStartLabel = computed(() => decadeStart.value);
const decadeEndLabel = computed(() => decadeStart.value + 9);
const decadeYears = computed(() => {
  const out = [];
  for (let i = 0; i < 10; i++) out.push(decadeStart.value + i);
  return out;
});

const canPrevMonth = computed(() => {
  if (!props.minDate) return true;
  const d = new Date(props.minDate);
  return (
    new Date(currentYear.value, currentMonth.value - 1, 1) >=
    new Date(d.getFullYear(), d.getMonth(), 1)
  );
});
const canNextMonth = computed(() => {
  if (!props.maxDate) return true;
  const d = new Date(props.maxDate);
  return (
    new Date(currentYear.value, currentMonth.value + 1, 1) <=
    new Date(d.getFullYear(), d.getMonth(), 1)
  );
});
const canPrevYear = computed(
  () => !props.minDate || currentYear.value - 1 >= props.minDate.getFullYear(),
);
const canNextYear = computed(
  () => !props.maxDate || currentYear.value + 1 <= props.maxDate.getFullYear(),
);
const canPrevDecade = computed(
  () =>
    !props.minDate ||
    decadeStart.value - 10 >= 10 * Math.floor(props.minDate.getFullYear() / 10),
);
const canNextDecade = computed(
  () =>
    !props.maxDate ||
    decadeStart.value + 10 <= 10 * Math.floor(props.maxDate.getFullYear() / 10),
);

const isYearDisabled = (year) =>
  !!(props.minDate && year < props.minDate.getFullYear()) ||
  !!(props.maxDate && year > props.maxDate.getFullYear());

const isMonthDisabled = (monthIndex) => {
  if (props.minDate) {
    const d = new Date(props.minDate);
    if (currentYear.value < d.getFullYear()) return true;
    if (currentYear.value === d.getFullYear() && monthIndex < d.getMonth())
      return true;
  }
  if (props.maxDate) {
    const d = new Date(props.maxDate);
    if (currentYear.value > d.getFullYear()) return true;
    if (currentYear.value === d.getFullYear() && monthIndex > d.getMonth())
      return true;
  }
  return false;
};

const isDayDisabled = (cell) => {
  if (!cell.isCurrentMonth) return true;
  if (props.minDate) {
    const d = new Date(props.minDate);
    d.setHours(0, 0, 0, 0);
    if (cell.date < d) return true;
  }
  if (props.maxDate) {
    const d = new Date(props.maxDate);
    d.setHours(0, 0, 0, 0);
    if (cell.date > d) return true;
  }
  return false;
};

const days = computed(() => {
  const out = [];
  const firstDay = new Date(currentYear.value, currentMonth.value, 1);
  const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0);
  const prevLastDay = new Date(currentYear.value, currentMonth.value, 0);
  const startWeekday = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const prevDays = prevLastDay.getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = startWeekday - 1; i >= 0; i--) {
    const day = prevDays - i;
    const date = new Date(currentYear.value, currentMonth.value - 1, day);
    out.push({
      day,
      date,
      isCurrentMonth: false,
      isSelected: false,
      isToday: false,
    });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentYear.value, currentMonth.value, day);
    date.setHours(0, 0, 0, 0);
    const ref = tempDate.value || selectedDate.value;
    const isSelected =
      !!ref && date.getTime() === new Date(ref).setHours(0, 0, 0, 0);
    const isToday = date.getTime() === today.getTime();
    out.push({ day, date, isCurrentMonth: true, isSelected, isToday });
  }
  const remaining = 42 - out.length;
  for (let day = 1; day <= remaining; day++) {
    const date = new Date(currentYear.value, currentMonth.value + 1, day);
    out.push({
      day,
      date,
      isCurrentMonth: false,
      isSelected: false,
      isToday: false,
    });
  }
  return out;
});

const prevMonth = () => {
  if (!canPrevMonth.value) return;
  if (currentMonth.value === 0) {
    currentMonth.value = 11;
    currentYear.value--;
  } else currentMonth.value--;
};
const nextMonth = () => {
  if (!canNextMonth.value) return;
  if (currentMonth.value === 11) {
    currentMonth.value = 0;
    currentYear.value++;
  } else currentMonth.value++;
};
const prevYear = () => {
  if (canPrevYear.value) currentYear.value--;
};
const nextYear = () => {
  if (canNextYear.value) currentYear.value++;
};
const openYearFromMonth = () => {
  showYearSelect.value = true;
  showMonthSelect.value = false;
};
const prevDecade = () => {
  if (canPrevDecade.value) decadeStart.value -= 10;
};
const nextDecade = () => {
  if (canNextDecade.value) decadeStart.value += 10;
};

const open = () => {
  if (props.disabled) return;
  show.value = true;
  tempDate.value = null;
  if (props.modelValue) {
    selectedDate.value = props.modelValue;
    currentMonth.value = props.modelValue.getMonth();
    currentYear.value = props.modelValue.getFullYear();
  }
  showMonthSelect.value = false;
  showYearSelect.value = false;
  decadeStart.value = 10 * Math.floor(currentYear.value / 10);
};

const confirm = () => {
  if (tempDate.value) {
    selectedDate.value = tempDate.value;
    emit("update:modelValue", tempDate.value);
    emit("confirm", tempDate.value);
  } else if (selectedDate.value) {
    emit("update:modelValue", selectedDate.value);
    emit("confirm", selectedDate.value);
  }
  close();
};

const close = () => {
  tempDate.value = null;
  show.value = false;
};

const selectMonth = (monthIndex) => {
  if (isMonthDisabled(monthIndex)) return;
  currentMonth.value = monthIndex;
  showMonthSelect.value = false;
};
const selectYear = (year) => {
  if (isYearDisabled(year)) return;
  currentYear.value = year;
  showYearSelect.value = false;
};
const selectDay = (cell) => {
  if (isDayDisabled(cell)) return;
  const date = new Date(cell.date);
  if (selectedDate.value) {
    date.setHours(selectedDate.value.getHours());
    date.setMinutes(selectedDate.value.getMinutes());
    date.setSeconds(selectedDate.value.getSeconds());
    date.setMilliseconds(selectedDate.value.getMilliseconds());
  }
  tempDate.value = date;
};

watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      selectedDate.value = value;
      currentMonth.value = value.getMonth();
      currentYear.value = value.getFullYear();
    }
  },
);
</script>

<template>
  <InputText
    :class="{ 'cursor-pointer': !disabled }"
    :label="label"
    :value="selectedDate ? formatDate(selectedDate, 'DD/MM/YYYY') : ''"
    @click="open"
  />
  <Teleport to="body">
    <Transition name="fade" appear>
      <div
        v-if="show"
        class="fixed top-0 left-0 w-full h-full flex items-center justify-center z-[9994] bg-default bg-opacity-80"
      ></div>
    </Transition>
    <Transition name="zoom" appear>
      <div
        v-if="show"
        class="fixed top-0 left-0 w-full h-full flex items-center justify-center p-8 z-[9995]"
        @click.self="close"
      >
        <div
          class="bg-from/80 ring-2 ring-white/5 p-7 rounded-2xl shadow-sm flex flex-col max-w-md backdrop-blur-sm"
        >
          <div
            v-if="!showMonthSelect && !showYearSelect"
            class="flex items-stretch gap-1 mb-6"
          >
            <button
              @click="prevMonth"
              :disabled="!canPrevMonth"
              class="p-2 bg-white/[0.025] ring-1 ring-white/5 rounded-md transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <CaretLeft class="size-5 min-w-5" />
            </button>
            <div class="flex-1 flex justify-center">
              <div
                class="text-center flex items-center justify-center text-lg font-semibold cursor-pointer hover:bg-white/5 transition-colors px-1 rounded-md"
                @click="showMonthSelect = true"
              >
                {{ currentMonthName }}
              </div>
              <div
                class="text-center flex items-center justify-center text-lg font-semibold cursor-pointer hover:bg-white/5 transition-colors px-1 rounded-md"
                @click="openYearFromMonth"
              >
                {{ currentYear }}
              </div>
            </div>
            <button
              @click="nextMonth"
              :disabled="!canNextMonth"
              class="p-2 bg-white/[0.025] ring-1 ring-white/5 rounded-md transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <CaretRight class="size-5 min-w-5" />
            </button>
          </div>
          <div
            v-if="showMonthSelect && !showYearSelect"
            class="flex items-stretch gap-1 mb-6"
          >
            <button
              @click="prevYear"
              :disabled="!canPrevYear"
              class="p-2 bg-white/[0.025] ring-1 ring-white/5 rounded-md transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <CaretLeft class="size-5 min-w-5" />
            </button>
            <div class="flex-1 flex items-center justify-center">
              <div
                class="h-full text-center flex items-center justify-center text-lg font-semibold cursor-pointer hover:bg-white/5 transition-colors px-2 rounded-md"
                @click="showYearSelect = true"
              >
                {{ currentYear }}
              </div>
            </div>
            <button
              @click="nextYear"
              :disabled="!canNextYear"
              class="p-2 bg-white/[0.025] ring-1 ring-white/5 rounded-md transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <CaretRight class="size-5 min-w-5" />
            </button>
          </div>
          <div v-if="showYearSelect" class="flex items-stretch gap-1 mb-6">
            <button
              @click="prevDecade"
              :disabled="!canPrevDecade"
              class="p-2 bg-white/[0.025] ring-1 ring-white/5 rounded-md transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <CaretLeft class="size-5 min-w-5" />
            </button>
            <div
              class="flex-1 text-center flex items-center justify-center text-lg font-semibold"
            >
              {{ decadeStartLabel }} - {{ decadeEndLabel }}
            </div>
            <button
              @click="nextDecade"
              :disabled="!canNextDecade"
              class="p-2 bg-white/[0.025] ring-1 ring-white/5 rounded-md transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <CaretRight class="size-5 min-w-5" />
            </button>
          </div>
          <div
            v-if="showMonthSelect && !showYearSelect"
            class="grid grid-cols-3 gap-2 mb-4"
          >
            <button
              v-for="(month, index) in monthNames"
              :key="index"
              @click="selectMonth(index)"
              :disabled="isMonthDisabled(index)"
              :class="[
                'p-3 rounded-md text-sm transition-all ring-1',
                index === currentMonth &&
                currentYear ===
                  (selectedDate
                    ? selectedDate.getFullYear()
                    : new Date().getFullYear())
                  ? 'ring-transparent ' +
                    (theme.grayscale
                      ? 'bg-white text-from'
                      : 'bg-main text-mainText')
                  : 'bg-white/[0.025] ring-white/5 hover:bg-white/10',
                isMonthDisabled(index)
                  ? 'opacity-30 cursor-not-allowed'
                  : '',
              ]"
            >
              {{ month }}
            </button>
          </div>
          <div v-if="showYearSelect" class="grid grid-cols-2 gap-2 mb-4">
            <button
              v-for="year in decadeYears"
              :key="year"
              @click="selectYear(year)"
              :disabled="isYearDisabled(year)"
              :class="[
                'p-3 rounded-md text-sm transition-all ring-1',
                year === currentYear
                  ? 'ring-transparent ' +
                    (theme.grayscale
                      ? 'bg-white text-from'
                      : 'bg-main text-mainText')
                  : 'bg-white/[0.025] ring-white/5 hover:bg-white/10',
                isYearDisabled(year) ? 'opacity-30 cursor-not-allowed' : '',
              ]"
            >
              {{ year }}
            </button>
          </div>
          <div
            v-if="!showMonthSelect && !showYearSelect"
            class="grid grid-cols-7 gap-2 mb-2"
          >
            <div
              v-for="day in weekDays"
              :key="day"
              class="text-center text-sm font-medium text-white/35 py-2"
            >
              {{ day }}
            </div>
          </div>
          <div
            v-if="!showMonthSelect && !showYearSelect"
            class="grid grid-cols-7 gap-2"
          >
            <button
              v-for="(cell, index) in days"
              :key="index"
              @click="selectDay(cell)"
              :disabled="isDayDisabled(cell)"
              :class="[
                'p-2 rounded-md text-sm transition-all ring-1',
                cell.isCurrentMonth && !isDayDisabled(cell)
                  ? theme.grayscale
                    ? 'hover:bg-white hover:text-from'
                    : 'hover:bg-main hover:text-mainText'
                  : 'text-white/30 cursor-not-allowed',
                cell.isSelected && !isDayDisabled(cell)
                  ? theme.grayscale
                    ? 'bg-white text-from'
                    : 'bg-main text-mainText'
                  : '',
                !cell.isToday || cell.isSelected || isDayDisabled(cell)
                  ? 'ring-transparent'
                  : theme.grayscale
                    ? 'ring-white'
                    : 'ring-main',
              ]"
            >
              {{ cell.day }}
            </button>
          </div>
          <div class="grid grid-cols-2 gap-3 mt-6">
            <button
              @click="close"
              class="px-4 py-2 bg-white/[0.025] ring-1 ring-white/5 text-white/50 hover:bg-white/10 hover:text-white rounded-md transition-colors"
            >
              Cancelar
            </button>
            <button
              @click="confirm"
              :class="[
                'px-4 py-2 rounded-md transition-colors',
                theme.grayscale
                  ? 'bg-white text-from hover:bg-neutral-300'
                  : 'bg-main text-mainText hover:bg-mainHover',
              ]"
            >
              Confirmar
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
