<script setup>
import { ref, markRaw, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Button from "@components/Button.vue";
import Select from "@components/Select.vue";
import Spinner from "@icons/Spinner.vue";
import Permissions from "@icons/Permissions.vue";
import Stethoscope from "@icons/Stethoscope.vue";
import Exam from "@icons/Exam.vue";
import MedicPlan from "@icons/MedicPlan.vue";
import Announcement from "@icons/Announcement.vue";
import Cash from "@icons/Cash.vue";
import Specialty from "@icons/Specialty.vue";
import Users from "@icons/Users.vue";
import Uniform from "@icons/Uniform.vue";
import Chest from "@icons/Chest.vue";

const router = useRouter();
const settings = useSettingsStore();
const selectedRole = ref("");
const loading = ref(true);
const saving = ref(false);
const permissionsData = ref({});
const categories = ref([
  {
    label: "Consultas",
    icon: markRaw(Stethoscope),
    items: [
      {
        name: "Consultations.View",
        label: "Ver consultas",
        description: "Permite ver a lista de consultas",
        enabled: false,
      },
      {
        name: "Consultations.Create",
        label: "Criar consultas",
        description: "Permite criar novas consultas",
        enabled: false,
      },
      {
        name: "Consultations.Edit",
        label: "Editar consultas",
        description: "Permite editar consultas existentes",
        enabled: false,
      },
      {
        name: "Consultations.Delete",
        label: "Excluir consultas",
        description: "Permite excluir consultas",
        enabled: false,
      },
    ],
  },
  {
    label: "Exames",
    icon: markRaw(Exam),
    items: [
      {
        name: "Exams.View",
        label: "Ver exames",
        description: "Permite ver a lista de exames",
        enabled: false,
      },
      {
        name: "Exams.Create",
        label: "Criar exames",
        description: "Permite criar novos exames",
        enabled: false,
      },
      {
        name: "Exams.Edit",
        label: "Editar exames",
        description: "Permite editar exames existentes",
        enabled: false,
      },
      {
        name: "Exams.Delete",
        label: "Excluir exames",
        description: "Permite excluir exames",
        enabled: false,
      },
    ],
  },
  {
    label: "Plano Médico",
    icon: markRaw(MedicPlan),
    items: [
      {
        name: "MedicPlan",
        label: "Estender plano médico",
        description: "Permite estender o plano médico",
        enabled: false,
      },
    ],
  },
  {
    label: "Avisos",
    icon: markRaw(Announcement),
    items: [
      {
        name: "Announcements.Create",
        label: "Criar avisos",
        description: "Permite criar novos avisos",
        enabled: false,
      },
      {
        name: "Announcements.Edit",
        label: "Editar avisos",
        description: "Permite editar avisos existentes",
        enabled: false,
      },
      {
        name: "Announcements.Delete",
        label: "Excluir avisos",
        description: "Permite excluir avisos",
        enabled: false,
      },
    ],
  },
  {
    label: "Banco",
    icon: markRaw(Cash),
    items: [
      {
        name: "Bank.View",
        label: "Ver saldo",
        description: "Permite ver o saldo atual",
        enabled: false,
      },
      {
        name: "Bank.Deposit",
        label: "Adicionar fundos",
        description: "Permite adicionar fundos",
        enabled: false,
      },
      {
        name: "Bank.Withdraw",
        label: "Retirar fundos",
        description: "Permite retirar fundos",
        enabled: false,
      },
      {
        name: "Bank.Transfer",
        label: "Transferir fundos",
        description: "Permite transferir fundos para outras pessoas",
        enabled: false,
      },
    ],
  },
  {
    label: "Especialidades",
    icon: markRaw(Specialty),
    items: [
      {
        name: "Specialties.View",
        label: "Ver especialidades",
        description: "Permite ver a lista de especialidades",
        enabled: false,
      },
      {
        name: "Specialties.Create",
        label: "Adicionar especialidades",
        description: "Permite adicionar novas especialidades",
        enabled: false,
      },
      {
        name: "Specialties.Assign",
        label: "Atribuir/Remover especialidades",
        description: "Permite atribuir/remover especialidades a membros",
        enabled: false,
      },
      {
        name: "Specialties.Edit",
        label: "Editar especialidades",
        description: "Permite editar especialidades existentes",
        enabled: false,
      },
      {
        name: "Specialties.Delete",
        label: "Excluir especialidades",
        description: "Permite excluir especialidades",
        enabled: false,
      },
    ],
  },{
    label: "Uniformes",
    icon: markRaw(Uniform),
    items: [
      {
        name: "Presets.View",
        label: "Ver uniformes",
        description: "Permite ver a lista de uniformes",
        enabled: false,
      },
      {
        name: "Presets.Create",
        label: "Adicionar uniformes",
        description: "Permite adicionar novos uniformes",
        enabled: false,
      },
      {
        name: "Presets.Delete",
        label: "Excluir uniformes",
        description: "Permite excluir uniformes",
        enabled: false,
      },
    ],
  },
  {
    label: "Membros",
    icon: markRaw(Users),
    items: [
      {
        name: "Management.View",
        label: "Ver membros",
        description: "Permite ver a lista de membros",
        enabled: false,
      },
      {
        name: "Management.Create",
        label: "Adicionar membros",
        description: "Permite adicionar novos membros",
        enabled: false,
      },
      {
        name: "Management.Edit",
        label: "Trocar membro de cargo",
        description: "Permite trocar o cargo de um membro",
        enabled: false,
      },
      {
        name: "Management.Dismiss",
        label: "Demitir membros",
        description: "Permite demitir membros",
        enabled: false,
      },
      {
        name: "Management.RemoveService",
        label: "Remover de serviço",
        description: "Permite remover um membro de serviço",
        enabled: false,
      },
    ],
  },{
    label: "Registros do Baú",
    icon: markRaw(Chest),
    items: [
      {
        name: "Webhooks.View",
        label: "Ver registros",
        description: "Permite ver os registros do baú",
        enabled: false,
      },
      {
        name: "Webhooks.Edit",
        label: "Editar webhooks",
        description: "Permite editar os links dos registros",
        enabled: false,
      },
    ],
  }
]);

watch(selectedRole, (role) => {
  if (!role) return;
  categories.value.forEach((category) => {
    category.items.forEach((item) => {
      if (permissionsData.value[role]) {
        const parts = item.name.split(".");
        const data = permissionsData.value[role];
        if (parts.length === 1) {
          const key = parts[0];
          item.enabled = (key && key in data && data[key]) || false;
        } else if (parts.length === 2) {
          const [parent, child] = parts;
          if (!parent || !child) {
            item.enabled = false;
            return;
          }
          const branch = data[parent];
          item.enabled =
            (branch &&
              typeof branch === "object" &&
              child in branch &&
              branch[child]) ||
            false;
        } else item.enabled = false;
      } else item.enabled = false;
    });
  });
});

const toggle = (categoryIndex, itemIndex) => {
  if (
    categories.value[categoryIndex] &&
    categories.value[categoryIndex].items[itemIndex]
  ) {
    const enabled = !categories.value[categoryIndex].items[itemIndex].enabled;
    categories.value[categoryIndex].items[itemIndex].enabled = enabled;
    const parts =
      categories.value[categoryIndex].items[itemIndex].name.split(".");
    const data = permissionsData.value[selectedRole.value];
    if (data)
      if (parts.length === 1) {
        const key = parts[0];
        if (key) data[key] = enabled;
      } else if (parts.length === 2) {
        const [parent, child] = parts;
        if (parent && child) {
          const branch = data[parent];
          if (branch && typeof branch === "object") branch[child] = enabled;
        }
      }
  }
};

const save = () => {
  saving.value = true;
  const out = {};
  if (settings.groupData && settings.groupData.Hierarchy)
    settings.groupData.Hierarchy.forEach((_, index) => {
      const role = (index + 1).toString();
      out[role] = permissionsData.value[role]
        ? permissionsData.value[role]
        : {
            Consultations: {
              View: false,
              Create: false,
              Edit: false,
              Delete: false,
            },
            Exams: { View: false, Create: false, Edit: false, Delete: false },
            MedicPlan: false,
            Announcements: { Create: false, Edit: false, Delete: false },
            Bank: {
              View: false,
              Deposit: false,
              Withdraw: false,
              Transfer: false,
            },
            Specialties: {
              View: false,
              Create: false,
              Assign: false,
              Edit: false,
              Delete: false,
            },
            Management: {
              View: false,
              Create: false,
              Edit: false,
              Dismiss: false,
              RemoveService: false,
            },
          };
    });
  fetchNui("SavePermissions", { Permissions: out }).finally(
    () => (saving.value = false),
  );
};

onMounted(() => {
  if (settings.player.Level === 1) {
    loading.value = true;
    fetchNui("Permissions")
      .then((res) => {
        if (res) permissionsData.value = res;
      })
      .finally(() => (loading.value = false));
  } else router.push({ name: "Home" });
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Permissions"
      title="Permissões"
      description="Gerencie as permissões dos membros da organização, o que cada um pode ou não fazer."
    />
    <Loading v-if="loading" text="Buscando permissões no sistema..." />
    <template v-else>
      <Select
        label="Cargo"
        :options="settings.hierarchyOptions.slice(1)"
        :sort="() => 1"
        hide-search
        v-model="selectedRole"
      />
      <template v-if="selectedRole">
        <div
          class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-4"
        >
          <Container
            v-for="(category, categoryIndex) in categories"
            :key="`category-${categoryIndex}`"
            class="p-4"
          >
            <div
              class="font-light flex items-center gap-2 mb-4 pb-4 border-b border-white/10"
            >
              <component :is="category.icon" class="size-5 min-w-5 text-main" />
              <p class="font-medium">{{ category.label }}</p>
            </div>
            <div class="grid grid-cols-4 auto-rows-min gap-4">
              <Container
                v-for="(item, itemIndex) in category.items"
                :key="itemIndex"
                class="p-4 flex items-center justify-between gap-4"
              >
                <div class="font-light">
                  <p class="text-sm">{{ item.label }}</p>
                  <p class="text-xs text-white/50">{{ item.description }}</p>
                </div>
                <label
                  class="relative inline-block w-11 h-6 min-w-11 cursor-pointer"
                  @click="toggle(categoryIndex, itemIndex)"
                >
                  <span
                    :class="[
                      'absolute inset-0 transition-colors duration-200 ease-in-out rounded-full',
                      item.enabled ? 'bg-main' : 'bg-white/20',
                    ]"
                  ></span>
                  <span
                    :class="[
                      'absolute top-1/2 start-0.5 -translate-y-1/2 size-5 rounded-full shadow-xs transition duration-200 ease-in-out',
                      item.enabled ? 'translate-x-full bg-mainText' : 'bg-main',
                    ]"
                  ></span>
                </label>
              </Container>
            </div>
          </Container>
        </div>
        <Button @click="save" :disabled="saving">
          <p>Salvar alterações</p>
          <Spinner v-if="saving" class="size-5 min-w-5" />
        </Button>
      </template>
      <Empty
        v-else
        text="Selecione um cargo acima para editar as permissões."
      />
    </template>
  </div>
</template>
