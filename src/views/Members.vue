<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { maska as vMaska } from "@directives/maska";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import Dropdown from "@components/Dropdown.vue";
import Input from "@components/Input.vue";
import Users from "@icons/Users.vue";
import Search from "@icons/Search.vue";
import ChevronDown from "@icons/ChevronDown.vue";
import Plus from "@icons/Plus.vue";
import Close from "@icons/Close.vue";
import ArrowUp from "@icons/ArrowUp.vue";
import ArrowDown from "@icons/ArrowDown.vue";
import Service from "@icons/Service.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const inviting = ref(false);
const dismissing = ref(false);
const serviceLoading = ref(false);
const selectedPassport = ref(0);
const members = ref([]);
const invitePassport = ref("");
const search = ref("");
const specialties = ref([]);
const filterSpecialty = ref(null);
const filterHierarchy = ref(null);

const selectedSpecialty = computed(() =>
  specialties.value.find((e) => e.Id == filterSpecialty.value),
);
const selectedMember = computed(() =>
  members.value.find((e) => e.Passport == selectedPassport.value),
);

const filtered = computed(() =>
  members.value
    .filter((member) => {
      const q = search.value.toLowerCase();
      const matchesSearch =
        !search.value ||
        member.Name.toLowerCase().includes(q) ||
        member.Passport.toString().includes(search.value);
      const matchesSpecialty =
        !filterSpecialty.value ||
        member.Specialties.some((s) => s === selectedSpecialty.value?.Name);
      const matchesHierarchy =
        !filterHierarchy.value ||
        settings.groupData.Hierarchy[member.Hierarchy - 1] ===
          filterHierarchy.value;
      return matchesSearch && matchesSpecialty && matchesHierarchy;
    })
    .sort((a, b) => a.Hierarchy - b.Hierarchy || a.Passport - b.Passport),
);

const canDemote = (passport, hierarchy) =>
  settings.permissions.Management.Edit &&
  settings.player.Passport != passport &&
  settings.player.Level < hierarchy &&
  hierarchy < (settings.groupData?.Hierarchy?.length ?? 0);

const canDismiss = (passport, hierarchy) =>
  settings.permissions.Management.Dismiss &&
  settings.player.Passport != passport &&
  hierarchy > settings.player.Level;

const canRemoveService = (passport) =>
  settings.permissions.Management.RemoveService &&
  settings.player.Passport != passport;

const passportInputRef = ref(null);
const inviteShow = ref(false);
const openInvite = (show) => {
  if (show) {
    inviting.value = false;
    invitePassport.value = "";
    setTimeout(() => passportInputRef.value?.focus(), 100);
  }
  inviteShow.value = show;
};
const invite = () => {
  if (invitePassport.value) {
    inviting.value = true;
    fetchNui("Invite", { Passport: parseInt(invitePassport.value) }).finally(
      () => openInvite(false),
    );
  }
};

const dismissShow = ref(false);
const openDismiss = (show, passport) => {
  if (show && passport) {
    dismissing.value = false;
    selectedPassport.value = passport;
  }
  dismissShow.value = show;
};
const dismiss = () => {
  dismissing.value = true;
  fetchNui("Dismiss", { Passport: selectedPassport.value })
    .then((res) => {
      if (!res) return;
      const i = members.value.findIndex(
        (e) => e.Passport == selectedPassport.value,
      );
      if (i > -1) members.value.splice(i, 1);
    })
    .finally(() => openDismiss(false));
};

const serviceShow = ref(false);
const openService = (show, passport) => {
  if (show) {
    serviceLoading.value = false;
    selectedPassport.value = passport || 0;
  }
  serviceShow.value = show;
};
const removeService = () => {
  if (serviceLoading.value || !selectedPassport.value) return;
  serviceLoading.value = true;
  fetchNui("RemoveService", { Passport: selectedPassport.value })
    .then((res) => {
      if (!res) return;
      const member = members.value.find(
        (e) => e.Passport == selectedPassport.value,
      );
      if (member) member.Service = false;
    })
    .finally(() => openService(false));
};

const changeHierarchy = (passport, mode) => {
  fetchNui("Hierarchy", { Passport: passport, Mode: mode })
    .then((res) => {
      if (!res) return;
      const member = members.value.find((e) => e.Passport == passport);
      if (member) "Promote" == mode ? member.Hierarchy-- : member.Hierarchy++;
    })
    .finally(() => openDismiss(false));
};

onMounted(() => {
  if (settings.permissions.Management.View) {
    loading.value = true;
    Promise.all([
      fetchNui("Members").then((res) => {
        if (!res) return;
        const { Members, Max } = res;
        settings.group.Max = Max || settings.group.Max;
        members.value = Members;
      }),
      fetchNui("Specialties").then((res) => {
        if (res) specialties.value = res || [];
      }),
    ]).finally(() => {
      loading.value = false;
    });
  } else router.push({ name: "Home" });
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Users"
      :title="settings.groupData?.Name || settings.group?.Name || ''"
      description="Visualize a lista de membros da organização e acompanhe quem faz parte da equipe."
    >
      <template #append>
        <div class="flex items-center gap-2">
          <Container class="py-1.5 px-3 text-sm whitespace-nowrap">
            {{ members.length }}
            <span class="text-white/50"> / {{ settings.group.Max }}</span>
          </Container>
          <ButtonNew
            v-if="settings.permissions.Management.Create"
            text="Adicionar"
            @click="openInvite(true)"
          />
        </div>
      </template>
    </PageTitle>
    <div class="flex-1 flex flex-col overflow-hidden">
      <Loading v-if="loading" text="Buscando membros no sistema..." />
      <Empty v-else-if="members.length <= 0" text="Nenhum membro encontrado." />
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
              placeholder="Pesquisar por nome ou passaporte..."
              v-model="search"
            />
          </div>
          <div class="flex items-center gap-2">
            <p class="text-white/50 text-sm whitespace-nowrap">
              Filtrar especialidades:
            </p>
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
                    {{ selectedSpecialty?.Name || "Todas" }}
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
                      filterSpecialty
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
                        filterSpecialty = null;
                      }
                    "
                  >
                    Todas
                  </button>
                  <button
                    v-for="(specialty, index) in specialties"
                    :key="`specialty-${index}`"
                    :class="[
                      'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 truncate transition',
                      filterSpecialty === specialty.Id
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
                        filterSpecialty = specialty.Id;
                      }
                    "
                  >
                    {{ specialty.Name }}
                  </button>
                </div>
              </template>
            </Dropdown>
          </div>
          <div class="flex items-center gap-2">
            <p class="text-white/50 text-sm whitespace-nowrap"
              >Filtrar cargos:</p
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
                  <p class="flex-1 truncate">{{
                    filterHierarchy || "Todos"
                  }}</p>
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
                      filterHierarchy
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
                        filterHierarchy = null;
                      }
                    "
                  >
                    Todos
                  </button>
                  <button
                    v-for="(hierarchy, index) in settings.groupData
                      ?.Hierarchy || []"
                    :key="`hierarchy-${index}`"
                    :class="[
                      'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 truncate transition',
                      filterHierarchy === hierarchy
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
                        filterHierarchy = hierarchy;
                      }
                    "
                  >
                    {{ hierarchy }}
                  </button>
                </div>
              </template>
            </Dropdown>
          </div>
        </div>
        <div class="flex items-center w-full text-white/50">
          <div class="p-3 text-center w-[12%] min-w-[12%]">Passaporte</div>
          <div class="p-3 text-left flex-1">Nome</div>
          <div class="p-3 text-center w-[12%] min-w-[12%]">Especialidades</div>
          <div class="p-3 text-center w-[20%] min-w-[20%]">Cargo</div>
          <div class="p-3 text-center w-[20%] min-w-[20%]">Atividade</div>
          <div class="p-3 text-center w-[17%] min-w-[17%]">Ações</div>
        </div>
        <Empty v-if="filtered.length <= 0" text="Nenhum membro encontrado." />
        <div
          v-else
          class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide"
        >
          <div
            v-for="(member, index) in filtered"
            :key="index"
            class="flex items-center w-full odd:bg-white/5 odd:rounded"
          >
            <div class="p-3 text-center w-[12%] min-w-[12%] truncate">
              {{ member.Passport }}
            </div>
            <div class="p-3 text-left flex-1 truncate">{{ member.Name }}</div>
            <div
              class="p-3 text-center w-[12%] min-w-[12%] flex items-center justify-center flex-wrap gap-1.5"
            >
              <template v-if="member.Specialties.length <= 0">-</template>
              <template v-else>
                <div
                  v-for="(specialty, i) in [...member.Specialties].sort(
                    (a, b) => a.localeCompare(b),
                  )"
                  :key="`specialty-${i}`"
                  class="bg-white/10 text-white/75 rounded-full whitespace-nowrap px-2 text-xs py-0.5"
                >
                  {{ specialty }}
                </div>
              </template>
            </div>
            <div class="p-3 text-center w-[20%] min-w-[20%] truncate">
              {{ settings.groupData?.Hierarchy?.[member.Hierarchy - 1] }}
            </div>
            <div
              class="p-3 text-center w-[20%] min-w-[20%] truncate text-white/75"
            >
              {{ member.Status }}
            </div>
            <div
              class="p-3 text-center w-[17%] min-w-[17%] truncate flex items-center justify-center gap-1.5"
            >
              <ActionButton
                :class="[
                  member.Service && canRemoveService(member.Passport)
                    ? 'cursor-pointer'
                    : 'cursor-default',
                ]"
                :tooltip="
                  !member.Service
                    ? 'Fora de serviço'
                    : canRemoveService(member.Passport)
                      ? 'Remover de serviço'
                      : 'Em serviço'
                "
                :type="
                  !member.Service
                    ? 'destroy'
                    : canRemoveService(member.Passport)
                      ? 'secondary'
                      : 'edit'
                "
                :icon="Service"
                @click="
                  member.Service && canRemoveService(member.Passport)
                    ? openService(true, member.Passport)
                    : null
                "
              />
              <ActionButton
                tooltip="Promover"
                type="edit"
                :icon="ArrowUp"
                @click="changeHierarchy(member.Passport, 'Promote')"
                :disabled="
                  !(
                    settings.permissions.Management.Edit &&
                    settings.player.Passport != member.Passport &&
                    member.Hierarchy > settings.player.Level + 1
                  )
                "
              />
              <ActionButton
                tooltip="Rebaixar"
                type="show"
                :icon="ArrowDown"
                @click="changeHierarchy(member.Passport, 'Demote')"
                :disabled="!canDemote(member.Passport, member.Hierarchy)"
              />
              <ActionButton
                tooltip="Demitir"
                type="destroy"
                :icon="Close"
                @click="openDismiss(true, member.Passport)"
                :disabled="!canDismiss(member.Passport, member.Hierarchy)"
              />
            </div>
          </div>
        </div>
      </template>
    </div>
    <Dialog
      :show="inviteShow && settings.permissions.Management.Create"
      title="Adicionar membro"
      :icon="Plus"
      @close="openInvite(false)"
      confirmText="Adicionar"
      @confirm="invite"
      :loading="inviting"
    >
      <Input
        ref="passportInputRef"
        label="Passaporte"
        placeholder="Digite o passaporte"
        v-model="invitePassport"
        v-maska="'########'"
        :disabled="inviting"
      />
    </Dialog>
    <Dialog
      :show="!(!dismissShow || !selectedMember)"
      @close="openDismiss(false)"
      @confirm="dismiss"
      title="Demitir membro"
      :icon="Close"
      confirm-text="Sim"
      :loading="dismissing"
    >
      <div class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja demitir
          <strong
            :class="[
              'font-extrabold',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
            >{{ selectedMember.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>
    <Dialog
      :show="serviceShow && !!selectedMember"
      @close="openService(false)"
      @confirm="removeService"
      title="Remover do serviço"
      :icon="Service"
      confirm-text="Sim"
      :loading="serviceLoading"
    >
      <div v-if="selectedMember" class="w-full text-center">
        <p class="text-white/50">
          Você tem certeza que deseja remover
          <strong :class="['font-extrabold', theme.grayscale ? 'text-white' : 'text-main']">{{ selectedMember.Name }}</strong>
          do serviço?
        </p>
      </div>
    </Dialog>
  </div>
</template>
