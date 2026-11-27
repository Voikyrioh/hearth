<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { type RouteLocationNormalized, useRouter } from "vue-router";
import { clip, safeText } from "@/audit/text";
import BoundedText from "@/components/atoms/BoundedText.vue";
import HButton from "@/components/atoms/HButton.vue";
import HIcon from "@/components/atoms/HIcon.vue";
import HSkeleton from "@/components/atoms/HSkeleton.vue";
import HSpinner from "@/components/atoms/HSpinner.vue";
import HTabs from "@/components/atoms/HTabs.vue";
import { formatDateTime } from "@/composables/format";
import { useNow } from "@/composables/useNow";
import { useServiceDoors } from "@/composables/useServiceDoors";
import { dropKeptBatch, hasKeptBatch } from "@/composables/useServiceMods";
import { t } from "@/i18n";
import type { ServiceInfo } from "@/link";
import { backupsDoor } from "@/services/backups";
import { deleteDoor } from "@/services/delete";
import {
  adoptedLine,
  commandText,
  detailsView,
  exitCodeText,
  graceText,
  logsAccess,
  mountView,
  type OpenedService,
  reachText,
  restartText,
} from "@/services/detail";
import { recreateOf } from "@/services/drift";
import { imageLabel, loopBand, portLabel, stateLine } from "@/services/format";
import { mayBeGame } from "@/services/game";
import { holdsNavigation } from "@/services/leaveGuard";
import { type Controls, controlsOf, type Gesture } from "@/services/lifecycle";
import { engineLine } from "@/services/mods";
import { busyText, pilotLock } from "@/services/pilot";
import { canAct, type RightsGate } from "@/services/rights";
import type { ServiceTab } from "@/services/tabs";
import { useModsReviewReturnStore } from "@/stores/modsReviewReturn";
import { useServersStore } from "@/stores/servers";
import { type TrackedOperation, useServiceOpsStore } from "@/stores/serviceOps";
import Callout from "../molecules/Callout.vue";
import ConfirmDialog from "../molecules/ConfirmDialog.vue";
import DashCard from "../molecules/DashCard.vue";
import DeleteServiceCard from "../molecules/DeleteServiceCard.vue";
import LifecycleButtons from "../molecules/LifecycleButtons.vue";
import OperationCard from "../molecules/OperationCard.vue";
import OriginTags from "../molecules/OriginTags.vue";
import ServiceStateBadge from "../molecules/ServiceStateBadge.vue";
import BackupsTab from "./BackupsTab.vue";
import ConsoleTab from "./ConsoleTab.vue";
import EnvVarsSection from "./EnvVarsSection.vue";
import GameCards from "./GameCards.vue";
import GameSettingsTab from "./GameSettingsTab.vue";
import LogViewer from "./LogViewer.vue";
import ModsTab from "./ModsTab.vue";
import ServiceDriftBanner from "./ServiceDriftBanner.vue";

// Le détail d'un service (HRT-63, BR-SVC-007, 016, 023, 027, 028), à droite de la liste. Les données viennent de la
// liste déjà chargée (aucune lecture à l'ouverture) ; seules les valeurs des variables se demandent, à part
// (`EnvVarsSection`). Le détail suit la CLÉ STABLE du service ouvert, jamais son nom : si le service disparaît il
// reste lisible, grisé, avec « Ce service n'existe plus. », et un homonyme créé ensuite est PROPOSÉ, jamais ouvert
// d'office. Tout texte vient de l'agent et est interpolé (jamais du HTML) ; une valeur que ce client ne connaît pas
// s'affiche de façon neutre. Démarrer, arrêter, redémarrer sont les boutons de `LifecycleButtons` (HRT-65) : la page
// tient la fenêtre de confirmation. L'onglet Journaux (HRT-67) lit les journaux du service ouvert.
const props = defineProps<{
  serverId: string;
  opened: OpenedService;
  gate: RightsGate;
  reasonId: string;
  connected: boolean;
  engineReady: boolean;
  /** Mettre le focus sur le titre à l'ouverture (ouvert par un geste, jamais par l'adresse). */
  focusTitle: boolean;
  /** L'onglet affiché (dans l'adresse : `&onglet=journaux`, `&onglet=reglages` ou `&onglet=sauvegardes`). */
  tab: ServiceTab;
  /** L'agent annonce `game-settings` (`ServiceRights.gameSettings`) : l'onglet « Réglages » peut exister. */
  gameSettings: boolean;
  /** L'agent annonce `service-delete` (`ServiceRights.serviceDelete`) : la carte « Suppression » peut exister (HRT-86). */
  serviceDelete: boolean;
  /** L'agent annonce `service-backups` (`ServiceRights.serviceBackups`) : l'onglet « Sauvegardes » peut exister (HRT-98). */
  serviceBackups: boolean;
  /** L'agent annonce `game-console` (`ServiceRights.gameConsole`) : la carte des joueurs et l'onglet « Console » peuvent exister (HRT-291, HRT-269). */
  gameConsole: boolean;
  /** Dernier contact avec le serveur (pour « Vu il y a… » dans les journaux). */
  lastContactAt: number | null;
}>();
const emit = defineEmits<{
  back: [];
  openOther: [key: string];
  retryRights: [];
  "update:tab": [tab: ServiceTab];
  decide: [operation: TrackedOperation];
  gesture: [service: ServiceInfo, gesture: Gesture];
  delete: [service: ServiceInfo];
  /** « Recréer le service » (HRT-308) : depuis le bandeau d'écart ou le message de refus des réglages. */
  recreate: [service: ServiceInfo];
  addServer: [];
}>();

const now = useNow();
const idBase = useId();
const titleId = `${idBase}-title`;
const title = ref<HTMLElement | null>(null);

/** Le service montré : l'actuel, ou sa dernière version quand il a disparu (lisible, grisé). */
const service = computed<ServiceInfo | null>(() => {
  const opened = props.opened;
  if (opened.kind === "found") return opened.service;
  if (opened.kind === "gone") return opened.last;
  return null;
});
const gone = computed(() => props.opened.kind === "gone");
/** « Minecraft Java, Fabric, version 1.20.1 » : lu avec les mods, montré à côté du nom quel que soit l'onglet. */
const engineFromTab = ref<string | null>(null);
watch(
  () => service.value?.key,
  () => {
    engineFromTab.value = null;
  },
);

// L'opération qui tient ce service (HRT-84) : sa carte, et le verrou des boutons de pilotage (BR-SVC-031).
const operations = useServiceOpsStore();
const ongoing = computed(() =>
  service.value ? operations.forService(props.serverId, service.value.key) : undefined,
);
const servers = useServersStore();
const lock = computed(() =>
  service.value
    ? pilotLock(service.value, ongoing.value !== undefined, servers.byId(props.serverId)?.username)
    : { locked: false, by: null, own: false },
);
const allowed = computed(() => canAct(props.gate));
/** Le suivi d'un changement de mods est dit UNE fois, dans l'onglet Mods : ni carte ni bandeau d'opération au-dessus. */
const followedInTab = computed(
  () =>
    props.tab === "mods" &&
    ongoing.value?.operation.kind === "mods" &&
    ongoing.value.operation.decision === null,
);
/** Ce que le pilotage montre : les gestes de l'état, bloqués ou non (HRT-65, BR-LIFE-003, 013). */
const controls = computed<Controls | null>(() =>
  service.value
    ? controlsOf({
        service: service.value,
        gate: props.gate,
        lock: lock.value,
        engineReady: props.engineReady,
      })
    : null,
);
/** « Recréer le service » (HRT-308, BR-EDIT-040, BR-EDIT-045) : le bandeau d'écart, au-dessus des onglets. */
const recreate = computed(() =>
  service.value && !gone.value
    ? recreateOf({
        service: service.value,
        gate: props.gate,
        lock: lock.value,
        engineReady: props.engineReady,
      })
    : null,
);
/** La carte « Suppression » du bas du détail (HRT-86, BR-DEL-002, 003, 026) : jamais dans le menu de la ligne. */
const door = computed(() =>
  service.value
    ? deleteDoor({
        service: service.value,
        gone: gone.value,
        supported: props.serviceDelete,
        gate: props.gate,
        lock: lock.value,
        engineReady: props.engineReady,
      })
    : ({ kind: "hidden" } as const),
);
const sameName = computed(() => (props.opened.kind === "gone" ? props.opened.sameName : null));

// L'onglet « Réglages » (HRT-109, BR-FICHE-041, 054) : l'agent annonce la capacité `game-settings` (lue avec le droit) et le
// service est un service créé par Hearth, ni adopté ni en cours de déploiement. La liste des services ne dit pas qu'il
// vient d'une fiche : la vue n'est lue qu'à l'OUVERTURE de l'onglet, qui dit « pas de réglages de jeu » (`NOT_A_GAME_SERVICE`)
// pour un service déployé à la main. Un repère léger dans la liste attend HRT-197.
const hasSettings = computed(
  () =>
    props.gameSettings &&
    canAct(props.gate) &&
    service.value !== null &&
    service.value.origin === "hearth" &&
    service.value.adopted === null &&
    service.value.state !== "deploying",
);

// L'onglet « Sauvegardes » (HRT-98, BR-BACKUP-028) : l'agent annonce `service-backups` ; un service créé par Hearth, ni adopté
// (l'agent refuse encore ses sauvegardes, HRT-70) ni en cours de déploiement. La liste est lisible par tout compte : le droit
// ne commande que les boutons d'écriture.
const hasBackups = computed(
  () =>
    service.value !== null &&
    backupsDoor({ service: service.value, gone: gone.value, supported: props.serviceBackups })
      .kind === "shown",
);

// Les onglets « Mods » et « Console » (HRT-261, HRT-269) : lus à l'ouverture pour un service créé par Hearth.
const doors = useServiceDoors(
  () => props.serverId,
  () =>
    props.connected && !gone.value && service.value !== null && mayBeGame(service.value)
      ? service.value.key
      : null,
  () => props.gameConsole,
  () => [service.value?.state ?? "", ongoing.value?.operation.kind ?? ""].join("|"),
);
const hasMods = computed(() => doors.hasMods.value && service.value !== null);
/** Le moteur est lu dès l'arrivée sur le service (porte « Mods »), puis tenu à jour par l'onglet Mods quand il est ouvert. */
const engine = computed(
  () => engineFromTab.value ?? (doors.game.value ? engineLine(doors.game.value) : null),
);
const hasConsole = computed(() => doors.console.value !== null && service.value !== null);

// Un lot de mods non appliqué survit au changement d'onglet (il vit au niveau du service, HRT-262) ; il se perd en quittant
// le détail (bouton « Retour », Échap, bouton précédent du navigateur, autre service) : la sortie demande confirmation (BR-MOD-025).
const modsDirty = computed(
  () => service.value !== null && hasKeptBatch(props.serverId, service.value.key),
);
const leaving = ref<{ kind: "back" } | { kind: "route"; to: RouteLocationNormalized } | null>(null);

function changeTab(next: ServiceTab) {
  emit("update:tab", next);
}

function leaveDetail() {
  if (modsDirty.value) {
    leaving.value = { kind: "back" };
    return;
  }
  emit("back");
}

function confirmLeave() {
  const target = leaving.value;
  leaving.value = null;
  if (target === null) return;
  if (service.value) dropKeptBatch(props.serverId, service.value.key);
  if (target.kind === "route") void router.push(target.to);
  else emit("back");
}

// Le bouton précédent du navigateur passe par la même confirmation : la navigation est retenue, puis rejouée si l'on confirme.
const router = useRouter();
const removeGuard = router.beforeEach((to, from) => {
  const context = {
    dirty: modsDirty.value,
    confirming: leaving.value !== null,
    serverGone: servers.byId(props.serverId) === undefined,
  };
  if (!holdsNavigation(context, to, from)) return true;
  leaving.value = { kind: "route", to };
  return false;
});
onBeforeUnmount(removeGuard);

// Le retour vers « Vérifiez avant d'appliquer » ne vaut que dans le parcours mods : Mods et Console. Tout autre onglet,
// ou la fermeture du détail, l'oublie.
const reviewReturn = useModsReviewReturnStore();
function forgetReviewReturn() {
  if (service.value) reviewReturn.forget(props.serverId, service.value.key);
}
watch(
  () => props.tab,
  (tab, before) => {
    const inJourney = (id: string) => id === "mods" || id === "console";
    if (inJourney(before) && !inJourney(tab)) forgetReviewReturn();
  },
);
onBeforeUnmount(forgetReviewReturn);

const tabs = computed(() => [
  { id: "detail" as const, label: t("serviceDetail.tabDetail") },
  ...(hasSettings.value
    ? [{ id: "settings" as const, label: t("serviceDetail.tabSettings") }]
    : []),
  ...(hasMods.value ? [{ id: "mods" as const, label: t("mods.tab") }] : []),
  ...(hasConsole.value ? [{ id: "console" as const, label: t("console.tab") }] : []),
  ...(hasBackups.value ? [{ id: "backups" as const, label: t("serviceDetail.tabBackups") }] : []),
  { id: "logs" as const, label: t("serviceDetail.tabLogs") },
]);
/** Qui lit les journaux de ce service (BR-SLOG-018) : tous pour un service créé par Hearth, le droit pour un adopté. */
const logsGate = computed(() => (service.value ? logsAccess(service.value, props.gate) : "open"));

onMounted(async () => {
  if (!props.focusTitle) return;
  await nextTick();
  title.value?.focus();
});

const adopted = computed(() =>
  service.value
    ? adoptedLine(service.value, (ms) => formatDateTime(new Date(ms).toISOString()))
    : null,
);
const created = computed(() =>
  service.value?.createdAt != null
    ? formatDateTime(new Date(service.value.createdAt).toISOString())
    : null,
);
const state = computed(() => (service.value ? stateLine(service.value, now.value) : ""));
const loop = computed(() => (service.value ? loopBand(service.value) : ""));
/** Le genre d'un montage ; un genre inconnu de ce client n'est ni un dossier ni un volume (BR-COMPAT-001). */
function mountKindLabel(kind: "folder" | "volume" | "other"): string {
  if (kind === "volume") return t("serviceDetail.volume");
  if (kind === "folder") return t("serviceDetail.serverFolder");
  return t("serviceDetail.mountUnknown");
}

const mounts = computed(() => (service.value ? service.value.mounts.map(mountView) : []));
/** Texte du serveur rendu inoffensif (caractères bidirectionnels, invisibles, de contrôle), en un seul endroit. */
const shownName = computed(() => (service.value ? safeText(service.value.name) : ""));
/** La commande n'est montrée qu'à qui a le droit de gérer les services, et seulement si elle a été lue. */
const view = computed(() => (service.value ? detailsView(service.value, props.gate) : "reserved"));
const commandNote = computed(() => {
  if (view.value === "reserved") return t("serviceDetail.reserved");
  if (view.value === "right-unknown") return t("serviceDetail.rightUnknown");
  if (view.value === "not-read") return t("serviceDetail.commandNotRead");
  return null;
});
</script>

<template>
  <section
    :class="['detail', 'detail--wide', { 'detail--logs': tab === 'logs' }]"
    :aria-label="service ? t('serviceDetail.region', { name: clip(service.name, 80).text }) : t('serviceDetail.unnamed')"
    :aria-busy="opened.kind === 'waiting' ? 'true' : undefined"
    :data-gone="gone ? '' : undefined"
    data-service-detail
    @keydown.esc="leaveDetail()"
  >
    <!-- Reste en haut du volet au défilement : le nom, l'état et « Ce service n'existe plus. » ne sortent jamais de l'écran -->
    <div class="detail__pinned" data-detail-pinned>
      <HButton variant="ghost" size="sm" data-detail-back @click="leaveDetail()">
        <HIcon name="arrow-left" size="sm" />
        {{ t("serviceDetail.back") }}
      </HButton>

      <!-- Le service disparu : dit en premier, avant tout le reste -->
      <template v-if="gone">
        <Callout tone="info" data-detail-gone>
          {{ t("serviceDetail.gone") }}
        </Callout>
        <Callout v-if="sameName" tone="info" data-detail-recreated>
          {{ t("serviceDetail.recreated", { name: clip(sameName.name, 80).text }) }}
          <template #actions>
            <HButton variant="secondary" size="sm" data-detail-open-other @click="emit('openOther', sameName.key)">
              {{ t("serviceDetail.openRecreated", { name: clip(sameName.name, 80).text }) }}
            </HButton>
          </template>
        </Callout>
      </template>

      <div v-if="opened.kind === 'waiting'" class="detail__loading" role="status" :aria-label="t('serviceDetail.loading')" data-detail-loading>
        <HSkeleton size="lg" />
        <HSkeleton size="md" />
        <HSkeleton size="sm" />
      </div>

      <template v-if="service">
        <div class="detail__titleline">
          <h2 :id="titleId" ref="title" class="detail__title" tabindex="-1" data-detail-title>
            <BoundedText :text="shownName" :label="t('serviceDetail.nameLabel')" />
          </h2>
          <span v-if="engine" class="detail__engine" data-detail-engine>{{ engine }}</span>
          <span class="detail__tags">
            <OriginTags :service="service" part="origin" />
            <OriginTags :service="service" part="details" />
          </span>
        </div>
        <p v-if="!gone" class="detail__state">
          <ServiceStateBadge :state="service.state" />
          <span v-if="state && !ongoing" class="detail__since">{{ state }}</span>
          <span v-if="ongoing" class="detail__operation" data-detail-operation>
            <HSpinner />
            {{ t("serviceDetail.operationRunning") }}
          </span>
        </p>
        <p v-if="adopted" class="detail__adopted" data-detail-adopted>{{ adopted }}</p>
      </template>

      <!-- Les onglets restent avec le nom : toujours visibles, au défilement comme à l'ouverture d'un écran de l'onglet -->
      <HTabs
        v-if="service"
        :model-value="tab"
        :tabs="tabs"
        :label="t('serviceDetail.sections')"
        :id-base="idBase"
        @update:model-value="changeTab($event)"
      />
    </div>

    <!-- L'écart avec la description (HRT-308) : sous le nom et les onglets, il défile avec le contenu (il ne mange pas
         l'écran) et reste visible depuis chaque onglet ; pleine largeur -->
    <ServiceDriftBanner
      v-if="service && !gone"
      :service="service"
      :recreate="recreate"
      :gate="gate"
      @recreate="emit('recreate', service)"
    />

    <header v-if="service" class="detail__head">
      <!-- Une action tient le service : les boutons de pilotage sont désactivés, quel que soit l'état réel (BR-SVC-031) -->
      <Callout v-if="!gone && lock.locked && !followedInTab" tone="info" data-detail-busy>
        {{ busyText(lock) }}
        <template v-if="lock.by"> {{ lock.by }}</template>
      </Callout>
      <OperationCard
        v-if="!gone && ongoing && !followedInTab"
        :operation="ongoing.operation"
        :name="ongoing.name"
        :detailed="allowed"
        :by="lock.by"
        :can-decide="allowed"
        @decide="emit('decide', ongoing)"
      />
      <!-- Démarrer, arrêter, redémarrer (HRT-65) : les gestes que l'état offre, la raison écrite dessous si un geste est bloqué -->
      <LifecycleButtons
        v-if="!gone && (tab === 'detail' || tab === 'console') && controls"
        :controls="controls"
        @gesture="emit('gesture', service, $event)"
      />
    </header>

    <!-- L'onglet Réglages (HRT-109) : les réglages du jeu, rangés par thèmes ; la fiche dit tout, l'agent juge -->
    <div
      v-if="service && tab === 'settings' && hasSettings"
      :id="`${idBase}-panel-settings`"
      class="detail__settings"
      role="tabpanel"
      :aria-labelledby="`${idBase}-tab-settings`"
      :aria-hidden="gone ? 'true' : undefined"
      :inert="gone ? true : undefined"
      data-detail-settings
    >
      <GameSettingsTab
        :server-id="serverId"
        :service="service"
        :connected="connected"
        :engine-ready="engineReady"
        :console-served="hasConsole"
        @restart="emit('gesture', service, 'restart')"
        @recreate="emit('recreate', service)"
        @open-console="changeTab('console')"
      />
    </div>

    <!-- L'onglet Mods (HRT-261) : la liste, leur origine, le lot de gestes ; rien n'est écrit avant « Appliquer » -->
    <div
      v-if="service && tab === 'mods' && hasMods"
      :id="`${idBase}-panel-mods`"
      class="detail__mods"
      role="tabpanel"
      :aria-labelledby="`${idBase}-tab-mods`"
      :aria-hidden="gone ? 'true' : undefined"
      :inert="gone ? true : undefined"
      data-detail-mods
    >
      <ModsTab
        :server-id="serverId"
        :service="service"
        :gate="gate"
        :rights-reason-id="reasonId"
        :connected="connected"
        :console-served="gameConsole"
        :console-open="doors.console.value !== null"
        :stop-way="doors.stopWay.value"
        :console-save="doors.consoleSave.value"
        @open-console="changeTab('console')"
        @open-logs="changeTab('logs')"
        @engine="engineFromTab = $event"
        @add-server="emit('addServer')"
      />
    </div>

    <!-- L'onglet Console (HRT-269) : le journal, les commandes envoyées d'ici, le champ, les joueurs -->
    <div
      v-if="service && tab === 'console' && hasConsole && doors.console.value"
      :id="`${idBase}-panel-console`"
      class="detail__console"
      role="tabpanel"
      :aria-labelledby="`${idBase}-tab-console`"
      :aria-hidden="gone ? 'true' : undefined"
      :inert="gone ? true : undefined"
      data-detail-console
    >
      <ConsoleTab
        :server-id="serverId"
        :service="service"
        :view="doors.console.value"
        :gate="gate"
        :connected="connected"
        :engine-ready="engineReady"
        :gone="gone"
        :last-contact-at="lastContactAt"
        :stop-way="doors.stopWay.value"
        :back-to-review="reviewReturn.has(serverId, service.key)"
        @refresh="doors.reload()"
        @back-to-review="changeTab('mods')"
        @start="emit('gesture', service, 'start')"
        @follow="title?.scrollIntoView?.({ block: 'start' })"
      />
    </div>

    <ConfirmDialog
      :open="leaving !== null"
      :title="t('mods.leave.title')"
      :message="t('mods.leave.text')"
      :confirm-label="t('mods.leave.confirm')"
      :cancel-label="t('mods.leave.stay')"
      destructive
      @confirm="confirmLeave"
      @cancel="leaving = null"
    />

    <!-- L'onglet Sauvegardes (HRT-98) : la liste, l'espace, les éléments ignorés ; l'opération qui court est la carte du haut -->
    <div
      v-if="service && tab === 'backups' && hasBackups"
      :id="`${idBase}-panel-backups`"
      class="detail__backups"
      role="tabpanel"
      :aria-labelledby="`${idBase}-tab-backups`"
      data-detail-backups
    >
      <BackupsTab
        :server-id="serverId"
        :service="service"
        :gate="gate"
        :lock="lock"
        :rights-reason-id="reasonId"
        :connected="connected"
        :engine-ready="engineReady"
        :console-save="doors.consoleSave.value === true"
      />
    </div>

    <!-- L'onglet Journaux : une seule lecture, ouverte avec l'onglet, fermée en le quittant (BR-SLOG-020) -->
    <div
      v-if="service && tab === 'logs'"
      :id="`${idBase}-panel-logs`"
      class="detail__logs"
      role="tabpanel"
      :aria-labelledby="`${idBase}-tab-logs`"
      data-detail-logs
    >
      <LogViewer
        v-if="logsGate === 'open'"
        :server-id="serverId"
        :service-key="service.key"
        :service-name="shownName"
        :connected="connected"
        :last-contact-at="lastContactAt"
        :engine-ready="engineReady"
        :gone="gone"
        :deploying="service.state === 'deploying'"
      />
      <p v-else-if="logsGate === 'reserved'" class="detail__reserved" data-detail-logs-reserved>
        <HIcon name="lock" size="sm" />
        {{ t("serviceDetail.reserved") }}
      </p>
      <p v-else-if="logsGate === 'right-unknown'" class="detail__reserved" data-detail-logs-right-unknown>
        <HIcon name="info" size="sm" />
        {{ t("serviceDetail.rightUnknown") }}
      </p>
      <div v-else class="detail__checking" role="status" :aria-label="t('logs.reading')" data-detail-logs-checking>
        <HSkeleton size="lg" />
        <HSkeleton size="md" />
      </div>
    </div>

    <div
      v-if="service && tab === 'detail'"
      :id="`${idBase}-panel-detail`"
      class="detail__body"
      role="tabpanel"
      :aria-labelledby="`${idBase}-tab-detail`"
      :aria-hidden="gone ? 'true' : undefined"
      :inert="gone ? true : undefined"
    >
      <!-- Un serveur de jeu : l'adresse, les ports à ouvrir, le mot de passe et l'arrêt du jeu, au-dessus de « Général » (HRT-104) -->
      <GameCards
        :server-id="serverId"
        :service="service"
        :gate="gate"
        :reason-id="reasonId"
        :connected="connected"
        :engine-ready="engineReady"
        :gone="gone"
        :supported="gameSettings"
        :console-served="gameConsole"
        :console-open="hasConsole"
        @open-console="changeTab('console')"
        @retry-rights="emit('retryRights')"
      />

      <DashCard :title="t('serviceDetail.general')" data-detail-general>
        <dl class="defs">
          <div class="defs__row">
            <dt>{{ t("serviceDetail.state") }}</dt>
            <dd class="defs__state">
              <ServiceStateBadge :state="service.state" />
              <span v-if="state">{{ state }}</span>
            </dd>
          </div>
          <div v-if="service.exitCode !== null" class="defs__row" data-detail-exit>
            <dt>{{ t("serviceDetail.lastStop") }}</dt>
            <dd class="defs__mono">{{ exitCodeText(service.exitCode) }}</dd>
          </div>
          <div v-if="loop" class="defs__row defs__row--wide">
            <dt class="sr-only">{{ t("serviceDetail.recentRestarts") }}</dt>
            <dd>
              <Callout tone="warn" inline data-detail-loop>{{ loop }}</Callout>
            </dd>
          </div>
          <div v-if="created" class="defs__row">
            <dt>{{ t("serviceDetail.created") }}</dt>
            <dd>{{ created }}</dd>
          </div>
          <div v-if="service.graceS !== null" class="defs__row">
            <dt>{{ t("serviceDetail.graceLabel") }}</dt>
            <dd>{{ graceText(service.graceS) }}</dd>
          </div>
        </dl>
      </DashCard>

      <DashCard :title="t('serviceDetail.imageSection')" data-detail-image>
        <Callout v-if="service.adopted" tone="info" inline data-detail-adopted-note>
          {{ t("serviceDetail.adoptedNote") }}
        </Callout>
        <dl class="defs">
          <div class="defs__row defs__row--stack">
            <dt>{{ t("serviceDetail.image") }}</dt>
            <dd class="defs__mono">
              <BoundedText :text="imageLabel(service)" :label="t('serviceDetail.image')" />
            </dd>
          </div>
          <div class="defs__row defs__row--stack">
            <dt>{{ t("serviceDetail.command") }}</dt>
            <dd v-if="commandNote" class="defs__soft" :data-detail-command-reserved="view === 'visible' ? undefined : view">
              <HIcon :name="view === 'not-read' ? 'info' : 'lock'" size="sm" />
              {{ commandNote }}
            </dd>
            <dd v-else-if="service.command === null || service.command.length === 0" class="defs__soft">
              {{ t("serviceDetail.commandOfImage") }}
            </dd>
            <dd v-else class="defs__command" data-detail-command>
              <BoundedText :text="commandText(service.command)" :label="t('serviceDetail.command')" />
            </dd>
          </div>
        </dl>
      </DashCard>

      <DashCard :title="t('serviceDetail.ports')" data-detail-ports>
        <p v-if="service.hostNetwork" class="defs__soft">{{ t("services.hostNetwork") }}</p>
        <p v-else-if="service.ports.length === 0 && service.portsOmitted === 0" class="defs__soft">
          {{ t("serviceDetail.noPorts") }}
        </p>
        <ul v-else class="rows">
          <li v-for="(port, index) in service.ports" :key="index" class="rows__item">
            <span class="defs__mono">{{ portLabel(port) }}</span>
            <span v-if="reachText(port)" class="defs__soft">{{ reachText(port) }}</span>
          </li>
          <li v-if="service.portsOmitted > 0" class="rows__item defs__soft">
            {{ t("services.portsAlsoOmitted", { n: service.portsOmitted }) }}
          </li>
        </ul>
      </DashCard>

      <DashCard :title="t('serviceDetail.mounts')" data-detail-mounts>
        <p v-if="mounts.length === 0 && service.mountsOmitted === 0" class="defs__soft">
          {{ t("serviceDetail.noMounts") }}
        </p>
        <ul v-else class="rows">
          <li v-for="(mount, index) in mounts" :key="index" class="rows__item rows__item--mount">
            <span class="defs__soft">{{ mountKindLabel(mount.kind) }}</span>
            <span class="defs__mono"
              ><BoundedText :text="mount.source" :label="t('serviceDetail.serverFolder')"
            /></span>
            <span class="defs__soft">{{ t("serviceDetail.inService") }}</span>
            <span class="defs__mono"
              ><BoundedText :text="mount.target" :label="t('serviceDetail.inService')"
            /></span>
            <span class="rows__access">{{ mount.access }}</span>
          </li>
          <li v-if="service.mountsOmitted > 0" class="rows__item defs__soft">
            {{ t("services.portsAlsoOmitted", { n: service.mountsOmitted }) }}
          </li>
        </ul>
      </DashCard>

      <EnvVarsSection
        :server-id="serverId"
        :service="service"
        :gate="gate"
        :reason-id="reasonId"
        :connected="connected"
        :engine-ready="engineReady"
        :gone="gone"
        @retry-rights="emit('retryRights')"
      />

      <DashCard :title="t('serviceDetail.restart')" data-detail-restart>
        <p class="detail__sentence">{{ restartText(service.restart) }}</p>
      </DashCard>

      <DeleteServiceCard
        :door="door"
        :gate="gate"
        :rights-reason-id="reasonId"
        @delete="emit('delete', service)"
      />
    </div>
  </section>
</template>

<style scoped>
.detail {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  max-width: var(--detail-max);
  min-height: 0;
  overflow-y: auto;
}

/* L'onglet Journaux remplit la hauteur que la page lui donne : la fenêtre de lignes défile, pas le détail. */
.detail--logs {
  flex: 1 1 0;
  max-width: none;
  /* Les lignes défilent dans leur cadre ; le volet ne défile que si les avis empilés ne laissent plus la place
     d'une dizaine de lignes (rien n'est jamais coupé). */
  overflow-y: auto;
}

/* Les sauvegardes ont besoin de la largeur de la table, comme les réglages et les journaux. */
.detail--wide {
  max-width: none;
}

.detail[data-gone] .detail__body {
  filter: grayscale(var(--grayscale-stale));
  opacity: var(--opacity-stale);
}

.detail__pinned {
  position: sticky;
  top: 0;
  z-index: var(--z-raised);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  align-self: stretch;
  min-width: 0;
  padding-bottom: var(--space-2);
  background: var(--bg);
}

.detail__head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  min-width: 0;
}

.detail__pinned > :deep(.tabs) {
  align-self: stretch;
}

.detail__loading {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  align-self: stretch;
}

.detail__titleline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  min-width: 0;
}

.detail__title {
  --bounded-max-height: var(--title-max-height);
  margin: 0;
  min-width: 0;
  font-family: var(--font-title);
  font-size: var(--fs-h3);
  font-weight: var(--fw-semibold);
  overflow-wrap: anywhere;
}

.detail__tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}

.detail__state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin: 0;
}

.detail__engine {
  color: var(--tx-secondary);
  font-size: var(--fs-small);
}

.detail__operation {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--cool);
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
}

.detail__since,
.detail__adopted {
  color: var(--tx-secondary);
  font-size: var(--fs-small);
}

.detail__adopted {
  margin: 0;
}

.detail__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

/* L'onglet Journaux prend toute la hauteur restante : une seule barre de défilement, celle des lignes. */
.detail__backups,
.detail__settings {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.detail__logs {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.detail__reserved {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  margin: 0;
  color: var(--tx-secondary);
}

.detail__checking {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.detail__sentence {
  margin: 0;
}

.defs {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
}

.defs__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  align-items: baseline;
  gap: var(--space-3);
  min-width: 0;
}

.defs__row--wide,
.defs__row--stack {
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-1);
}

.defs dt {
  color: var(--tx-secondary);
}

.defs dd {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}

.defs__state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.defs__mono {
  font-family: var(--font-mono);
  font-size: var(--fs-small);
  overflow-wrap: anywhere;
}

.defs__soft {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  color: var(--tx-secondary);
}

.defs__command {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-control);
  background: var(--bg);
  font-family: var(--font-mono);
  font-size: var(--fs-small);
}

.rows {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.rows__item {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) var(--space-3);
  padding: var(--space-2) 0;
  border-bottom: var(--border-width) solid var(--bd);
  min-width: 0;
}

.rows__item:last-child {
  border-bottom: 0;
}

.rows__item--mount {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-half);
}

.rows__access {
  color: var(--tx-secondary);
  font-size: var(--fs-small);
}
</style>
