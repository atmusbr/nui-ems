<script setup>
import { ref, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import InputText from "@components/InputText.vue";
import Input from "@components/Input.vue";
import Select from "@components/Select.vue";
import DatePicker from "@components/DatePicker.vue";
import TimePicker from "@components/TimePicker.vue";
import Textarea from "@components/Textarea.vue";
import Button from "@components/Button.vue";
import Plus from "@icons/Plus.vue";
import Spinner from "@icons/Spinner.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const reason = ref("");
const passport = ref("");
const date = ref(new Date());
const status = ref("");
const description = ref("");

const submit = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Razão", value: reason.value },
      { label: "Paciente", value: passport.value },
      { label: "Status", value: status.value },
      { label: "Descrição", value: description.value },
    ])
  )
    return;
  if (status.value === "") return;
  loading.value = true;
  fetchNui("CreateConsultation", {
    Reason: reason.value,
    Passport: parseInt(passport.value),
    Date: Math.floor(date.value.getTime() / 1000),
    Status: status.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) router.push({ name: "Consultations" });
    })
    .finally(() => (loading.value = false));
};

watch(status, (value) => {
  if (value === "appointment" && date.value < new Date())
    date.value = new Date();
  if (value !== "appointment" && date.value > new Date())
    date.value = new Date();
});

onMounted(() => {
  if (!settings.permissions.Consultations.Create)
    return router.push({ name: "Consultations" });
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Plus"
      title="Nova consulta"
      description="Registre uma nova consulta com dados completos do atendimento, paciente envolvido e informações clínicas."
      back="Consultations"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <InputText label="Médico" :value="settings.player.Name" truncate />
      <Input
        label="Razão"
        placeholder="Digite a razão do agendamento"
        v-model="reason"
        :disabled="loading"
      />
      <Select
        label="Paciente"
        placeholder="Nenhum paciente selecionado"
        search-placeholder="Nome ou Passaporte..."
        v-model="passport"
        :disabled="loading"
      />
      <div class="w-full grid grid-cols-2 gap-6">
        <DatePicker
          label="Data"
          v-model="date"
          :min-date="status === 'appointment' ? new Date() : undefined"
          :max-date="status !== 'appointment' ? new Date() : undefined"
          :disabled="loading"
        />
        <TimePicker
          v-model="date"
          label="Horário"
          placeholder="Selecione um horário"
        />
      </div>
      <Select
        label="Status"
        placeholder="Selecione o status da consulta"
        :options="[
          { Label: 'Realizada', Value: 'realized' },
          { Label: 'Cancelada', Value: 'canceled' },
          { Label: 'Agendamento', Value: 'appointment' },
        ]"
        hide-search
        v-model="status"
        :disabled="loading"
      />
      <Textarea
        label="Descrição"
        placeholder="Insira a descrição do ocorrido"
        v-model="description"
        :disabled="loading"
      />
      <Button @click="submit" :disabled="loading">
        <p>Registrar consulta</p>
        <Spinner v-if="loading" class="w-4 h-4 min-w-4" />
      </Button>
    </div>
  </div>
</template>
