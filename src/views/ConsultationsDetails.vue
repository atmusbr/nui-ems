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
const consultation = ref({
  Id: 0,
  Doctor: { Name: "", Passport: 0 },
  Patient: { Name: "", Passport: 0 },
  Reason: "",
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
  switch (consultation.value.Status) {
    case "appointment": {
      const d = new Date(1000 * consultation.value.Date);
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
  if (!settings.permissions.Consultations.View)
    return router.push({ name: "Consultations" });
  fetchNui("GetConsultation", { Id: id })
    .then((res) => {
      if (!res) return router.push({ name: "Consultations" });
      consultation.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Eye"
      title="Detalhes da consulta"
      description="Visualização completa dos dados registrados da consulta, permitindo análise clara e acompanhamento preciso."
      :back="passport ? 'Individual' : 'Consultations'"
      :params="passport ? { id: passport } : undefined"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Loading v-if="loading" text="Buscando os dados da consulta..." />
      <template v-else>
        <div class="w-full grid grid-cols-2 gap-6">
          <InputText
            label="Médico"
            :value="consultation.Doctor.Name"
            truncate
          />
          <InputText
            label="Data"
            :value="
              consultation.Date
                ? formatDate(consultation.Date)
                : consultation.Date
            "
          />
        </div>
        <InputText label="Paciente" :value="consultation.Patient.Name" />
        <InputText label="Razão" :value="consultation.Reason" />
        <InputText label="Status" :value="statusLabel" />
        <InputText label="Descrição" :value="consultation.Description" html />
      </template>
    </div>
  </div>
</template>
