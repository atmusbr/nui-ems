<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import Dropdown from "@components/Dropdown.vue";
import Container from "@components/Container.vue";
import Exam from "@icons/Exam.vue";
import Search from "@icons/Search.vue";
import ChevronDown from "@icons/ChevronDown.vue";
import Check from "@icons/Check.vue";
import Close from "@icons/Close.vue";
import Calendar from "@icons/Calendar.vue";
import Warning from "@icons/Warning.vue";
import Trash from "@icons/Trash.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const deleting = ref(false);
const search = ref("");
const selectedId = ref(0);
const statusLabels = {
  appointment: "Agendado",
  appointmentLate: "Atrasado",
  canceled: "Cancelado",
  appointmentToday: "Hoje",
  realized: "Realizado",
};
const filterStatus = ref(null);
const exams = ref([]);

const selected = computed(() =>
  exams.value.find((e) => e.Id == selectedId.value),
);

const statusKey = (status, date) => {
  if ("realized" === status) return "realized";
  if ("canceled" === status) return "canceled";
  if ("appointment" === status) {
    const d = new Date(1000 * date);
    d.setHours(0, 0, 0, 0);
    const n = new Date();
    n.setHours(0, 0, 0, 0);
    return d.getTime() < n.getTime()
      ? "appointmentLate"
      : d.getTime() === n.getTime()
        ? "appointmentToday"
        : "appointment";
  }
  return "appointment";
};

const filtered = computed(() => {
  let list = exams.value;
  if (filterStatus.value)
    list = list.filter(
      (e) => statusKey(e.Status, e.Date) === filterStatus.value,
    );
  if (search.value.trim()) {
    const q = search.value.toLowerCase().trim();
    list = list.filter((e) => {
      const name = e.Patient.Name.toLowerCase();
      const passport = e.Patient.Passport.toString();
      const doctor = e.Doctor.Name.toLowerCase();
      const doctorPassport = e.Doctor.Passport.toString();
      const examName = e.Name.toLowerCase();
      return (
        name.includes(q) ||
        passport.includes(q) ||
        doctor.includes(q) ||
        doctorPassport.includes(q) ||
        examName.includes(q)
      );
    });
  }
  return list.slice().sort((a, b) => b.Date - a.Date);
});

const actionType = (status, date) => {
  switch (status) {
    case "realized":
      return "edit";
    case "canceled":
      return "destroy";
    case "appointment": {
      const d = new Date(1000 * date);
      d.setHours(0, 0, 0, 0);
      const n = new Date();
      n.setHours(0, 0, 0, 0);
      return d.getTime() < n.getTime()
        ? "destroy"
        : d.getTime() === n.getTime()
          ? "show"
          : "tertiary";
    }
    default:
      return "tertiary";
  }
};

const actionTooltip = (status, date) => {
  switch (status) {
    case "realized":
      return "Realizado";
    case "canceled":
      return "Cancelado";
    case "appointment": {
      const d = new Date(1000 * date);
      d.setHours(0, 0, 0, 0);
      const n = new Date();
      n.setHours(0, 0, 0, 0);
      return d.getTime() < n.getTime()
        ? "Atrasado"
        : d.getTime() === n.getTime()
          ? "Hoje"
          : "Agendado";
    }
    default:
      return "Desconhecido";
  }
};

const statusIcon = (status) => {
  switch (status) {
    case "realized":
      return Check;
    case "canceled":
      return Close;
    case "appointment":
      return Calendar;
    default:
      return Warning;
  }
};

const deleteShow = ref(false);
const openDelete = (show, id) => {
  if (show && id) {
    deleting.value = false;
    selectedId.value = id;
  }
  deleteShow.value = show;
};
const destroy = () => {
  if (!deleting.value && selectedId.value) {
    deleting.value = true;
    fetchNui("DestroyExam", { Id: selectedId.value })
      .then((res) => {
        if (!res) return;
        const i = exams.value.findIndex((e) => e.Id == selectedId.value);
        if (i > -1) exams.value.splice(i, 1);
      })
      .finally(() => openDelete(false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Exams.View) return router.push({ name: "Home" });
  fetchNui("Exams")
    .then((res) => {
      if (res) exams.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Exam"
      title="Exames"
      description="Registre, acompanhe e organize solicitações e resultados de exames realizados no ambiente hospitalar."
    >
      <template v-if="settings.permissions.Exams.Create" #append>
        <ButtonNew text="Novo exame" to="ExamsCreate" />
      </template>
    </PageTitle>
    <div class="flex-1 flex flex-col overflow-hidden">
      <Loading v-if="loading" text="Buscando exames no sistema..." />
      <Empty v-else-if="exams.length <= 0" text="Nenhum exame cadastrado." />
      <template v-else>
        <div class="flex items-center gap-4 mb-4">
          <div class="relative flex-1">
            <Search
              class="absolute top-1/2 right-4 -translate-y-1/2 size-4 text-white/50 pointer-events-none"
            />
            <input
              type="text"
              :class="[
                'relative z-10 w-full bg-white/[0.025] ring-1 ring-white/5 rounded-md py-2 pl-4 pr-12 transition',
                theme.grayscale ? 'focus:ring-white' : 'focus:ring-main',
              ]"
              placeholder="Pesquisar..."
              v-model="search"
            />
          </div>
          <div class="flex items-center gap-2">
            <p class="text-white/50 text-sm whitespace-nowrap"
              >Filtrar status:</p
            >
            <Dropdown>
              <template #trigger="{ isOpen }">
                <Container
                  :class="[
                    'w-52 flex items-center transition py-2 px-4',
                    isOpen
                      ? theme.grayscale
                        ? '!ring-white'
                        : '!ring-main'
                      : '',
                  ]"
                >
                  <p class="flex-1 truncate">
                    {{ filterStatus ? statusLabels[filterStatus] : "Todos" }}
                  </p>
                  <ChevronDown class="text-white/50 size-4 min-w-4" />
                </Container>
              </template>
              <template #content="{ close }">
                <div
                  class="bg-from ring-1 p-2 ring-white/5 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 space-y-0.5 rounded-lg mt-1 max-h-64 overflow-hidden overflow-y-auto scrollbar-hide"
                >
                  <button
                    :class="[
                      'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 transition',
                      filterStatus
                        ? theme.grayscale
                          ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                          : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white'
                        : theme.grayscale
                          ? 'bg-white text-from ring-white'
                          : 'bg-main text-mainText ring-main',
                    ]"
                    @click="
                      () => {
                        close();
                        filterStatus = null;
                      }
                    "
                  >
                    Todos
                  </button>
                  <button
                    v-for="(label, key) in statusLabels"
                    :key="`status-${key}`"
                    :class="[
                      'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 truncate transition',
                      filterStatus === key
                        ? theme.grayscale
                          ? 'bg-white text-from ring-white'
                          : 'bg-main text-mainText ring-main'
                        : theme.grayscale
                          ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                          : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
                    ]"
                    @click="
                      () => {
                        close();
                        filterStatus = key;
                      }
                    "
                  >
                    {{ label }}
                  </button>
                </div>
              </template>
            </Dropdown>
          </div>
        </div>
        <div class="flex items-center w-full text-white/50">
          <div class="p-3 text-left w-[20%] min-w-[20%]">Paciente</div>
          <div class="p-3 text-left w-[20%] min-w-[20%]">Médico</div>
          <div class="p-3 text-center flex-1">Razão</div>
          <div class="p-3 text-center w-[16%] min-w-[16%]">Data</div>
          <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
        </div>
        <Empty v-if="filtered.length <= 0" text="Nenhum exame encontrado." />
        <div
          v-else
          class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
        >
          <div
            v-for="(item, index) in filtered"
            :key="index"
            class="flex items-center w-full odd:bg-white/5 odd:rounded"
          >
            <div class="p-3 text-left w-[20%] min-w-[20%] truncate">
              #{{ item.Patient.Passport }} - {{ item.Patient.Name }}
            </div>
            <div class="p-3 text-left w-[20%] min-w-[20%] truncate">
              #{{ item.Doctor.Passport }} - {{ item.Doctor.Name }}
            </div>
            <div class="p-3 text-center flex-1 truncate">{{ item.Name }}</div>
            <div class="p-3 text-center w-[16%] min-w-[16%] truncate">
              {{ formatDate(item.Date, "DD/MM/YYYY HH:mm") }}
            </div>
            <div
              class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
            >
              <ActionButton
                class="!cursor-default"
                outline
                :type="actionType(item.Status, item.Date)"
                :tooltip="actionTooltip(item.Status, item.Date)"
                :icon="statusIcon(item.Status)"
                :key="`status-${item.Id}`"
              />
              <ActionButton
                type="show"
                to="ExamsDetails"
                :params="{ id: item.Id }"
                :key="`show-${item.Id}`"
              />
              <ActionButton
                v-if="settings.permissions.Exams.Edit"
                type="edit"
                to="ExamsEdit"
                :params="{ id: item.Id }"
                :key="`edit-${item.Id}`"
              />
              <ActionButton
                v-if="settings.permissions.Exams.Delete"
                type="destroy"
                tooltip="Excluir"
                @click="openDelete(true, item.Id)"
                :key="`destroy-${item.Id}`"
              />
            </div>
          </div>
        </div>
      </template>
    </div>
    <Dialog
      :show="!(!deleteShow || !selected)"
      @close="openDelete(false)"
      @confirm="destroy"
      title="Excluir exame"
      :icon="Trash"
      confirm-text="Sim"
      :loading="deleting"
    >
      <div
        v-if="selected"
        class="w-full flex flex-col items-center text-center"
      >
        <p class="text-white/50">
          Você tem certeza que deseja excluir o exame
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ selected.Name }}</strong
          >
          do paciente
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >#{{ selected.Patient.Passport }} -
            {{ selected.Patient.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
