<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import registerTheme from "@utils/registerTheme";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import fetchNui from "@utils/fetchNui";
import Toasts from "@components/Toasts.vue";
import MenuLink from "@components/MenuLink.vue";
import Grid from "@icons/Grid.vue";
import Stethoscope from "@icons/Stethoscope.vue";
import Exam from "@icons/Exam.vue";
import Patient from "@icons/Patient.vue";
import Announcement from "@icons/Announcement.vue";
import Cash from "@icons/Cash.vue";
import Specialty from "@icons/Specialty.vue";
import Ranking from "@icons/Ranking.vue";
import Users from "@icons/Users.vue";
import Permissions from "@icons/Permissions.vue";
import Logout from "@icons/Logout.vue";
import Uniform from "@icons/Uniform.vue";
import Chest from "@icons/Chest.vue";
import Scribble from "@icons/Scribble.vue";

const router = useRouter();
const settings = useSettingsStore();

const avatarError = (e) => {
  e.target.src = "./images/user.svg";
};

useNuiEvent("Open", (payload) => {
  router.push({ name: "Home" });
  const { Group, Player, Permissions } = payload;
  settings.group.Max = 0;
  settings.group.Name = Group;
  settings.player.Name = Player.Name;
  settings.player.Level = Player.Level;
  settings.player.Passport = Player.Passport;
  settings.permissions = Permissions;
  settings.display = true;
  fetchNui("Avatar", undefined, "mugshot").then((avatar) => {
    if (avatar) settings.player.Avatar = avatar;
  });
});

useNuiEvent("Notify", (payload) => {
  const { Title, Message, Type } = payload;
  notify({ type: Type, title: Title, text: Message });
});

useNuiEvent("Close", () => {
  settings.display = false;
});

useKeyboard("Escape", () => {
  if (settings.display) settings.close();
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    currency: { variable: "currency", default: "$" },
    groups: { variable: "groups", default: {} },
    items: { variable: "items", default: {} },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div v-if="settings.display" class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none">
        <div class="opacity-50">
          <Scribble :class="[
            'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
            theme.grayscale ? 'text-white' : 'text-main',
          ]" />
          <div :class="[
            'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
            theme.grayscale ? 'text-white opacity-50' : 'text-main',
          ]" />
          <div :class="[
            'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
            theme.grayscale ? 'text-white' : 'text-main',
          ]" />
          <div :class="[
            'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
          <Scribble :class="[
            'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
            theme.grayscale ? 'text-white opacity-50' : 'text-main',
          ]" />
          <div :class="[
            'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
            theme.grayscale
              ? 'bg-shadow-circle-grayscale'
              : 'bg-shadow-circle',
          ]" />
        </div>
      </div>
    </Transition>

    <Transition name="zoom">
      <div v-if="settings.display"
        class="relative z-10 flex h-[51rem] w-[87rem] items-stretch gap-10 rounded-2xl bg-from/90 p-10 ring-1 ring-white/10">
        <aside class="relative z-10 flex w-64 min-w-64 flex-col gap-4">
          <div class="flex items-center gap-4 px-1">
            <div
              :class="['flex size-11 min-w-11 items-center justify-center rounded-lg ring-1', theme.grayscale ? 'bg-white/10 text-white ring-white/20' : 'bg-main/15 text-main ring-main/30']">
              <Stethoscope class="size-5" />
            </div>
            <div class="min-w-0">
              <p class="truncate text-lg font-bold text-white">EMS</p>
              <p class="truncate text-xs font-semibold uppercase text-white/35">GESTÃO MÉDICA</p>
            </div>
          </div>

          <nav class="flex-1 space-y-1.5 overflow-y-auto scrollbar-hide">
            <p class="px-3 pt-2 text-[0.65rem] font-bold uppercase tracking-widest text-white/30">Visão geral</p>
            <MenuLink :icon="Grid" title="Página Inicial" name="Home" show-label />
            <MenuLink v-if="settings.permissions.Consultations.View" :icon="Stethoscope" title="Consultas"
              name="Consultations" show-label />
            <MenuLink v-if="settings.permissions.Exams.View" :icon="Exam" title="Exames" name="Exams" show-label />
            <MenuLink :icon="Patient" title="Ficha do Paciente" name="Consult" show-label />
            <MenuLink :icon="Announcement" title="Avisos" name="Announcements" show-label />

            <p class="px-3 pt-4 text-[0.65rem] font-bold uppercase tracking-widest text-white/30">Organização</p>
            <MenuLink v-if="settings.permissions.Bank.View" :icon="Cash" title="Banco" name="Bank" show-label />
            <MenuLink v-if="settings.permissions.Specialties.View" :icon="Specialty" title="Especialidades"
              name="Specialties" show-label />
            <MenuLink v-if="settings.permissions.Presets.View" :icon="Uniform" title="Uniformes" name="Presets"
              show-label />
            <MenuLink :icon="Ranking" title="Ranking" name="Ranking" show-label />
            <MenuLink v-if="settings.permissions.Management.View" :icon="Users" title="Membros" name="Members"
              show-label />
            <MenuLink v-if="settings.permissions.Webhooks.View" :icon="Chest" title="Registros do Baú" name="Webhooks"
              show-label />
            <MenuLink v-if="settings.player.Level === 1" :icon="Permissions" title="Permissões" name="Permissions"
              show-label />
          </nav>

          <div class="flex items-center gap-3 border-t border-white/10 pt-4">
            <div class="size-11 shrink-0">
              <img :src="settings.player.Avatar ?? './images/user.svg'"
                class="size-full rounded-full object-contain object-center" @error="avatarError" />
            </div>
            <div class="min-w-0 flex-1 overflow-hidden">
              <p class="truncate text-xs text-white/45">Olá, seja bem-vindo(a)</p>
              <p class="truncate text-sm font-semibold text-white">{{ settings.player.Name }}</p>
            </div>
            <MenuLink as="button" :icon="Logout" title="Sair" :onClick="settings.close" />
          </div>
        </aside>

        <main class="relative z-10 min-w-0 flex-1 overflow-hidden">
          <router-view v-slot="{ Component }">
            <Transition name="fade">
              <component :is="Component"
                class="absolute left-0 top-0 flex size-full flex-col items-stretch gap-10 overflow-hidden" />
            </Transition>
          </router-view>
        </main>
        <Toasts />
      </div>
    </Transition>
  </div>
</template>
