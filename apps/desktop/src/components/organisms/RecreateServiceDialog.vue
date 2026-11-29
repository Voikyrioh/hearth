<script setup lang="ts">
import { computed } from "vue";
import { safeText } from "@/audit/text";
import HButton from "@/components/atoms/HButton.vue";
import Callout from "@/components/molecules/Callout.vue";
import AdminActDialog from "@/components/organisms/AdminActDialog.vue";
import type { ActReport } from "@/composables/useReauth";
import type { DriftState } from "@/composables/useServiceRecreate";
import { t } from "@/i18n";
import { type GameView, type PlayersView, RECREATE_ACT_KIND, type ServiceInfo } from "@/link";
import { changeRows, hasField, playerNames, refusalText } from "@/services/drift";
import { consoleSaveOf } from "@/services/game";
import { graceSeconds } from "@/services/lifecycle";

// « Recréer {nom} ? » (HRT-308, BR-EDIT-040, BR-EDIT-041, BR-EDIT-045) : UNE fenêtre pour ce que la recréation change,
// garde et perd ET pour la confirmation du socle (`AdminActDialog`, « Mot de passe Hearth » selon ce que l'agent annonce).
// Elle LIT d'abord l'écart frais : c'est ce qu'elle montre, et ce que la confirmation envoie (jamais relu). Un service
// qui tourne est arrêté puis relancé : les joueurs sont déconnectés, et le monde est enregistré avant l'arrêt SEULEMENT
// quand la fiche du jeu sait le faire (sinon la fenêtre le dit). Un service arrêté ou sans conteneur reste arrêté.
// États : lecture, prête, « rien à recréer » (un autre compte l'a recréé), lecture impossible. Fermer ne change rien.
const props = defineProps<{
  open: boolean;
  serverId: string;
  /** Le service tel qu'il était à l'ouverture (nom). */
  service: ServiceInfo;
  /** Le service tel qu'il est maintenant ; `null` : il a disparu. */
  current: ServiceInfo | null;
  read: DriftState;
  /** Ce que l'agent dit du jeu ; `null` : pas un serveur de jeu, ou pas lu. */
  game: GameView | null;
  /** Les joueurs connectés lus à l'ouverture ; `null` : pas lus, la phrase se dit sans noms. */
  players?: PlayersView | null;
  /** Une sauvegarde peut être faite d'ici (l'onglet « Sauvegardes » existe pour ce service). */
  backupAvailable?: boolean;
  self: string | null;
  perform: (adminPassword: string | null) => Promise<ActReport>;
}>();
const emit = defineEmits<{ close: []; retry: []; backup: [] }>();

const shown = computed(() => props.current ?? props.service);
const name = computed(() => safeText(props.service.name));
const running = computed(
  () => shown.value.state === "running" || shown.value.state === "restart_loop",
);
const ready = computed(() => (props.read.kind === "ready" ? props.read : null));
const rows = computed(() => changeRows(ready.value?.detail ?? null));
/** Le champ image diffère : recréer ramène à l'image décrite par Hearth (avertissement et proposition de sauvegarde). */
const imageDiffers = computed(() => hasField(ready.value?.detail ?? null, "image"));
/** Les dossiers de données diffèrent : la promesse « dossiers gardés » est remplacée par sa ligne propre. */
const mountsDiffer = computed(() => hasField(ready.value?.detail ?? null, "mounts"));
/** Conteneur absent : il n'y a rien d'exécution à perdre (les journaux et le contenu du conteneur n'existent plus). */
const absent = computed(() => ready.value?.drift === "container_missing");

/** Le délai d'arrêt écrit en nombre de secondes (celui de la fiche, sinon celui du service), `null` : pas dit. */
const delay = computed(() => {
  const fiche = props.game?.stop.graceSeconds;
  if (typeof fiche === "number" && fiche >= 0) return String(fiche);
  const text = graceSeconds(shown.value);
  const seconds = shown.value.graceS;
  return text === null || seconds === null ? null : String(seconds);
});

/** La phrase des joueurs et du monde (service en marche) : jamais une promesse que la fiche ne tient pas. */
const names = computed(() => playerNames(props.players ?? null));
const playersLine = computed(() => {
  if (!running.value) return null;
  if (props.game) {
    if (consoleSaveOf(props.game) === true) {
      return names.value === null
        ? t("drift.dialog.playersSaved")
        : t("drift.dialog.playersSavedNamed", { names: names.value });
    }
    if (delay.value === null) return null;
    return names.value === null
      ? t("drift.dialog.playersNoSave", { delay: delay.value })
      : t("drift.dialog.playersNoSaveNamed", { names: names.value, delay: delay.value });
  }
  return delay.value === null ? null : t("drift.dialog.noPlayers", { delay: delay.value });
});

function refusal(refused: { kind: string; by?: string | null }): string | undefined {
  return refusalText(refused, props.self);
}
</script>

<template>
  <AdminActDialog
    :open="open"
    :server-id="serverId"
    :kind="RECREATE_ACT_KIND"
    :title="t('drift.dialog.title', { name })"
    :submit-label="t('drift.recreate')"
    :password-label="t('drift.dialog.password')"
    :can-submit="ready !== null"
    :perform="perform"
    :refusal-text="refusal"
    wide
    @close="emit('close')"
  >
    <p v-if="read.kind === 'loading'" role="status" data-recreate-loading>
      {{ t("drift.dialog.loading") }}
    </p>

    <Callout v-else-if="read.kind === 'nothing'" tone="info" data-recreate-nothing>
      {{ t("drift.dialog.nothing") }}
    </Callout>

    <Callout v-else-if="read.kind === 'gone'" tone="error" role="alert" data-recreate-gone>
      {{ t("drift.refusedGone") }}
    </Callout>

    <Callout v-else-if="read.kind === 'failed'" tone="error" role="alert" data-recreate-failed>
      {{ t("drift.dialog.readFailed") }}
      <template #actions>
        <HButton variant="secondary" data-recreate-retry @click="emit('retry')">
          {{ t("drift.dialog.retry") }}
        </HButton>
      </template>
    </Callout>

    <template v-else-if="ready">
      <p data-recreate-intro>
        {{ running ? t("drift.dialog.introRunning") : t("drift.dialog.introStopped") }}
      </p>
      <section v-if="rows.length > 0" class="rc__block" data-recreate-changes>
        <h3 class="rc__title">{{ t("drift.dialog.changes") }}</h3>
        <ul class="rc__list">
          <li v-for="row in rows" :key="row">{{ row }}</li>
        </ul>
      </section>
      <p class="rc__kept" data-recreate-kept>
        {{ mountsDiffer ? t("drift.dialog.keptNoFolders") : t("drift.dialog.kept") }}
      </p>
      <Callout v-if="mountsDiffer" tone="warn" data-recreate-mounts>
        {{ t("drift.dialog.mountsWarning") }}
      </Callout>
      <Callout v-if="!absent" tone="warn" data-recreate-lost>{{ t("drift.dialog.lost") }}</Callout>
      <Callout v-if="imageDiffers" tone="warn" data-recreate-image>
        {{ t("drift.dialog.imageWarning") }}
        {{ backupAvailable ? t("drift.dialog.imageBackup") : "" }}
        <template v-if="backupAvailable" #actions>
          <HButton variant="secondary" data-recreate-backup @click="emit('backup')">
            {{ t("drift.dialog.imageBackupAction") }}
          </HButton>
        </template>
      </Callout>
      <Callout v-if="playersLine" tone="warn" data-recreate-players>{{ playersLine }}</Callout>
    </template>
  </AdminActDialog>
</template>

<style scoped>
.rc__block {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.rc__title {
  margin: 0;
  font-size: var(--fs-body);
  font-weight: var(--fw-semibold);
}

.rc__list {
  margin: 0;
  padding-left: var(--space-5);
}

.rc__kept {
  margin: 0;
}
</style>
