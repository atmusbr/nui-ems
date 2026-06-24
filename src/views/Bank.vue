<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import fetchNui from "@utils/fetchNui";
import formatDate from "@utils/formatDate";
import { formatNumber as format } from "@utils/formatNumber";
import { maska as vMaska } from "@directives/maska";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Input from "@components/Input.vue";
import ButtonNew from "@components/ButtonNew.vue";
import Cash from "@icons/Cash.vue";
import Deposit from "@icons/Deposit.vue";
import Withdraw from "@icons/Withdraw.vue";
import Transfer from "@icons/Transfer.vue";

const router = useRouter();
const settings = useSettingsStore();
const loading = ref(true);
const balance = ref(0);
const historical = ref([]);

const meta = (type, key) => {
  switch (type) {
    case "Deposit":
      if ("icon" == key) return Deposit;
      if ("classBg" == key) return "bg-green-500/20";
      if ("classText" == key) return "text-green-500";
      if ("text" == key) return "depositou";
      break;
    case "Withdraw":
      if ("icon" == key) return Withdraw;
      if ("classBg" == key) return "bg-red-500/20";
      if ("classText" == key) return "text-red-500";
      if ("text" == key) return "sacou";
      break;
    case "Transfer":
      if ("icon" == key) return Transfer;
      if ("classBg" == key) return "bg-amber-500/20";
      if ("classText" == key) return "text-amber-500";
      if ("text" == key) return "transferiu para";
  }
};

const depositValue = ref("");
const depositShow = ref(false);
const depositLoading = ref(false);
const depositInputRef = ref(null);
const openDeposit = (show) => {
  if (show) {
    depositValue.value = "";
    depositLoading.value = false;
    setTimeout(() => depositInputRef.value?.focus(), 100);
  }
  depositShow.value = show;
};
const deposit = () => {
  if (
    !depositValue.value ||
    parseInt(depositValue.value) <= 0 ||
    isNaN(parseInt(depositValue.value))
  )
    return;
  depositLoading.value = true;
  fetchNui("DepositBank", { Value: parseInt(depositValue.value) })
    .then((res) => {
      if (res) {
        historical.value.push({
          Type: "Deposit",
          Player: {
            Passport: settings.player.Passport,
            Name: settings.player.Name,
          },
          Value: parseInt(depositValue.value),
          Date: Math.floor(Date.now() / 1000),
        });
        balance.value += parseInt(depositValue.value);
      }
    })
    .finally(() => openDeposit(false));
};

const withdrawValue = ref("");
const withdrawShow = ref(false);
const withdrawLoading = ref(false);
const withdrawInputRef = ref(null);
const openWithdraw = (show) => {
  if (show) {
    withdrawValue.value = "";
    withdrawLoading.value = false;
    setTimeout(() => withdrawInputRef.value?.focus(), 100);
  }
  withdrawShow.value = show;
};
const withdraw = () => {
  if (
    !withdrawValue.value ||
    parseInt(withdrawValue.value) <= 0 ||
    isNaN(parseInt(withdrawValue.value))
  )
    return;
  if (parseInt(withdrawValue.value) > balance.value)
    return notify({
      type: "vermelho",
      title: "Erro",
      text: "Saldo insuficiente.",
    });
  withdrawLoading.value = true;
  fetchNui("WithdrawBank", { Value: parseInt(withdrawValue.value) })
    .then((res) => {
      if (res) {
        historical.value.push({
          Type: "Withdraw",
          Player: {
            Passport: settings.player.Passport,
            Name: settings.player.Name,
          },
          Value: parseInt(withdrawValue.value),
          Date: Math.floor(Date.now() / 1000),
        });
        balance.value -= parseInt(withdrawValue.value);
      }
    })
    .finally(() => openWithdraw(false));
};

const transferPassport = ref("");
const transferValue = ref("");
const transferShow = ref(false);
const transferLoading = ref(false);
const transferInputRef = ref(null);
const openTransfer = (show) => {
  if (show) {
    transferPassport.value = "";
    transferValue.value = "";
    transferLoading.value = false;
    setTimeout(() => transferInputRef.value?.focus(), 100);
  }
  transferShow.value = show;
};
const transfer = () => {
  if (
    !transferPassport.value ||
    parseInt(transferPassport.value) <= 0 ||
    isNaN(parseInt(transferPassport.value)) ||
    !transferValue.value ||
    parseInt(transferValue.value) <= 0 ||
    isNaN(parseInt(transferValue.value))
  )
    return;
  if (parseInt(transferValue.value) > balance.value)
    return notify({
      type: "vermelho",
      title: "Erro",
      text: "Saldo insuficiente.",
    });
  transferLoading.value = true;
  fetchNui("TransferBank", {
    Passport: parseInt(transferPassport.value),
    Value: parseInt(transferValue.value),
  })
    .then((res) => {
      if (res) {
        historical.value.push({
          Type: "Transfer",
          Player: {
            Passport: settings.player.Passport,
            Name: settings.player.Name,
          },
          To: res,
          Value: parseInt(transferValue.value),
          Date: Math.floor(Date.now() / 1000),
        });
        balance.value -= parseInt(transferValue.value);
      }
    })
    .finally(() => openTransfer(false));
};

const sortedHistorical = computed(() =>
  [...historical.value].sort((a, b) => b.Date - a.Date),
);

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Bank.View) return router.push({ name: "Home" });
  fetchNui("Bank")
    .then((res) => {
      if (!res) return;
      const { Balance, Historical } = res;
      balance.value = Balance;
      historical.value = Historical;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Cash"
      title="Banco"
      description="Acompanhe o saldo da organização e registre todas as transações financeiras em um só lugar."
    />
    <div class="flex-1 flex flex-col overflow-hidden gap-6">
      <Container class="py-4 px-6 flex items-center justify-between">
        <div class="space-y-1">
          <p class="text-white/50">Saldo disponível</p>
          <h2 class="text-4xl font-semibold">
            {{ theme.currency }}{{ format(balance) }}
          </h2>
        </div>
        <div class="flex items-center gap-2">
          <ButtonNew
            text="Depósito"
            :icon="Deposit"
            @click="openDeposit(true)"
          />
          <ButtonNew
            text="Saque"
            :icon="Withdraw"
            @click="openWithdraw(true)"
          />
          <ButtonNew
            text="Transferência"
            :icon="Transfer"
            @click="openTransfer(true)"
          />
        </div>
      </Container>
      <Container class="flex-1 py-4 px-6 flex flex-col gap-2 overflow-hidden">
        <h2 class="text-xl font-semibold">Histórico</h2>
        <Loading v-if="loading" text="Buscando histórico no sistema." />
        <Empty
          v-else-if="historical.length <= 0"
          text="Não há nenhum histórico de transação."
        />
        <div v-else class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
          <div
            v-for="(item, index) in sortedHistorical"
            :key="index"
            class="flex items-center justify-between gap-2 border-b border-b-white/15 border-dashed pb-2 last:pb-0 last:border-b-0"
          >
            <div class="flex items-center gap-2">
              <div
                :class="[
                  'rounded w-8 h-8 min-w-8 flex items-center justify-center',
                  meta(item.Type, 'classBg'),
                ]"
              >
                <component
                  :is="meta(item.Type, 'icon')"
                  :class="['w-5 h-5', meta(item.Type, 'classText')]"
                />
              </div>
              <div>
                <p class="text-white/80 text-sm">
                  <span
                    class="bg-white/[0.025] ring-1 ring-white/5 rounded px-1 text-white/50 text-xs mr-1"
                    >#{{ item.Player.Passport }}</span
                  >{{ item.Player.Name }}
                  <span class="text-white/50">{{
                    meta(item.Type, "text")
                  }}</span>
                  <span v-if="'Transfer' == item.Type">
                    <span
                      class="bg-white/[0.025] ring-1 ring-white/5 rounded px-1 text-white/50 text-xs mx-1"
                      >#{{ item.To.Passport }}</span
                    >{{ item.To.Name }}
                  </span>
                </p>
                <p class="text-white/50 text-xs">{{ formatDate(item.Date) }}</p>
              </div>
            </div>
            <p class="whitespace-nowrap">
              {{
                ["Deposit", "Fuel", "Export"].includes(item.Type) ? "+" : "-"
              }}
              {{ theme.currency }}{{ format(item.Value) }}
            </p>
          </div>
        </div>
      </Container>
    </div>
    <Dialog
      :show="depositShow && settings.permissions.Bank.Deposit"
      title="Depósito"
      :icon="Deposit"
      @close="openDeposit(false)"
      confirmText="Depositar"
      @confirm="deposit"
      :loading="depositLoading"
    >
      <Input
        ref="depositInputRef"
        label="Valor"
        placeholder="Digite o valor desejado"
        v-model="depositValue"
        v-maska="'###################'"
        :disabled="depositLoading"
      />
    </Dialog>
    <Dialog
      :show="withdrawShow && settings.permissions.Bank.Withdraw"
      title="Saque"
      :icon="Withdraw"
      @close="openWithdraw(false)"
      confirmText="Sacar"
      @confirm="withdraw"
      :loading="withdrawLoading"
    >
      <Input
        ref="withdrawInputRef"
        label="Valor"
        placeholder="Digite o valor desejado"
        v-model="withdrawValue"
        v-maska="'###################'"
        :disabled="withdrawLoading"
      />
    </Dialog>
    <Dialog
      :show="transferShow && settings.permissions.Bank.Transfer"
      title="Transferência"
      :icon="Transfer"
      @close="openTransfer(false)"
      confirmText="Transferir"
      @confirm="transfer"
      :loading="transferLoading"
    >
      <Input
        ref="transferInputRef"
        label="Passaporte"
        placeholder="Digite o passaporte para quem deseja transferir"
        v-model="transferPassport"
        v-maska="'###################'"
        :disabled="transferLoading"
      />
      <Input
        class="mt-4"
        label="Valor"
        placeholder="Digite o valor desejado"
        v-model="transferValue"
        v-maska="'###################'"
        :disabled="transferLoading"
      />
    </Dialog>
  </div>
</template>
