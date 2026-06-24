<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import Input from "@components/Input.vue";
import Specialty from "@icons/Specialty.vue";
import Plus from "@icons/Plus.vue";
import Edit from "@icons/Edit.vue";
import Trash from "@icons/Trash.vue";
import UserAdd from "@icons/UserAdd.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const deleting = ref(false);
const modalLoading = ref(false);
const selectedId = ref(0);
const list = ref([]);
const selected = computed(() =>
  list.value.find((e) => e.Id == selectedId.value),
);
const name = ref("");
const mode = ref("Create");
const formShow = ref(false);
const nameInputRef = ref(null);

const openForm = (show, formMode = "Create", id) => {
  if (show) {
    modalLoading.value = false;
    mode.value = formMode;
    if ("Edit" == formMode && id) {
      selectedId.value = id;
      const item = list.value.find((e) => e.Id == id);
      if (item) name.value = item.Name;
    } else {
      selectedId.value = 0;
      name.value = "";
    }
    setTimeout(() => nameInputRef.value?.focus(), 100);
  }
  formShow.value = show;
};

const submit = () => {
  if (modalLoading.value) return;
  if ("" === name.value.trim()) return;
  modalLoading.value = true;
  fetchNui(
    "Create" == mode.value ? "CreateSpecialty" : "UpdateSpecialty",
    "Create" == mode.value
      ? { Name: name.value.trim() }
      : { Id: selectedId.value, Name: name.value.trim() },
  )
    .then((res) => {
      if (res)
        if ("Create" == mode.value && "number" == typeof res)
          list.value.push({ Id: res, Name: name.value.trim(), Members: 0 });
        else if ("Edit" == mode.value && true === res) {
          const item = list.value.find((e) => e.Id == selectedId.value);
          if (item) item.Name = name.value.trim();
        }
    })
    .finally(() => openForm(false));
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
    fetchNui("DestroySpecialty", { Id: selectedId.value })
      .then((res) => {
        if (!res) return;
        const i = list.value.findIndex((e) => e.Id == selectedId.value);
        if (i > -1) list.value.splice(i, 1);
      })
      .finally(() => openDelete(false));
  }
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Specialties.View)
    return router.push({ name: "Home" });
  fetchNui("Specialties")
    .then((res) => {
      if (res) list.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Specialty"
      title="Especialidades"
      description="Veja todas as especialidades criadas na organização, suas funções e os membros que possuem cada uma delas."
    >
      <template v-if="settings.permissions.Specialties.Create" #append>
        <ButtonNew
          text="Nova especialidade"
          @click="openForm(true, 'Create')"
        />
      </template>
    </PageTitle>
    <div class="flex-1 flex flex-col overflow-hidden">
      <Loading v-if="loading" text="Buscando especialidades no sistema..." />
      <Empty
        v-else-if="list.length <= 0"
        text="Nenhuma especialidade cadastrada."
      />
      <template v-else>
        <div class="flex items-center w-full text-white/50">
          <div class="p-3 text-left flex-1">Nome</div>
          <div class="p-3 text-center w-[25%] min-w-[25%]">
            Membros com a especialidade
          </div>
          <div class="p-3 text-center w-[15%] min-w-[15%]">Ações</div>
        </div>
        <div
          class="flex-1 flex flex-col overflow-hidden overflow-y-auto scrollbar-hide"
        >
          <div
            v-for="(item, index) in list"
            :key="index"
            class="flex items-center w-full odd:bg-white/5 odd:rounded"
          >
            <div class="p-3 text-left flex-1 truncate">{{ item.Name }}</div>
            <div class="p-3 text-center w-[25%] min-w-[25%] truncate">
              {{ item.Members }}
            </div>
            <div
              class="p-3 text-center w-[15%] min-w-[15%] truncate flex items-center justify-center gap-1.5"
            >
              <template
                v-if="
                  settings.permissions.Specialties.Assign ||
                  settings.permissions.Specialties.Edit ||
                  settings.permissions.Specialties.Delete
                "
              >
                <ActionButton
                  v-if="settings.permissions.Specialties.Assign"
                  type="show"
                  to="SpecialtiesAssign"
                  :params="{ id: item.Id }"
                  tooltip="Atribuir"
                  :icon="UserAdd"
                />
                <ActionButton
                  v-if="settings.permissions.Specialties.Edit"
                  type="edit"
                  @click="openForm(true, 'Edit', item.Id)"
                />
                <ActionButton
                  v-if="settings.permissions.Specialties.Delete"
                  type="destroy"
                  tooltip="Excluir"
                  @click="openDelete(true, item.Id)"
                />
              </template>
              <p v-else>-</p>
            </div>
          </div>
        </div>
      </template>
    </div>
    <Dialog
      :show="
        !(
          !formShow ||
          (!settings.permissions.Specialties.Create &&
            !settings.permissions.Specialties.Edit) ||
          ('Edit' == mode && !selected)
        )
      "
      :title="('Edit' == mode ? 'Editar' : 'Adicionar') + ' especialidade'"
      :icon="'Edit' == mode ? Edit : Plus"
      @close="openForm(false)"
      :confirmText="'Edit' == mode ? 'Salvar Alterações' : 'Adicionar'"
      @confirm="submit"
      :loading="modalLoading"
    >
      <Input
        ref="nameInputRef"
        label="Nome"
        placeholder="Digite o nome"
        v-model="name"
        :disabled="modalLoading"
      />
    </Dialog>
    <Dialog
      :show="!(!deleteShow || !selected)"
      @close="openDelete(false)"
      @confirm="destroy"
      title="Excluir especialidade"
      :icon="Trash"
      confirm-text="Sim"
      :loading="deleting"
    >
      <div
        v-if="selected"
        class="w-full flex flex-col items-center text-center"
      >
        <p class="text-white/50">
          Você tem certeza que deseja excluir a especialidade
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
