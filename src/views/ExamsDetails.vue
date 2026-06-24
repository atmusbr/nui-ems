<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import InputText from "@components/InputText.vue";
import Eye from "@icons/Eye.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const exam = ref({
  Id: 0,
  Doctor: { Name: "", Passport: 0 },
  Patient: { Name: "", Passport: 0 },
  Name: "",
  Date: 0,
  Status: "appointment",
  Description: "",
});
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);
const passport = parseInt(
  (Array.isArray(route.params.passport)
    ? route.params.passport[0]
    : route.params.passport) || "0",
);

const statusLabel = computed(() => {
  switch (exam.value.Status) {
    case "appointment": {
      const d = new Date(1000 * exam.value.Date);
      d.setHours(0, 0, 0, 0);
      const n = new Date();
      n.setHours(0, 0, 0, 0);
      return d.getTime() < n.getTime()
        ? "Atrasada"
        : d.getTime() === n.getTime()
          ? "Hoje"
          : "Agendada";
    }
    case "canceled":
      return "Cancelada";
    case "realized":
      return "Realizada";
  }
});

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Exams.View) return router.push({ name: "Exams" });
  fetchNui("GetExam", { Id: id })
    .then((res) => {
      if (!res) return router.push({ name: "Exams" });
      exam.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Eye"
      title="Detalhes do exame"
      description="Visualização completa dos dados do exame, facilitando análise objetiva e garantindo precisão no acompanhamento."
      :back="passport ? 'Individual' : 'Exams'"
      :params="passport ? { id: passport } : undefined"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Loading v-if="loading" text="Buscando os dados do exame..." />
      <template v-else>
        <div class="w-full grid grid-cols-2 gap-6">
          <InputText label="Médico" :value="exam.Doctor.Name" truncate />
          <InputText
            label="Data"
            :value="exam.Date ? formatDate(exam.Date) : exam.Date"
          />
        </div>
        <InputText label="Paciente" :value="exam.Patient.Name" />
        <InputText label="Nome do exame" :value="exam.Name" />
        <InputText label="Status" :value="statusLabel" />
        <InputText label="Descrição" :value="exam.Description" html />
      </template>
    </div>
  </div>
</template>
