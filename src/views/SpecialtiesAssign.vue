<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import validateFields from "@utils/validateFields";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Select from "@components/Select.vue";
import Button from "@components/Button.vue";
import ActionButton from "@components/ActionButton.vue";
import UserAdd from "@icons/UserAdd.vue";
import Spinner from "@icons/Spinner.vue";
import Close from "@icons/Close.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const loading = ref(false);
const assigning = ref(false);
const removing = ref(false);
const specialtyName = ref("-");
const selectedMember = ref(null);
const selectedPassport = ref(0);
const members = ref([]);
const selected = computed(() =>
  members.value.find((e) => e.Passport == selectedPassport.value),
);
const id = parseInt(
  (Array.isArray(route.params.id) ? route.params.id[0] : route.params.id) ||
    "0",
);

const assign = () => {
  if (loading.value || assigning.value) return;
  if (
    !validateFields([{ label: "Membro", value: selectedMember.value }]) &&
    selectedMember.value
  ) {
    assigning.value = true;
    fetchNui("AssignSpecialty", { Id: id, Passport: selectedMember.value })
      .then((res) => {
        if (res) {
          members.value.push(res);
          members.value = members.value.sort((a, b) => a.Passport - b.Passport);
          selectedMember.value = 0;
        }
      })
      .finally(() => (assigning.value = false));
  }
};

const removeShow = ref(false);
const openRemove = (show, passport) => {
  if (show && passport) {
    removing.value = false;
    selectedPassport.value = passport;
  }
  removeShow.value = show;
};
const remove = () => {
  removing.value = true;
  fetchNui("RemoveSpecialty", { Id: id, Passport: selectedPassport.value })
    .then((res) => {
      if (!res) return;
      const i = members.value.findIndex(
        (e) => e.Passport == selectedPassport.value,
      );
      if (i > -1) members.value.splice(i, 1);
    })
    .finally(() => openRemove(false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Specialties.Assign)
    return router.push({ name: "Specialties" });
  fetchNui("GetSpecialty", { Id: id })
    .then((res) => {
      if (!res) return router.push({ name: "Specialties" });
      members.value = res.Members.sort((a, b) => a.Passport - b.Passport);
      selectedMember.value = 0;
      specialtyName.value = res.Name;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="UserAdd"
      title="Atribuir especialidade"
      description="Atribua ou remova especialidades de membros da organização de forma simples e rápida conforme necessário."
      back="Specialties"
    />
    <div class="flex flex-col gap-6">
      <Container class="py-3 px-5">
        <p class="text-white/50 text-xs">Especialidade</p>
        {{ specialtyName }}
      </Container>
      <Select
        label="Membro"
        placeholder="Nenhum membro selecionado"
        search-placeholder="Nome ou Passporte..."
        v-model="selectedMember"
        :disabled="loading || assigning"
      />
      <Button @click="assign" :disabled="loading || assigning">
        <p>Atribuir especialidade</p>
        <Spinner v-if="assigning" class="w-4 h-4 min-w-4" />
      </Button>
    </div>
    <div
      class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <h2 class="font-semibold text-xl">Membros com a especialidade</h2>
      <Loading v-if="loading" text="Carregando membros..." />
      <Empty
        v-else-if="members.length <= 0"
        text="Nenhum membro possui essa especialidade."
      />
      <template v-else>
        <div class="flex items-center w-full text-white/50 mt-4">
          <div class="p-3 text-center w-[12%] min-w-[12%]">Passaporte</div>
          <div class="p-3 text-center flex-1">Nome</div>
          <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
        </div>
        <div
          class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
        >
          <div
            v-for="(member, index) in members"
            :key="index"
            class="flex items-center w-full odd:bg-white/5 odd:rounded"
          >
            <div class="p-3 text-center w-[12%] min-w-[12%] truncate">
              {{ member.Passport }}
            </div>
            <div class="p-3 text-center flex-1 truncate">{{ member.Name }}</div>
            <div
              class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
            >
              <ActionButton
                type="destroy"
                tooltip="Remover"
                :icon="Close"
                @click="openRemove(true, member.Passport)"
              />
            </div>
          </div>
        </div>
      </template>
    </div>
    <Dialog
      :show="!(!removeShow || !selected)"
      @close="openRemove(false)"
      @confirm="remove"
      title="Remover especialidade"
      :icon="Close"
      confirm-text="Sim"
      :loading="removing"
    >
      <div
        v-if="selected"
        class="w-full flex flex-col items-center text-center"
      >
        <p class="text-white/50">
          Você tem certeza que deseja remover a especialidade do membro
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ selected.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
