<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import BadgeStatus from "@components/BadgeStatus.vue";
import Grid from "@icons/Grid.vue";

const settings = useSettingsStore();
const loading = ref(true);
const users = ref([]);
const consultations = ref([]);
const exams = ref([]);
const sortedConsultations = computed(() =>
  [...consultations.value].sort((a, b) => b.Date - a.Date),
);
const sortedExams = computed(() =>
  [...exams.value].sort((a, b) => b.Date - a.Date),
);

onMounted(() => {
  loading.value = true;
  fetchNui("Home")
    .then((res) => {
      if (!res) return;
      const { Users, Consultations, Exams } = res;
      users.value = Users || [];
      consultations.value = Consultations || [];
      exams.value = Exams || [];
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="h-full min-w-0">
    <PageTitle
      :icon="Grid"
      title="Página Inicial"
      description="Veja todas as especialidades criadas na organização, suas funções e os membros que possuem cada uma delas."
    />
    <Loading v-if="loading" text="Buscando os dados..." />
    <div v-else class="flex min-h-0 flex-1 items-stretch gap-6 overflow-hidden">
      <Container
        :class="[
          'min-w-0 p-4 flex flex-col gap-4',
          settings.permissions.Consultations.View ||
          settings.permissions.Exams.View
            ? 'w-80'
            : 'flex-1',
        ]"
      >
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-xl">Médicos em serviço</h2>
          <p>{{ users.length }}</p>
        </div>
        <div
          class="flex-1 space-y-2 overflow-hidden overflow-y-auto scrollbar-hide"
        >
          <Container
            v-for="user in users"
            :key="user.Passport"
            class="py-2 px-4 flex items-center justify-between gap-2"
          >
            <p class="truncate">#{{ user.Passport }} - {{ user.Name }}</p>
            <div class="relative bg-green-500 size-2.5 min-w-2.5 rounded-full">
              <div
                class="relative bg-green-500 size-2.5 min-w-2.5 rounded-full animate-ping opacity-70"
              ></div>
            </div>
          </Container>
        </div>
      </Container>
      <div
        v-if="
          settings.permissions.Consultations.View ||
          settings.permissions.Exams.View
        "
        class="min-w-0 flex-1 flex flex-col gap-6"
      >
        <Container
          v-if="settings.permissions.Consultations.View"
          class="min-w-0 flex-1 overflow-hidden p-4 flex flex-col"
        >
          <div class="flex items-center justify-between">
            <h2 class="font-semibold text-xl">Consultas agendadas</h2>
          </div>
          <Empty v-if="consultations.length <= 0" text="Nenhuma consulta." />
          <div v-else class="flex-1 flex flex-col space-y-2 overflow-hidden">
            <div class="flex min-w-0 items-center w-full text-white/50">
              <div class="p-3 text-left flex-1">Paciente</div>
              <div class="p-3 text-left w-[30%] min-w-[30%]">Médico</div>
              <div class="p-3 text-center w-[25%] min-w-[25%]">Data</div>
              <div class="p-3 text-center w-[15%] min-w-[15%]">Status</div>
            </div>
            <div
              class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
            >
              <div
                v-for="(item, index) in sortedConsultations"
                :key="index"
                class="flex min-w-0 items-center w-full odd:bg-white/5 odd:rounded-md"
              >
                <div class="p-3 text-left flex-1 truncate">
                  #{{ item.Patient.Passport }} - {{ item.Patient.Name }}
                </div>
                <div class="p-3 text-left w-[30%] min-w-[30%] truncate">
                  #{{ item.Doctor.Passport }} - {{ item.Doctor.Name }}
                </div>
                <div class="p-3 text-center w-[25%] min-w-[25%] truncate">
                  {{ formatDate(item.Date, "DD/MM/YYYY HH:mm") }}
                </div>
                <div
                  class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
                >
                  <BadgeStatus
                    :date="item.Date"
                    :key="`consultation-status-${index}`"
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
        <Container
          v-if="settings.permissions.Exams.View"
          class="min-w-0 flex-1 overflow-hidden w-full p-4 flex flex-col"
        >
          <div class="flex items-center justify-between">
            <h2 class="font-semibold text-xl">Exames agendados</h2>
          </div>
          <Empty v-if="exams.length <= 0" text="Nenhum exame." />
          <div v-else class="flex-1 flex flex-col space-y-2 overflow-hidden">
            <div class="flex min-w-0 items-center w-full text-white/50">
              <div class="p-3 text-left flex-1">Paciente</div>
              <div class="p-3 text-left w-[30%] min-w-[30%]">Médico</div>
              <div class="p-3 text-center w-[25%] min-w-[25%]">Data</div>
              <div class="p-3 text-center w-[15%] min-w-[15%]">Status</div>
            </div>
            <div
              class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
            >
              <div
                v-for="(item, index) in sortedExams"
                :key="index"
                class="flex min-w-0 items-center w-full odd:bg-white/5 odd:rounded-md"
              >
                <div class="p-3 text-left flex-1 truncate">
                  #{{ item.Patient.Passport }} - {{ item.Patient.Name }}
                </div>
                <div class="p-3 text-left w-[30%] min-w-[30%] truncate">
                  #{{ item.Doctor.Passport }} - {{ item.Doctor.Name }}
                </div>
                <div class="p-3 text-center w-[25%] min-w-[25%] truncate">
                  {{ formatDate(item.Date, "DD/MM/YYYY HH:mm") }}
                </div>
                <div
                  class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
                >
                  <BadgeStatus
                    :date="item.Date"
                    male
                    :key="`exam-status-${index}`"
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </div>
  </div>
</template>
