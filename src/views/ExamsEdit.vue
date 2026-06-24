<script setup>
import { ref, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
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
import Edit from "@icons/Edit.vue";
import Spinner from "@icons/Spinner.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const doctorName = ref("");
const name = ref("");
const patient = ref(null);
const date = ref(new Date());
const status = ref("");
const description = ref("");
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

const submit = () => {
  if (loading.value) return;
  if (
    validateFields([
      { label: "Nome do exame", value: name.value },
      { label: "Status", value: status.value },
      { label: "Descrição", value: description.value },
    ])
  )
    return;
  if (status.value === "") return;
  loading.value = true;
  fetchNui("UpdateExam", {
    Id: id,
    Name: name.value,
    Date: Math.floor(date.value.getTime() / 1000),
    Status: status.value,
    Description: description.value,
  })
    .then((res) => {
      if (res) router.push({ name: "Exams" });
    })
    .finally(() => (loading.value = false));
};

watch(status, (value) => {
  if (value === "appointment" && date.value < new Date())
    date.value = new Date();
  if (value !== "appointment" && date.value > new Date())
    date.value = new Date();
});

onMounted(async () => {
  loading.value = true;
  if (!settings.permissions.Exams.Edit) return router.push({ name: "Exams" });
  fetchNui("GetExam", { Id: id })
    .then((res) => {
      if (!res) return router.push({ name: "Exams" });
      doctorName.value = res.Doctor.Name;
      name.value = res.Name;
      patient.value = res.Patient;
      date.value = new Date(1000 * res.Date);
      status.value = res.Status;
      description.value = res.Description;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Edit"
      title="Editar exame"
      description="Ajuste as informações do exame, garantindo precisão e consistência nos dados do sistema."
      back="Exams"
    />
    <div
      class="flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <InputText label="Médico" :value="doctorName || '-'" truncate />
      <Input
        label="Nome do exame"
        placeholder="Digite o nome do exame"
        v-model="name"
        :disabled="loading"
      />
      <InputText
        label="Paciente"
        :value="patient ? `#${patient.Passport} - ${patient.Name}` : '-'"
        truncate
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
        placeholder="Selecione o status do exame"
        :options="[
          { Label: 'Realizado', Value: 'realized' },
          { Label: 'Cancelado', Value: 'canceled' },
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
        <p>Registrar exame</p>
        <Spinner v-if="loading" class="w-4 h-4 min-w-4" />
      </Button>
    </div>
  </div>
</template>
