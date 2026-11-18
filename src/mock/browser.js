/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://ems/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  const now = () => Math.floor(Date.now() / 1000);

  // 1) Stub do resource name usado por fetchNui e registerTheme.
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "ems";
  }

  // 2) Intercepta chamadas NUI (https://ems/*, https://mugshot/*, https://vrp/*).
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    // Injeta dados do grupo EMS caso o theme.json não os tenha.
    themeCache.groups = themeCache.groups || {};
    themeCache.groups.EMS = themeCache.groups.EMS || {
      Name: "EMS",
      Hierarchy: ["Trainee", "Médico", "Médico Sênior", "Residente", "Diretor"],
    };
    return themeCache;
  };

  const NOW = Math.floor(Date.now() / 1000);
  const DAY = 86400;

  const OPEN_PAYLOAD = {
    Group: "Hospital",
    Player: { Name: "Dr. Medeiros", Level: 1, Passport: 10001 },
    Permissions: {
      Consultations: { View: true, Create: true, Edit: true, Delete: true },
      Exams: { View: true, Create: true, Edit: true, Delete: true },
      MedicPlan: true,
      Announcements: { Create: true, Edit: true, Delete: true },
      Specialties: {
        View: true,
        Create: true,
        Assign: true,
        Edit: true,
        Delete: true,
      },
      Bank: { View: true, Deposit: true, Withdraw: true, Transfer: true },
      Management: {
        View: true,
        Create: true,
        Edit: true,
        Dismiss: true,
        RemoveService: true,
      },
      Presets: { View: true, Create: true, Delete: true },
      Webhooks: { View: true, Edit: true },
    },
  };

  const MOCK_MEMBERS = [
    {
      Passport: 10001,
      Name: "Dr. Dev Player",
      Hierarchy: 1,
      Status: "Ativo",
      Service: true,
      Specialties: ["Cardiologia", "Neurologia"],
    },
    {
      Passport: 10002,
      Name: "Dra. Ana Costa",
      Hierarchy: 2,
      Status: "Ativo",
      Service: false,
      Specialties: ["Pediatria"],
    },
    {
      Passport: 10003,
      Name: "Dr. Bruno Lima",
      Hierarchy: 3,
      Status: "Inativo",
      Service: false,
      Specialties: [],
    },
    {
      Passport: 10004,
      Name: "Dra. Clara Souza",
      Hierarchy: 2,
      Status: "Ativo",
      Service: true,
      Specialties: ["Cardiologia"],
    },
    {
      Passport: 10005,
      Name: "Dr. Eduardo Reis",
      Hierarchy: 4,
      Status: "Ativo",
      Service: false,
      Specialties: ["Neurologia", "Pediatria"],
    },
  ];

  const MOCK_SPECIALTIES = [
    { Id: 1, Name: "Cardiologia", Color: "#ef4444", Abbreviation: "CARD" },
    { Id: 2, Name: "Neurologia", Color: "#3b82f6", Abbreviation: "NEUR" },
    { Id: 3, Name: "Pediatria", Color: "#22c55e", Abbreviation: "PED" },
  ];

  const MOCK_CONSULTATIONS = [
    {
      Id: 1,
      Status: "appointment",
      Date: NOW + DAY,
      Reason: "Dor no peito e falta de ar",
      Patient: { Passport: 20001, Name: "João Silva" },
      Doctor: { Passport: 10001, Name: "Dr. Dev Player" },
    },
    {
      Id: 2,
      Status: "realized",
      Date: NOW - DAY,
      Reason: "Check-up anual",
      Patient: { Passport: 20002, Name: "Maria Oliveira" },
      Doctor: { Passport: 10002, Name: "Dra. Ana Costa" },
    },
    {
      Id: 3,
      Status: "canceled",
      Date: NOW - 2 * DAY,
      Reason: "Consulta de rotina",
      Patient: { Passport: 20003, Name: "Carlos Pereira" },
      Doctor: { Passport: 10001, Name: "Dr. Dev Player" },
    },
    {
      Id: 4,
      Status: "appointment",
      Date: NOW - DAY,
      Reason: "Cefaleia crônica",
      Patient: { Passport: 20004, Name: "Fernanda Lima" },
      Doctor: { Passport: 10004, Name: "Dra. Clara Souza" },
    },
  ];

  const MOCK_EXAMS = [
    {
      Id: 1,
      Status: "appointment",
      Date: NOW + 2 * DAY,
      Name: "Eletrocardiograma",
      Patient: { Passport: 20001, Name: "João Silva" },
      Doctor: { Passport: 10001, Name: "Dr. Dev Player" },
    },
    {
      Id: 2,
      Status: "realized",
      Date: NOW - DAY,
      Name: "Hemograma Completo",
      Patient: { Passport: 20002, Name: "Maria Oliveira" },
      Doctor: { Passport: 10002, Name: "Dra. Ana Costa" },
    },
    {
      Id: 3,
      Status: "appointment",
      Date: NOW,
      Name: "Ressonância Magnética",
      Patient: { Passport: 20005, Name: "Roberto Alves" },
      Doctor: { Passport: 10005, Name: "Dr. Eduardo Reis" },
    },
  ];

  const MOCK_ANNOUNCEMENTS = [
    {
      Id: 1,
      Date: NOW - DAY,
      Title: "Reunião semanal da equipe",
      Description:
        "<p>Lembrando que a reunião semanal acontece toda sexta às 18h no servidor de voz. Presença obrigatória para todos os médicos ativos.</p>",
    },
    {
      Id: 2,
      Date: NOW - 3 * DAY,
      Updated: NOW - 2 * DAY,
      Title: "Atualização do protocolo de atendimento",
      Description:
        "<p>O protocolo de atendimento foi atualizado. Por favor, leiam o documento fixado no canal de avisos antes de realizar novos atendimentos.</p>",
    },
  ];

  let presetId = 100;

  const callbacks = {
    vrp: {
      Theme: () => getTheme(),
    },
    mugshot: {
      Avatar: () => null,
    },
    ems: {
      Close: (body) => {
        console.log("[mock] Close", body);
        return {};
      },

      Home: () => ({
        Users: MOCK_MEMBERS.filter((m) => m.Service).map((m) => ({
          Passport: m.Passport,
          Name: m.Name,
        })),
        Consultations: MOCK_CONSULTATIONS,
        Exams: MOCK_EXAMS,
      }),

      Bank: () => ({
        Balance: 12500,
        Historical: [
          {
            Type: "Deposit",
            Player: { Passport: 10001, Name: "Dr. Dev Player" },
            Value: 5000,
            Date: NOW - DAY,
          },
          {
            Type: "Withdraw",
            Player: { Passport: 10002, Name: "Dra. Ana Costa" },
            Value: 1500,
            Date: NOW - 2 * DAY,
          },
          {
            Type: "Transfer",
            Player: { Passport: 10001, Name: "Dr. Dev Player" },
            To: { Passport: 10003, Name: "Dr. Bruno Lima" },
            Value: 2000,
            Date: NOW - 3 * DAY,
          },
          {
            Type: "Deposit",
            Player: { Passport: 10004, Name: "Dra. Clara Souza" },
            Value: 11000,
            Date: NOW - 4 * DAY,
          },
        ],
      }),

      Consultations: () => MOCK_CONSULTATIONS,
      Exams: () => MOCK_EXAMS,
      Announcements: () => MOCK_ANNOUNCEMENTS,

      Members: () => ({ Members: MOCK_MEMBERS, Max: 20 }),
      Specialties: () => MOCK_SPECIALTIES,

      Ranking: () => ({
        Members: MOCK_MEMBERS.map((m, i) => ({
          ...m,
          Hours: (5 - i) * 3600 + Math.floor(Math.random() * 3600),
        })),
      }),

      Permissions: () => ({
        Consultations: { View: true, Create: true, Edit: true, Delete: true },
        Exams: { View: true, Create: true, Edit: true, Delete: true },
        MedicPlan: true,
        Announcements: { Create: true, Edit: true, Delete: true },
        Specialties: {
          View: true,
          Create: true,
          Assign: true,
          Edit: true,
          Delete: true,
        },
        Bank: { View: true, Deposit: true, Withdraw: true, Transfer: true },
        Management: {
          View: true,
          Create: true,
          Edit: true,
          Dismiss: true,
          RemoveService: true,
        },
      }),

      SearchUser: (body) => {
        const q = String(body?.Search || "").toLowerCase();
        if (!q) return [];
        return MOCK_MEMBERS.filter(
          (m) =>
            m.Name.toLowerCase().includes(q) || String(m.Passport).includes(q),
        ).map((m) => ({ Passport: m.Passport, Name: m.Name }));
      },

      MedicPlan: () => NOW + 30 * DAY,
      UserConsultations: () => MOCK_CONSULTATIONS.slice(0, 2),
      UserExams: () => MOCK_EXAMS.slice(0, 2),
      User: (body) => {
        const member =
          MOCK_MEMBERS.find((m) => m.Passport === body?.Passport) ||
          MOCK_MEMBERS[0];
        return {
          Passport: member.Passport,
          Name: member.Name,
          Phone: "21999999999",
          Blood: "O+",
          Avatar: "",
          MedicPlan: NOW + 30 * DAY,
        };
      },

      GetConsultation: (body) =>
        MOCK_CONSULTATIONS.find((c) => c.Id === body?.Id) || null,
      GetExam: (body) => MOCK_EXAMS.find((e) => e.Id === body?.Id) || null,
      GetSpecialty: (body) =>
        MOCK_SPECIALTIES.find((s) => s.Id === body?.Id) || null,

      DepositBank: () => true,
      WithdrawBank: () => true,
      TransferBank: (body) => {
        const m = MOCK_MEMBERS.find((m) => m.Passport === body?.Passport);
        return m ? { Passport: m.Passport, Name: m.Name } : null;
      },

      Invite: () => true,
      Dismiss: () => true,
      RemoveService: () => true,
      Hierarchy: () => true,

      CreateConsultation: () => MOCK_CONSULTATIONS.length + 1,
      UpdateConsultation: () => true,
      DestroyConsultation: () => true,

      CreateExam: () => MOCK_EXAMS.length + 1,
      UpdateExam: () => true,
      DestroyExam: () => true,

      CreateAnnouncement: () => MOCK_ANNOUNCEMENTS.length + 1,
      UpdateAnnouncement: () => true,
      DestroyAnnouncement: () => true,

      SavePermissions: () => true,

      CreateSpecialty: () => MOCK_SPECIALTIES.length + 1,
      AssignSpecialty: () => true,
      RemoveSpecialty: () => true,
      DestroySpecialty: () => true,

      Presets: () => ({
        Clothing: {
          tshirt: { item: 12, texture: 0 },
          torso: { item: 34, texture: 2 },
          pants: { item: 24, texture: 1 },
          shoes: { item: 10, texture: 0 },
          vest: { item: 8, texture: 0 },
        },
        List: [
          {
            Id: 1,
            Name: "Patrulha Padrão",
            Data: {
              tshirt: { item: 12, texture: 0 },
              pants: { item: 24, texture: 1 },
              shoes: { item: 10, texture: 0 },
            },
          },
          {
            Id: 2,
            Name: "Operações Táticas",
            Data: {
              torso: { item: 34, texture: 2 },
              vest: { item: 8, texture: 0 },
              pants: { item: 24, texture: 3 },
            },
          },
        ],
      }),
      CreatePreset: (b) => (console.log("[mock] CreatePreset", b), ++presetId),
      DestroyPreset: (b) => (console.log("[mock] DestroyPreset", b), true),
      ApplyPreset: (b) => (console.log("[mock] ApplyPreset", b), true),

      Webhooks: () => ({
        Chests: [
          { Id: 1, Label: "Baú Principal", Value: "" },
          { Id: 2, Label: "Baú de Armas", Value: "" },
        ],
        Logs: [
          {
            Id: 1,
            Type: "Store",
            Player: { Passport: 1042, Name: "Ana Souza" },
            Amount: 10,
            Item: "Bandagem",
            Date: now() - 1800,
          },
          {
            Id: 2,
            Type: "Take",
            Player: { Passport: 1077, Name: "Carlos Lima" },
            Amount: 3,
            Item: "Rádio",
            Date: now() - 5400,
          },
          {
            Id: 3,
            Type: "Store",
            Player: { Passport: 1103, Name: "Bruna Castro" },
            Amount: 25,
            Item: "Água",
            Date: now() - 9000,
          },
        ],
      }),
      LoadWebhooks: (b) => (console.log("[mock] LoadWebhooks", b), []),
      UpdateWebhooks: (b) => (console.log("[mock] UpdateWebhooks", b), true),
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(ems|mugshot|vrp)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const [, resource, method] = match;
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }

    const handler = callbacks[resource]?.[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? null), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar eventos pelo console do navegador (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: () => send("Open", OPEN_PAYLOAD),
    close: () => send("Close"),
    notify: (type, title, text) =>
      send("Notify", { Type: type, Title: title, Message: text }),
  };

  const seed = () => {
    send("Open", OPEN_PAYLOAD);

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                                            // reabre a NUI com payload completo",
        "  nui.close()                                           // fecha",
        "  nui.notify('verde', 'Título', 'Mensagem')             // toast verde",
        "  nui.notify('vermelho', 'Erro', 'Algo deu errado')     // toast vermelho",
        "  nui.notify('amarelo', 'Aviso', 'Atenção')             // toast amarelo",
        "  nui.send('MeuEvento', { chave: 'valor' })             // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/onMounted (useNuiEvent registra handlers no onMounted).
  setTimeout(seed, 50);
}
