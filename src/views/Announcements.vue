<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import vTooltip from "@directives/tooltip";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import Input from "@components/Input.vue";
import Textarea from "@components/Textarea.vue";
import Announcement from "@icons/Announcement.vue";
import Plus from "@icons/Plus.vue";
import Edit from "@icons/Edit.vue";
import Trash from "@icons/Trash.vue";

const settings = useSettingsStore();
const loading = ref(false);
const deleting = ref(false);
const modalLoading = ref(false);
const mode = ref("Create");
const selectedId = ref(0);
const list = ref([]);
const selected = computed(() =>
  list.value.find((e) => e.Id == selectedId.value),
);
const title = ref("");
const description = ref("");
const titleInputRef = ref(null);
const formShow = ref(false);
const sortedList = computed(() =>
  [...list.value].sort((a, b) => b.Date - a.Date),
);

const openForm = (show, formMode, id) => {
  if (show && formMode) {
    modalLoading.value = false;
    mode.value = formMode;
    if ("Edit" == formMode && id) {
      selectedId.value = id;
      title.value = selected.value?.Title || "";
      description.value = selected.value?.Description || "";
    } else {
      title.value = "";
      description.value = "";
    }
    setTimeout(() => titleInputRef.value?.focus(), 100);
  }
  formShow.value = show;
};

const submit = () => {
  if (title.value && description.value && "<p><p>" != description.value)
    if (((modalLoading.value = true), "Edit" == mode.value)) {
      if (
        !selected.value ||
        (title.value == selected.value.Title &&
          description.value == selected.value.Description)
      )
        return openForm(false);
      fetchNui("UpdateAnnouncement", {
        Id: selectedId.value,
        Title: title.value,
        Description: description.value,
      })
        .then((res) => {
          if (res && selected.value) {
            selected.value.Updated = Math.floor(Date.now() / 1000);
            selected.value.Title = title.value;
            selected.value.Description = description.value;
          }
        })
        .finally(() => openForm(false));
    } else
      fetchNui("CreateAnnouncement", {
        Title: title.value,
        Description: description.value,
      })
        .then((res) => {
          if (res)
            list.value.push({
              Id: res,
              Date: Math.floor(Date.now() / 1000),
              Title: title.value,
              Description: description.value,
            });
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
  deleting.value = true;
  fetchNui("DestroyAnnouncement", { Id: selectedId.value })
    .then((res) => {
      if (!res) return;
      const i = list.value.findIndex((e) => e.Id == selectedId.value);
      if (i > -1) list.value.splice(i, 1);
    })
    .finally(() => openDelete(false));
};

watch(
  () => settings.display,
  () => {
    openForm(false);
  },
);

onMounted(() => {
  loading.value = true;
  fetchNui("Announcements")
    .then((res) => {
      if (res) list.value = res;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Announcement"
      title="Avisos"
      description="Confira comunicados importantes da organização, como reuniões, eventos e mudanças internas."
    >
      <template v-if="settings.permissions.Announcements.Create" #append>
        <ButtonNew text="Adicionar aviso" @click="openForm(true, 'Create')" />
      </template>
    </PageTitle>
    <div class="flex-1 flex flex-col overflow-hidden">
      <Loading v-if="loading" text="Buscando avisos no sistema..." />
      <Empty v-else-if="list.length <= 0" text="Nenhum aviso cadastrado." />
      <div
        v-else
        class="flex-1 flex flex-col gap-4 overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <Container
          v-for="(item, index) in sortedList"
          :key="index"
          class="py-4 px-6"
        >
          <div class="flex items-center justify-between gap-4">
            <h2 class="text-lg font-semibold">
              {{ item.Title }}
              <span class="ml-1 text-xs text-white/50 font-normal align-middle"
                >• {{ formatDate(item.Date) }}</span
              >
              <span
                v-if="item.Updated"
                v-tooltip="formatDate(item.Updated)"
                class="text-xs text-white/50 font-normal align-middle"
              >
                (Editado)</span
              >
            </h2>
            <div
              v-if="
                settings.permissions.Announcements.Edit ||
                settings.permissions.Announcements.Delete
              "
              class="flex items-center gap-1.5"
            >
              <ActionButton
                v-if="settings.permissions.Announcements.Edit"
                type="edit"
                @click="openForm(true, 'Edit', item.Id)"
              />
              <ActionButton
                v-if="settings.permissions.Announcements.Delete"
                type="destroy"
                tooltip="Excluir"
                @click="openDelete(true, item.Id)"
              />
            </div>
          </div>
          <p class="text-white/50" v-html="item.Description"></p>
        </Container>
      </div>
    </div>
    <Dialog
      :show="
        !(
          !formShow ||
          (!settings.permissions.Announcements.Create &&
            !settings.permissions.Announcements.Edit) ||
          ('Edit' == mode && !selected)
        )
      "
      :title="('Edit' == mode ? 'Editar' : 'Adicionar') + ' aviso'"
      :icon="'Edit' == mode ? Edit : Plus"
      @close="openForm(false)"
      :confirmText="'Edit' == mode ? 'Salvar Alterações' : 'Adicionar'"
      @confirm="submit"
      :loading="modalLoading"
    >
      <div class="space-y-6">
        <Input
          ref="titleInputRef"
          label="Título"
          placeholder="Digite o título"
          v-model="title"
          :disabled="modalLoading"
        />
        <Textarea
          label="Descrição"
          placeholder="Digite a descrição"
          v-model="description"
          :disabled="modalLoading"
        />
      </div>
    </Dialog>
    <Dialog
      :show="
        !(!deleteShow || !selected) && settings.permissions.Announcements.Delete
      "
      @close="openDelete(false)"
      @confirm="destroy"
      title="Excluir aviso"
      :icon="Trash"
      confirm-text="Sim"
      :loading="deleting"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja excluir o aviso
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ selected.Title }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
