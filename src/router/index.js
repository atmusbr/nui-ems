import { createRouter, createWebHashHistory } from "vue-router";

import Home from "@views/Home.vue";
import Consultations from "@views/Consultations.vue";
import ConsultationsCreate from "@views/ConsultationsCreate.vue";
import ConsultationsEdit from "@views/ConsultationsEdit.vue";
import ConsultationsDetails from "@views/ConsultationsDetails.vue";
import Exams from "@views/Exams.vue";
import ExamsCreate from "@views/ExamsCreate.vue";
import ExamsEdit from "@views/ExamsEdit.vue";
import ExamsDetails from "@views/ExamsDetails.vue";
import Consult from "@views/Consult.vue";
import Individual from "@views/Individual.vue";
import Announcements from "@views/Announcements.vue";
import Bank from "@views/Bank.vue";
import Specialties from "@views/Specialties.vue";
import SpecialtiesAssign from "@views/SpecialtiesAssign.vue";
import Ranking from "@views/Ranking.vue";
import Members from "@views/Members.vue";
import Permissions from "@views/Permissions.vue";
import Webhooks from "@/views/Webhooks.vue";
import Presets from "@/views/Presets.vue";

const routes = [
  { path: "/", name: "Home", component: Home },
  { path: "/Consultations", name: "Consultations", component: Consultations },
  {
    path: "/ConsultationsCreate",
    name: "ConsultationsCreate",
    component: ConsultationsCreate,
  },
  {
    path: "/ConsultationsEdit/:id",
    name: "ConsultationsEdit",
    component: ConsultationsEdit,
  },
  {
    path: "/ConsultationsDetails/:id/:passport?",
    name: "ConsultationsDetails",
    component: ConsultationsDetails,
  },
  { path: "/Exams", name: "Exams", component: Exams },
  { path: "/ExamsCreate", name: "ExamsCreate", component: ExamsCreate },
  { path: "/ExamsEdit/:id", name: "ExamsEdit", component: ExamsEdit },
  {
    path: "/ExamsDetails/:id/:passport?",
    name: "ExamsDetails",
    component: ExamsDetails,
  },
  { path: "/Consult", name: "Consult", component: Consult },
  { path: "/Individual/:id", name: "Individual", component: Individual },
  { path: "/Announcements", name: "Announcements", component: Announcements },
  { path: "/Bank", name: "Bank", component: Bank },
  { path: "/Specialties", name: "Specialties", component: Specialties },
  {
    path: "/SpecialtiesAssign/:id",
    name: "SpecialtiesAssign",
    component: SpecialtiesAssign,
  },
  { path: "/Ranking", name: "Ranking", component: Ranking },
  { path: "/Members", name: "Members", component: Members },
  { path: "/Permissions", name: "Permissions", component: Permissions },
  { path: "/Presets", name: "Presets", component: Presets },
  { path: "/Webhooks", name: "Webhooks", component: Webhooks },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
