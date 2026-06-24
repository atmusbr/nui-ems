<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ActionButton from "@components/ActionButton.vue";
import User from "@icons/User.vue";
import Camera from "@icons/Camera.vue";
import MedicPlan from "@icons/MedicPlan.vue";
import Stethoscope from "@icons/Stethoscope.vue";
import Exam from "@icons/Exam.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const consultLoading = ref(false);
const examLoading = ref(false);
const planLoading = ref(false);
const user = ref({ Passport: 0, Name: "", Phone: "", Blood: "", Avatar: "" });
const tab = ref("consultations");
const consultations = ref([]);
const exams = ref([]);
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);
const lastFetch = ref({ consultations: null, exams: null });

const planShow = ref(false);
const openPlan = (show) => {
  if (show) planLoading.value = false;
  planShow.value = show;
};
const extendPlan = () => {
  planLoading.value = true;
  fetchNui("MedicPlan", { Passport: id })
    .then((res) => {
      if (res) user.value.MedicPlan = res;
    })
    .finally(() => openPlan(false));
};

const changeAvatar = () => {
  fetchNui("Avatar", { Passport: id }).finally(
    () => (settings.display = false),
  );
};

const sortedItems = computed(() =>
  [...(tab.value === "consultations" ? consultations.value : exams.value)].sort(
    (a, b) => b.Date - a.Date,
  ),
);

const hasMedicPlan = computed(
  () =>
    !(!user.value || !user.value.MedicPlan) &&
    user.value.MedicPlan >= Date.now() / 1000,
);

const statusLabel = (status, date) => {
  switch (status) {
    case "realized":
      return "Realizad" + ("consultations" === tab.value ? "a" : "o");
    case "canceled":
      return "Cancelad" + ("consultations" === tab.value ? "a" : "o");
    case "appointment": {
      const d = new Date(1000 * date);
      d.setHours(0, 0, 0, 0);
      const n = new Date();
      n.setHours(0, 0, 0, 0);
      return d.getTime() < n.getTime()
        ? "Atrasad" + ("consultations" === tab.value ? "a" : "o")
        : d.getTime() === n.getTime()
          ? "Hoje"
          : "Agendad" + ("consultations" === tab.value ? "a" : "o");
    }
    default:
      return "Desconhecido";
  }
};

const shouldFetch = (key) => {
  const last = lastFetch.value[key];
  if (last === null) return true;
  return Date.now() - last >= 60000;
};

const fetchConsultations = () => {
  if (shouldFetch("consultations")) {
    consultLoading.value = true;
    fetchNui("UserConsultations", { Passport: id })
      .then((res) => {
        consultations.value = res || [];
        lastFetch.value.consultations = Date.now();
      })
      .finally(() => (consultLoading.value = false));
  }
};

watch(tab, (value) => {
  if ("consultations" === value) fetchConsultations();
  else if ("exams" === value && shouldFetch("exams")) {
    examLoading.value = true;
    fetchNui("UserExams", { Passport: id })
      .then((res) => {
        exams.value = res || [];
        lastFetch.value.exams = Date.now();
      })
      .finally(() => (examLoading.value = false));
  }
});

onMounted(() => {
  loading.value = true;
  fetchNui("User", { Passport: id })
    .then((res) => {
      if (res) user.value = res;
    })
    .finally(() => (loading.value = false));
  if (
    settings.permissions.Consultations.View ||
    settings.permissions.Exams.View
  )
    settings.permissions.Consultations.View
      ? fetchConsultations()
      : (tab.value = "exams");
});
</script>

<template>
  <div>
    <PageTitle
      :icon="User"
      title="Ficha do Paciente"
      description="Visualize os dados completos do paciente, incluindo histórico e detalhes médicos."
      back="Consult"
    />
    <div class="flex-1 flex flex-col gap-6 overflow-hidden">
      <Loading v-if="loading" text="Buscando os dados do paciente..." />
      <template v-else>
        <div class="h-40 flex items-stretch gap-6">
          <Container class="h-full p-3 aspect-square">
            <div class="w-full h-full relative rounded overflow-hidden">
              <div
                class="opacity-0 transition-opacity hover:opacity-100 bg-from/50 absolute top-0 left-0 w-full h-full cursor-pointer flex items-center justify-center"
                @click="changeAvatar"
              >
                <Camera class="w-10 h-10" />
              </div>
              <img
                :src="user.Avatar ? user.Avatar : 'images/user.svg'"
                class="w-full h-full object-cover object-center"
              />
            </div>
          </Container>
          <div class="h-full flex-1 space-y-6 w-full">
            <div class="grid grid-cols-2 gap-6 h-full">
              <Container class="px-6 flex flex-col justify-center">
                <p class="text-white/50 text-xs">Nome</p>
                <p class="truncate">#{{ user.Passport }} - {{ user.Name }}</p>
              </Container>
              <Container class="px-6 flex flex-col justify-center">
                <p class="text-white/50 text-xs">Telefone</p>
                <p class="truncate">{{ user.Phone }}</p>
              </Container>
              <Container class="px-6 flex flex-col justify-center">
                <p class="text-white/50 text-xs">Tipo sanguíneo</p>
                <p class="truncate">{{ user.Blood }}</p>
              </Container>
              <Container class="px-6 flex items-center justify-between">
                <div class="flex flex-col justify-center">
                  <p class="text-white/50 text-xs">Plano médico</p>
                  <p class="truncate">
                    {{ hasMedicPlan ? formatDate(user.MedicPlan) : "Inativo" }}
                  </p>
                </div>
                <ActionButton
                  v-if="settings.permissions.MedicPlan"
                  :tooltip="
                    hasMedicPlan
                      ? 'Estender plano médico'
                      : 'Adicionar plano médico'
                  "
                  type="primary"
                  :icon="MedicPlan"
                  @click="openPlan(true)"
                />
              </Container>
            </div>
          </div>
        </div>
        <div
          v-if="
            settings.permissions.Consultations.View ||
            settings.permissions.Exams.View
          "
          class="flex-1 flex flex-col overflow-hidden"
        >
          <div class="flex items-center justify-between gap-4">
            <h2 class="font-semibold text-xl">Histórico</h2>
            <div class="flex items-center gap-2">
              <button
                v-if="settings.permissions.Consultations.View"
                :class="[
                  'py-1.5 px-3 rounded-md text-sm transition flex items-center gap-1.5 ring-1',
                  'consultations' === tab
                    ? 'ring-transparent ' +
                      (theme.grayscale
                        ? 'bg-white text-from hover:bg-neutral-300'
                        : 'bg-main hover:bg-mainHover text-mainText')
                    : 'bg-white/[0.025] ring-white/5 hover:bg-white/10 text-white/50',
                ]"
                @click="tab = 'consultations'"
              >
                <Stethoscope class="w-4 h-4 min-w-4" />
                Consultas
              </button>
              <button
                v-if="settings.permissions.Exams.View"
                :class="[
                  'py-1.5 px-3 rounded-md text-sm transition flex items-center gap-1.5 ring-1',
                  'exams' === tab
                    ? 'ring-transparent ' +
                      (theme.grayscale
                        ? 'bg-white text-from hover:bg-neutral-300'
                        : 'bg-main hover:bg-mainHover text-mainText')
                    : 'bg-white/[0.025] ring-white/5 hover:bg-white/10 text-white/50',
                ]"
                @click="tab = 'exams'"
              >
                <Exam class="w-4 h-4 min-w-4" />
                Exames
              </button>
            </div>
          </div>
          <div class="flex-1 overflow-hidden relative flex flex-col">
            <Loading
              v-if="'consultations' === tab ? consultLoading : examLoading"
              :text="
                'consultations' === tab
                  ? 'Carregando consultas...'
                  : 'Carregando exames...'
              "
            />
            <Empty
              v-else-if="
                ('consultations' === tab ? consultations : exams).length <= 0
              "
              text="Nenhum registro encontrado."
            />
            <template v-else>
              <div class="flex items-center w-full text-white/50">
                <div class="p-3 text-left w-[20%] min-w-[20%]">Médico</div>
                <div class="p-3 text-center flex-1">Razão</div>
                <div class="p-3 text-center w-[16%] min-w-[16%]">Data</div>
                <div class="p-3 text-center w-[10%] min-w-[10%]">Status</div>
                <div class="p-3 text-center w-[10%] min-w-[10%]">Ações</div>
              </div>
              <div
                :key="tab"
                class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
              >
                <div
                  v-for="item in sortedItems"
                  :key="item.Id"
                  class="flex items-center w-full odd:bg-white/5 odd:rounded"
                >
                  <div class="p-3 text-left w-[20%] min-w-[20%] truncate">
                    #{{ item.Doctor.Passport }} - {{ item.Doctor.Name }}
                  </div>
                  <div class="p-3 text-center flex-1 truncate">
                    {{ "consultations" === tab ? item.Reason : item.Name }}
                  </div>
                  <div class="p-3 text-center w-[16%] min-w-[16%] truncate">
                    {{ formatDate(item.Date) }}
                  </div>
                  <div class="p-3 text-center w-[10%] min-w-[10%] truncate">
                    {{ statusLabel(item.Status, item.Date) }}
                  </div>
                  <div
                    class="p-3 text-center w-[10%] min-w-[10%] truncate flex items-center justify-center gap-1.5"
                  >
                    <ActionButton
                      type="show"
                      :to="
                        'consultations' === tab
                          ? 'ConsultationsDetails'
                          : 'ExamsDetails'
                      "
                      :params="{ id: item.Id, passport: user.Passport }"
                    />
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>
    <Dialog
      :show="!(!planShow || !settings.permissions.MedicPlan)"
      @close="openPlan(false)"
      @confirm="extendPlan"
      title="Plano médico"
      :icon="MedicPlan"
      confirm-text="Sim"
      :loading="planLoading"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ hasMedicPlan ? "estender" : "adicionar" }}</strong
          >
          plano médico para
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ user.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
