import { defineStore } from "pinia";
import { ref, computed } from "vue";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";

/** Aplica um template `{{key}}` sobre um objeto, convertendo número quando pedido. */
const applyTemplate = (template, data, asNumber = false) => {
  const result = template.replace(/{{(.*?)}}/g, (_, key) => {
    const value = data[key.trim()];
    return value != null ? String(value) : "";
  });
  const isNumeric = /^\d+$/.test(result);
  const parsed = isNumeric ? parseInt(result, 10) : result;
  return asNumber && isNumeric ? parsed : result;
};

/** Transforma uma lista (ou item único) em `{ Value, Label }` via templates. */
const formatSelectable = (
  items,
  valueTemplate,
  labelTemplate,
  asList = false,
) => {
  if (asList) {
    const out = [];
    for (const item of items)
      out.push({
        Value: applyTemplate(valueTemplate, item, true),
        Label: applyTemplate(labelTemplate, item),
      });
    return out;
  }
  if (items.length === 0) return { Value: "", Label: "" };
  const first = items[0];
  return first
    ? {
        Value: applyTemplate(valueTemplate, first, true),
        Label: applyTemplate(labelTemplate, first),
      }
    : { Value: "", Label: "" };
};

/**
 * Store da organização médica (EMS): player, grupo, permissões e busca de
 * pacientes/membros usada pelos componentes compartilhados.
 */
export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const group = ref({ Max: 0, Name: "" });
  const player = ref({ Name: "", Level: 0, Avatar: "", Passport: 0 });
  const permissions = ref({
    Consultations: { View: false, Create: false, Edit: false, Delete: false },
    Exams: { View: false, Create: false, Edit: false, Delete: false },
    MedicPlan: false,
    Announcements: { Create: false, Edit: false, Delete: false },
    Specialties: {
      View: false,
      Create: false,
      Assign: false,
      Edit: false,
      Delete: false,
    },
    Bank: { View: false, Deposit: false, Withdraw: false, Transfer: false },
    Management: {
      View: false,
      Create: false,
      Edit: false,
      Dismiss: false,
      RemoveService: false,
    },
    Presets: { View: false, Create: false, Delete: false },
    Webhooks: { View: false, Edit: false },
  });

  const groupData = computed(() => {
    const groups = theme.value.groups;
    return groups?.[group.value.Name];
  });

  const hierarchyOptions = computed(() =>
    groupData.value
      ? groupData.value.Hierarchy.map((label, i) => ({
          Label: label,
          Value: (i + 1).toString(),
        }))
      : [],
  );

  return {
    display,
    group,
    player,
    permissions,
    groupData,
    hierarchyOptions,
    searchUser: async function (search, raw, nameOnly) {
      let value = search;
      if (typeof value === "number");
      else {
        value = value.trim();
        if (value.length === 0) value = "";
        if (value.replace(/\D/g, "").length === value.length) {
          const num = parseFloat(value.trim().replace(/\D/g, ""));
          value = isNaN(num) ? 0 : num;
        }
      }
      return await fetchNui("SearchUser", { Search: value }).then((result) =>
        result
          ? nameOnly
            ? result[0]?.Name || ""
            : raw
              ? result
              : formatSelectable(
                  result,
                  "{{Passport}}",
                  "#{{Passport}} - {{Name}}",
                  true,
                )
          : nameOnly
            ? ""
            : [],
      );
    },
    close: () => {
      fetchNui("Close");
      display.value = false;
    },
  };
});
