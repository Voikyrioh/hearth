<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import HButton from "@/components/atoms/HButton.vue";
import HIcon from "@/components/atoms/HIcon.vue";
import HSkeleton from "@/components/atoms/HSkeleton.vue";
import Callout from "@/components/molecules/Callout.vue";
import DeployButton from "@/components/molecules/DeployButton.vue";
import EmptyState from "@/components/molecules/EmptyState.vue";
import ServiceRightReason from "@/components/molecules/ServiceRightReason.vue";
import UnreadableNote from "@/components/molecules/UnreadableNote.vue";
import DeleteProgressDialog from "@/components/organisms/DeleteProgressDialog.vue";
import DeleteServiceDialog from "@/components/organisms/DeleteServiceDialog.vue";
import EnginePanel from "@/components/organisms/EnginePanel.vue";
import GameSequenceDialog from "@/components/organisms/GameSequenceDialog.vue";
import OperationDecisionDialog from "@/components/organisms/OperationDecisionDialog.vue";
import OperationsStrip from "@/components/organisms/OperationsStrip.vue";
import RecreateProgress from "@/components/organisms/RecreateProgress.vue";
import RecreateServiceDialog from "@/components/organisms/RecreateServiceDialog.vue";
import ServiceDetail from "@/components/organisms/ServiceDetail.vue";
import ServiceLifecycleDialog from "@/components/organisms/ServiceLifecycleDialog.vue";
import ServiceTable from "@/components/organisms/ServiceTable.vue";
import { useCurrentServer } from "@/composables/useCurrentServer";
import { useNow } from "@/composables/useNow";
import { usePageData } from "@/composables/usePageData";
import { useServiceDelete } from "@/composables/useServiceDelete";
import { useServiceLifecycle } from "@/composables/useServiceLifecycle";
import { useServiceRecreate } from "@/composables/useServiceRecreate";
import { useServiceRights } from "@/composables/useServiceRights";
import { deployDoor } from "@/deploy/availability";
import { logUiError } from "@/errors/report";
import { t } from "@/i18n";
import { getLinkBridge, type ServiceInfo } from "@/link";
import { launchedBy } from "@/serviceOps/messages";
import { backupsDoor } from "@/services/backups";
import { countServices } from "@/services/counts";
import { openedService } from "@/services/detail";
import { type RecreateAvailability, recreateOf } from "@/services/drift";
import { shortAge } from "@/services/format";
import { type Controls, controlsOf } from "@/services/lifecycle";
import { pilotLock } from "@/services/pilot";
import { type ServiceTab, TAB_QUERY, tabOfQuery } from "@/services/tabs";
import { show } from "@/services/view";
import { type TrackedOperation, useServiceOpsStore } from "@/stores/serviceOps";
import { useServicesStore } from "@/stores/services";

// La section « Services » d'un serveur, en LECTURE SEULE (HRT-62) : l'état du moteur d'abord (BR-ENGINE-001),
// puis la liste, à jour en direct. Les deux rôles voient la même chose ; seule l'aide à recopier est réservée
// à l'administrateur (BR-ENGINE-016). Aucun bouton d'action sur un service. Quand le lien n'est pas
// « Connecté », le gabarit du serveur grise et date la page (`StaleSurface`) : un seul mécanisme à la fois,
// donc la mention « Liste du moteur d'il y a… » n'apparaît que lien bon (BR-SVC-017, 018).
// Le détail d'un service (HRT-63) s'ouvre à côté de la liste : le service ouvert est dans l'adresse
// (`?service={clé}`, la clé STABLE, jamais le nom), donc un retour arrière ou un rechargement le retrouve. Il
// partage le grisé et la datation de la liste (même conteneur) : le détail ouvert ne ment jamais sur son âge.
const { server, isConnected, isAdmin, lastContactAt } = useCurrentServer();
const store = useServicesStore();
// Les opérations de service en cours (HRT-84, BR-SVC-029) : la bande, la fenêtre de décision.
const operations = useServiceOpsStore();
const now = useNow();
// Le droit « gérer les services » du compte connecté, lu à l'ouverture et à chaque reconnexion (HRT-78,
// BR-GRANT-011). Aucun bouton d'action de service n'existe encore dans cette section : ceux des tickets suivants
// consommeront `rights.gate`, `rights.reasonId` et `ServiceRightReason` ; en attendant la raison est dite une fois,
// sous la carte du moteur, pour un compte qui ne peut pas agir (BR-GRANT-012, 014, 016).
const rights = useServiceRights();
const route = useRoute();
const router = useRouter();

/** Le service dont le détail est ouvert : sa clé stable, dans l'adresse. Une valeur illisible vaut « aucun ». */
const selectedKey = computed(() => {
  const raw = route.query.service;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === "string" && value !== "" && value.length <= 300 ? value : null;
});
/**
 * L'onglet du détail : `?onglet=journaux` ouvre les journaux, `?onglet=reglages` les réglages du jeu (HRT-109),
 * `?onglet=sauvegardes` les sauvegardes (HRT-98), tout autre
 * valeur (ou rien) le détail.
 */
const tab = computed<ServiceTab>(() => tabOfQuery(route.query.onglet));

function setTab(next: ServiceTab) {
  const { onglet: _tab, ...rest } = route.query;
  void router.replace({ query: next === "detail" ? rest : { ...rest, onglet: TAB_QUERY[next] } });
}

/** Le détail a été ouvert par un geste dans cette fenêtre (pas par l'adresse) : le focus va à son titre. */
const openedByGesture = ref(false);
const table = ref<InstanceType<typeof ServiceTable> | null>(null);

function openDetail(key: string) {
  openedByGesture.value = true;
  // Un autre service s'ouvre toujours sur son détail, jamais sur l'onglet de celui qu'on quitte.
  const { onglet: _tab, ...rest } = route.query;
  void router.push({ query: { ...rest, service: key } });
}

async function closeDetail() {
  const key = selectedKey.value;
  const { service: _closed, onglet: _tab, ...rest } = route.query;
  await router.push({ query: rest });
  openedByGesture.value = false;
  await nextTick();
  if (key) void table.value?.focusKey(key);
}

// La raison d'un droit manquant est dite une fois : sous la carte du moteur, ou dans la section des variables quand
// un détail est ouvert (même identifiant, jamais deux fois). Lien coupé : le bandeau du gabarit dit déjà tout, pas de
// seconde carte (HRT-137).
const rightsNotice = computed(
  () =>
    isConnected.value &&
    selectedKey.value === null &&
    ["denied", "old-agent", "failed"].includes(rights.gate.value.kind),
);

watch(
  () => server.value?.id,
  (id) => {
    if (id) {
      void store.start();
      void operations.start();
    }
  },
  { immediate: true },
);

const entry = computed(() => (server.value ? store.of(server.value.id) : undefined));
const shown = computed(() => show(entry.value));
const loading = computed(() => shown.value.kind === "loading");
// Rien n'est arrivé : rien à dater, le gabarit ne pose pas « Vu il y a… » (mécanisme commun, HRT-38).
usePageData(() => entry.value !== undefined);

/** Au-delà de ce délai connecté, une première détection qui ne finit pas (elle dure 5 s au plus) est dite en échec. */
const SLOW_LOADING_MS = 10_000;
const slow = ref(false);
let slowTimer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => loading.value && isConnected.value,
  (waiting) => {
    clearTimeout(slowTimer);
    slow.value = false;
    if (waiting) slowTimer = setTimeout(() => (slow.value = true), SLOW_LOADING_MS);
  },
  { immediate: true },
);
onBeforeUnmount(() => clearTimeout(slowTimer));

/** La lecture est en échec : l'abonnement a échoué, ou la première détection ne finit pas. */
const readFailed = computed(() => (store.failed && entry.value === undefined) || slow.value);
const waiting = computed(() => loading.value && !isConnected.value && !store.failed);

const engineShown = computed(() => (shown.value.kind === "engine" ? shown.value : null));
const engine = computed(() => engineShown.value?.engine ?? null);
const counts = computed(() =>
  engine.value?.state === "ready" ? countServices(entry.value?.services ?? []) : null,
);
const list = computed(() => engineShown.value?.list ?? { kind: "none" as const });
/** Moteur non prêt, lien bon : la liste précédente est grisée et datée par CETTE mention ; lien coupé, c'est le gabarit. */
const staleList = computed(() => list.value.kind === "stale" && isConnected.value);
const staleAge = computed(() =>
  list.value.kind === "stale" && list.value.since !== null
    ? shortAge(now.value - list.value.since)
    : null,
);

/** Moteur prêt, liste non relisible, lien bon : « Impossible de lire les services », liste grisée et datée. */
const degraded = computed(() => {
  const shownList = list.value;
  return (shownList.kind === "live" || shownList.kind === "empty") && shownList.degraded
    ? shownList.degraded
    : null;
});
/** Lien coupé : le gabarit grise et date déjà tout (un seul mécanisme), la liste n'est pas filtrée une seconde fois. */
const degradedList = computed(() => degraded.value !== null && isConnected.value);
const degradedAge = computed(() =>
  degraded.value?.currentAt != null ? shortAge(now.value - degraded.value.currentAt) : null,
);

/** Les services de la liste montrée (vivante ou grisée), vide si aucune n'est connue. */
const listServices = computed<readonly ServiceInfo[]>(() =>
  list.value.kind === "live" || list.value.kind === "stale" ? list.value.services : [],
);
/** La liste est connue (même vide) : sinon on ne peut pas dire qu'un service a disparu. */
const listKnown = computed(() => list.value.kind !== "none");
/** La dernière version vue du service ouvert : le détail reste lisible s'il disparaît (BR-SVC-016). */
const lastSeen = ref<ServiceInfo | null>(null);
watch(
  [selectedKey, listServices],
  ([key, services]) => {
    if (key === null) {
      lastSeen.value = null;
      return;
    }
    const found = services.find((service) => service.key === key);
    if (found) lastSeen.value = found;
    else if (lastSeen.value && lastSeen.value.key !== key) lastSeen.value = null;
  },
  { immediate: true },
);
const opened = computed(() =>
  selectedKey.value === null
    ? null
    : openedService(listServices.value, selectedKey.value, listKnown.value, lastSeen.value),
);
const engineReady = computed(() => engine.value?.state === "ready");

/**
 * Déployer une image (HRT-69, BR-DEPLOY-001, 027) : le bouton est absent quand le moteur n'est pas utilisable, visible
 * et inactif avec sa raison sinon. Il ouvre le formulaire en page ; la saisie n'est jamais dans l'adresse.
 */
const door = computed(() =>
  deployDoor({ engine: engine.value?.state ?? null, gate: rights.gate.value }),
);
/** Liste vide : le bouton est celui de l'état vide, il n'y en a qu'un (un seul bouton principal par vue). */
const listEmpty = computed(() => list.value.kind === "empty");
/** La barre cède sa place aux journaux, qui ont besoin de toute la hauteur (design, écran D). */
const barShown = computed(
  () =>
    door.value.kind !== "hidden" &&
    !listEmpty.value &&
    shown.value.kind !== "loading" &&
    !openedAside.value,
);
/** Un service ouvert, sur n'importe quel onglet, prend toute la page : ni liste, ni moteur, ni opérations, ni « Ajouter ». */
const openedAside = computed(() => opened.value !== null);
/** Les opérations en cours restent dites sur la vue d'ensemble d'un service ouvert (leur « Répondre » est là), pas ailleurs. */
const operationsShown = computed(() => !openedAside.value || tab.value === "detail");
/** « Ajouter un serveur de jeu » (onglet Mods d'un moteur sans mods) : le Catalogue. */
function goCatalogue() {
  if (server.value) void router.push({ name: "catalogue", params: { id: server.value.id } });
}

function openDeploy() {
  if (server.value) void router.push({ name: "services-add", params: { id: server.value.id } });
}

/** Les opérations en cours de CE serveur, la plus ancienne d'abord (visibles de tous les comptes, BR-SVC-029). */
const running = computed(() => (server.value ? operations.of(server.value.id) : []));
/** Qui a lancé l'opération : l'indication de la liste des services (`busy`), jamais deviné. */
function launchedByOf(operation: TrackedOperation["operation"]): string | null {
  const service = entry.value?.services.find((item) => item.key === operation.key);
  return launchedBy(service?.busy?.by, server.value?.username);
}
/** « Voir » ouvre le détail du service touché, où se trouve la carte de l'opération. */
function seeOperation(tracked: TrackedOperation) {
  openDetail(tracked.operation.key);
  // Un arrêt ou un redémarrage de serveur de jeu : « Voir » rouvre la séquence, avec son étape et son décompte.
  const service = listServices.value.find((item) => item.key === tracked.operation.key);
  if (!service) return;
  // Une recréation lancée d'ici : « Voir » rouvre sa progression.
  if (recreation.resume(service, tracked.operation)) return;
  void lifecycle.resumeSequence(service, tracked.operation);
}
/**
 * La fenêtre de décision, ouverte sur l'opération qui attend. On retient son identifiant et on relit le magasin :
 * la fenêtre suit les choix et l'échéance à jour, et se ferme quand l'opération ne court plus.
 */
const decidingId = ref<string | null>(null);
const deciding = computed(() =>
  decidingId.value === null
    ? null
    : (running.value.find((tracked) => tracked.operation.id === decidingId.value) ?? null),
);
// Fermée aussi quand l'opération n'attend plus de réponse (un autre compte a répondu).
watch(deciding, (tracked) => {
  if (tracked === null || tracked.operation.decision === null) decidingId.value = null;
});
function decide(tracked: TrackedOperation) {
  decidingId.value = tracked.operation.id;
}

/**
 * Démarrer, arrêter, redémarrer (HRT-65) : la page tient la fenêtre de confirmation, les boutons du détail et le menu
 * des lignes la demandent. Les gestes que l'état offre, bloqués ou non, se calculent à un seul endroit.
 */
const lifecycle = useServiceLifecycle(
  () => server.value?.id ?? "",
  () => listServices.value,
);
/**
 * La séquence d'un arrêt de jeu s'arrête avant d'arrêter quoi que ce soit quand la confirmation manque (BR-JEU-006,
 * BR-JEU-007) : la fenêtre de décision s'ouvre d'elle-même, une fois par demande (« Décider plus tard » la ferme, la
 * séquence garde son bouton « Répondre »).
 */
const decisionAsked = ref<string | null>(null);
watch(
  () => lifecycle.sequenceOperation.value,
  (operation) => {
    if (
      operation?.decision != null &&
      lifecycle.sequenceOpen.value &&
      decisionAsked.value !== operation.id
    ) {
      decisionAsked.value = operation.id;
      decidingId.value = operation.id;
    }
  },
);
/**
 * « Décider plus tard » : rien n'est répondu, la fenêtre de séquence ne revient pas non plus (elle montrerait un arrêt
 * qui n'a pas commencé) ; la bande « Opérations en cours » garde « Répondre » (revue UX de Nora du 14/11, constat 6).
 */
function closeDecision() {
  const asked = decidingId.value;
  decidingId.value = null;
  if (asked !== null && lifecycle.sequence.value?.opId === asked && lifecycle.sequenceOpen.value) {
    const waiting = lifecycle.sequenceOperation.value?.decision != null;
    if (waiting) lifecycle.closeSequence();
  }
}
function decideSequence() {
  const operation = lifecycle.sequenceOperation.value;
  if (operation) decidingId.value = operation.id;
}
/** Le nom du jeu de la séquence que cette fenêtre de décision a lancée (sinon le nom du service tient lieu de nom de jeu). */
const decidingGameName = computed(() => {
  const sequence = lifecycle.sequence.value;
  return deciding.value !== null && sequence?.opId === deciding.value.operation.id
    ? sequence.game.name
    : null;
});
/**
 * Supprimer un service (HRT-86) : la page tient la fenêtre de confirmation puis celle du suivi ; seul le bouton de la
 * carte « Suppression » du détail la demande (BR-DEL-026), jamais le menu de la ligne.
 */
const removal = useServiceDelete(
  () => server.value?.id ?? "",
  () => listServices.value,
);
/**
 * « Recréer le service » (HRT-308, BR-EDIT-040) : la page tient le dialogue puis le suivi ; il se demande depuis le
 * bandeau de la fiche, le menu de la ligne et le message de refus des réglages.
 */
const recreation = useServiceRecreate(
  () => server.value?.id ?? "",
  () => listServices.value,
);
function recreateFor(service: ServiceInfo): RecreateAvailability | null {
  if (!server.value) return null;
  const running = operations.forService(server.value.id, service.key) !== undefined;
  return recreateOf({
    service,
    gate: rights.gate.value,
    lock: pilotLock(service, running, server.value.username),
    engineReady: engineReady.value,
  });
}
/** Le dialogue ou le suivi se ferme : le focus revient au bouton d'origine, sinon au titre du détail. */
/** Une sauvegarde peut être proposée depuis le dialogue : l'onglet « Sauvegardes » existe pour ce service (HRT-98). */
const recreateBackupAvailable = computed(() => {
  const service = recreation.current.value ?? recreation.target.value;
  return (
    service !== null &&
    backupsDoor({ service, gone: false, supported: rights.serviceBackups.value }).kind === "shown"
  );
});

/** « Faire une sauvegarde d'abord » : le dialogue se ferme sans rien changer, l'onglet « Sauvegardes » du service s'ouvre. */
async function backupBeforeRecreate() {
  const key = recreation.target.value?.key;
  await closeRecreation(false);
  if (!key) return;
  openedByGesture.value = true;
  const { onglet: _tab, ...rest } = route.query;
  await router.push({ query: { ...rest, service: key, onglet: TAB_QUERY.backups } });
}

async function closeRecreation(progress: boolean) {
  if (progress) recreation.closeProgress();
  else recreation.closeConfirm();
  await nextTick();
  const active = document.activeElement;
  if (active === null || active === document.body) {
    document.querySelector<HTMLElement>("[data-detail-title], [data-services-work]")?.focus();
  }
}
/** Une action tient le service visé par la fenêtre de suppression ouverte (BR-DEL-021, BR-LIFE-022). */
const removalLocked = computed(() => {
  const current = removal.current.value;
  return current !== null && server.value
    ? pilotLock(
        current,
        operations.forService(server.value.id, current.key) !== undefined,
        server.value.username,
      ).locked
    : false;
});
/** La fenêtre se ferme : le focus revient au bouton d'origine, sinon au titre du détail (la carte a pu disparaître). */
async function closeRemoval() {
  removal.closeConfirm();
  await nextTick();
  const active = document.activeElement;
  if (active === null || active === document.body) {
    document.querySelector<HTMLElement>("[data-detail-title]")?.focus();
  }
}
/**
 * La fenêtre de suivi se ferme. Le service est supprimé (la fenêtre vient de le dire) : le détail qu'elle laissait ouvert
 * ne montre plus rien d'utile, la page revient à la liste (revue UX de Nora du 14/11, constat 5) ; sinon (fermée en
 * cours, échec, annulation) le détail reste où il est.
 */
async function closeRemovalProgress() {
  const key = removal.target.value?.key ?? null;
  const gone = removal.ended.value?.status === "succeeded";
  removal.closeProgress();
  if (gone && key !== null && selectedKey.value === key) {
    await closeDetail();
    return;
  }
  await nextTick();
  const active = document.activeElement;
  if (active === null || active === document.body) {
    document.querySelector<HTMLElement>("[data-services-work], [data-detail-title]")?.focus();
  }
}
function controlsFor(service: ServiceInfo): Controls | null {
  if (!server.value) return null;
  const running = operations.forService(server.value.id, service.key) !== undefined;
  return controlsOf({
    service,
    gate: rights.gate.value,
    lock: pilotLock(service, running, server.value.username),
    engineReady: engineReady.value,
  });
}
/**
 * Sans le droit de gérer les services la ligne n'a aucun geste de pilotage, mais le menu existe pour « Recréer le
 * service » d'un service qui diffère : inactif, avec sa raison (BR-EDIT-045). Pas d'écart : pas de menu.
 */
function readOnlyControls(): Controls {
  return { gestures: [], disabled: false, reason: null, note: null, by: null };
}
/** Une action tient le service visé par la fenêtre ouverte (BR-LIFE-013, 022). */
const lifecycleLocked = computed(() => {
  const current = lifecycle.current.value;
  return current !== null && server.value
    ? pilotLock(
        current,
        operations.forService(server.value.id, current.key) !== undefined,
        server.value.username,
      ).locked
    : false;
});
/** La fenêtre se ferme : le focus revient au bouton d'origine, sinon au titre du détail (le bouton a pu disparaître). */
async function closeLifecycle() {
  lifecycle.cancel();
  await nextTick();
  const active = document.activeElement;
  if (active === null || active === document.body) {
    document.querySelector<HTMLElement>("[data-detail-title]")?.focus();
  }
}

function recheck() {
  if (server.value) void store.recheck(server.value.id);
}

function retry() {
  slow.value = false;
  void store.retry();
}

async function openDocs() {
  try {
    await getLinkBridge().openEngineDocs();
  } catch (error) {
    logUiError(error, "services:docs");
  }
}
</script>

<template>
  <div class="svc">
    <!-- La lecture est en échec -->
    <Callout v-if="readFailed" tone="error" role="alert" data-services-failed>
      {{ t("services.readFailed") }}
      <template #actions>
        <HButton variant="secondary" data-services-retry @click="retry">
          {{ t("engine.recheck") }}
        </HButton>
      </template>
    </Callout>

    <!-- Rien à montrer tant que le serveur n'est pas joignable -->
    <EmptyState
      v-else-if="waiting"
      :title="t('services.waitingTitle')"
      :text="t('services.waitingText')"
      heading="h2"
    />

    <!-- Agent trop ancien : ni sujet ni route envoyés, `metrics` continue -->
    <Callout
      v-else-if="shown.kind === 'old-agent'"
      tone="warn"
      data-services-old-agent
    >
      {{ t("engine.oldAgent", { version: shown.agentVersion }) }}
      <template #actions>
        <RouterLink class="svc__link" :to="{ name: 'settings' }">
          {{ t("engine.oldAgentLink") }}
        </RouterLink>
      </template>
    </Callout>

    <template v-else>
      <EnginePanel
        v-if="!openedAside"
        :engine="engine"
        :counts="counts"
        :is-admin="isAdmin"
        :previous="entry?.previous ?? null"
        :recheck="server ? store.recheckOf(server.id) : 'idle'"
        @recheck="recheck"
        @docs="openDocs"
      />

      <!-- Les opérations en cours : visibles de tous les comptes (BR-SVC-029) -->
      <OperationsStrip
        v-if="operationsShown"
        :operations="running"
        :launched-by="launchedByOf"
        :allowed="rights.canAct.value"
        @see="seeOperation"
        @decide="decide"
      />

      <!-- Le droit de gérer les services : la raison pour laquelle aucune action n'est proposée (BR-GRANT-014, 016) -->
      <Callout v-if="rightsNotice" class="svc__rights" tone="info" data-services-rights>
        <ServiceRightReason :gate="rights.gate.value" :id="rights.reasonId" @retry="rights.retry()" />
      </Callout>

      <!-- Déployer un service : seul bouton principal de la section (BR-DEPLOY-001) -->
      <div v-if="barShown" class="svc__bar">
        <DeployButton
          :door="door"
          :rights-reason-id="rightsNotice ? rights.reasonId : undefined"
          @click="openDeploy"
        />
      </div>

      <!-- Première détection : des lignes esquissées, jamais une fausse liste -->
      <div
        v-if="shown.kind === 'loading'"
        class="svc__skeleton"
        role="status"
        aria-busy="true"
        :aria-label="t('services.loading')"
        data-services-loading
      >
        <div v-for="row in 8" :key="row" class="svc__skeleton-row">
          <HSkeleton size="md" />
          <HSkeleton size="md" />
          <HSkeleton size="sm" />
          <HSkeleton size="sm" />
        </div>
      </div>

      <template v-else>
        <!-- Moteur prêt mais liste non relisible : même présentation que la liste périmée du moteur non prêt -->
        <Callout v-if="degraded" tone="error" role="alert" data-services-degraded>
          {{ t("services.readFailed") }}
          <template #actions>
            <HButton
              variant="secondary"
              :disabled="!isConnected"
              data-services-degraded-recheck
              @click="recheck"
            >
              {{ t("engine.recheck") }}
            </HButton>
          </template>
        </Callout>

        <!-- La liste (vivante ou grisée) et, à côté, le détail du service ouvert -->
        <template
          v-if="list.kind === 'live' || list.kind === 'stale' || (list.kind === 'empty' && opened)"
        >
          <p
            v-if="list.kind === 'live' && degradedList && degradedAge !== null"
            class="svc__stamp"
            data-services-stale
          >
            <HIcon name="clock" size="sm" />
            {{ t("services.staleList", { age: degradedAge }) }}
          </p>
          <p
            v-else-if="list.kind === 'stale' && staleList && staleAge !== null"
            class="svc__stamp"
            data-services-stale
          >
            <HIcon name="clock" size="sm" />
            {{ t("services.staleList", { age: staleAge }) }}
          </p>
          <div
            :class="[
              'svc__work',
              {
                'svc__work--open': opened,
                'svc__work--logs': opened && tab === 'logs',
                'svc__work--settings': opened && tab === 'settings',
                'svc__work--backups': opened && tab === 'backups',
                'svc__work--mods': opened && tab === 'mods',
                'svc__work--console': opened && tab === 'console',
                'svc__work--grey':
                  (list.kind === 'live' && degradedList) || (list.kind === 'stale' && staleList),
              },
            ]"
            data-services-work
          >
            <div class="svc__list">
              <ServiceTable
                v-if="list.kind !== 'empty'"
                ref="table"
                :services="listServices"
                :selected-key="selectedKey"
                :controls-for="rights.canAct.value ? controlsFor : readOnlyControls"
                :recreate-for="recreateFor"
                @open="openDetail"
                @gesture="lifecycle.request"
                @recreate="recreation.request"
              />
              <EmptyState
                v-else
                :title="t('services.empty')"
                :text="t('services.emptyText')"
                heading="h2"
                data-services-empty
              >
                <template v-if="door.kind !== 'hidden'" #action>
                  <DeployButton
                    :door="door"
                    :rights-reason-id="rightsNotice ? rights.reasonId : undefined"
                    @click="openDeploy"
                  />
                </template>
              </EmptyState>
            </div>
            <div v-if="opened && server" class="svc__detail">
              <ServiceDetail
                :key="selectedKey ?? ''"
                :server-id="server.id"
                :opened="opened"
                :gate="rights.gate.value"
                :reason-id="rights.reasonId"
                :connected="isConnected"
                :engine-ready="engineReady"
                :focus-title="openedByGesture"
                :tab="tab"
                :last-contact-at="lastContactAt"
                :game-settings="rights.gameSettings.value"
                :service-delete="rights.serviceDelete.value"
                :service-backups="rights.serviceBackups.value"
                :game-console="rights.gameConsole.value"
                @update:tab="setTab"
                @back="closeDetail"
                @open-other="openDetail"
                @retry-rights="rights.retry()"
                @decide="decide"
                @gesture="lifecycle.request"
                @delete="removal.request"
                @recreate="recreation.request"
                @add-server="goCatalogue"
              />
            </div>
          </div>
        </template>

        <EmptyState
          v-else-if="list.kind === 'empty' && !degraded"
          :title="t('services.empty')"
          :text="t('services.emptyText')"
          heading="h2"
          data-services-empty
        >
          <template v-if="door.kind !== 'hidden'" #action>
            <DeployButton
              :door="door"
              :rights-reason-id="rightsNotice ? rights.reasonId : undefined"
              @click="openDeploy"
            />
          </template>
        </EmptyState>

        <UnreadableNote :count="entry?.unreadable ?? 0" />
      </template>
    </template>

    <ServiceLifecycleDialog
      v-if="server && lifecycle.pending.value"
      :open="lifecycle.open.value && !lifecycle.sequenceOpen.value"
      :server-id="server.id"
      :gesture="lifecycle.pending.value.gesture"
      :service="lifecycle.pending.value.service"
      :current="lifecycle.current.value"
      :game="lifecycle.pending.value.game"
      :locked="lifecycleLocked"
      :perform="lifecycle.perform"
      @close="closeLifecycle"
    />

    <GameSequenceDialog
      v-if="server && lifecycle.sequence.value"
      :open="lifecycle.sequenceOpen.value && decidingId === null"
      :sequence="lifecycle.sequence.value"
      :operation="lifecycle.sequenceOperation.value"
      :ended="lifecycle.sequenceEnded.value"
      @close="lifecycle.closeSequence"
      @decide="decideSequence"
    />

    <DeleteServiceDialog
      v-if="server && removal.target.value"
      :open="removal.phase.value === 'confirm'"
      :server-id="server.id"
      :service="removal.target.value"
      :current="removal.current.value"
      :locked="removalLocked"
      :engine-ready="engineReady"
      :preview="removal.preview.value"
      :perform="removal.perform"
      @close="closeRemoval"
      @retry="removal.loadPreview"
    />

    <DeleteProgressDialog
      v-if="server && removal.launch.value"
      :open="removal.phase.value === 'progress'"
      :server-id="server.id"
      :launch="removal.launch.value"
      :operation="removal.operation.value"
      :ended="removal.ended.value"
      :perform-cancel="removal.performCancel"
      @close="closeRemovalProgress"
    />

    <RecreateServiceDialog
      v-if="server && recreation.target.value"
      :open="recreation.phase.value === 'confirm'"
      :server-id="server.id"
      :service="recreation.target.value"
      :current="recreation.current.value"
      :read="recreation.read.value"
      :game="recreation.game.value"
      :players="recreation.players.value"
      :backup-available="recreateBackupAvailable"
      :self="server.username ?? null"
      :perform="recreation.perform"
      @backup="backupBeforeRecreate"
      @close="closeRecreation(false)"
      @retry="recreation.load"
    />

    <RecreateProgress
      v-if="server && recreation.launch.value"
      :open="recreation.phase.value === 'progress'"
      :launch="recreation.launch.value"
      :operation="recreation.operation.value"
      :ended="recreation.ended.value"
      @close="closeRecreation(true)"
    />

    <OperationDecisionDialog
      v-if="server"
      :open="deciding !== null"
      :server-id="server.id"
      :tracked="deciding"
      :game-name="decidingGameName"
      @close="closeDecision"
    />
  </div>
</template>

<style scoped>
.svc {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

/* C5 : le bandeau de raison est une colonne de lecture bornée (`--panel-max`), aligné à gauche, pas toute la page à 2 560. */
.svc__rights {
  align-self: flex-start;
  width: 100%;
  max-width: var(--panel-max);
}

.svc__bar {
  display: flex;
  justify-content: flex-end;
}

.svc__link {
  color: var(--ac);
  text-decoration: underline;
}

.svc__skeleton {
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-card);
  background: var(--card);
  box-shadow: var(--card-edge);
}

.svc__skeleton-row {
  display: grid;
  grid-template-columns: var(--svc-columns);
  align-items: center;
  gap: var(--space-3);
  height: var(--row-service);
  padding: 0 var(--space-4);
  border-bottom: var(--border-width) solid var(--bd);
}

.svc__stamp {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  color: var(--tx-secondary);
}

/* La liste et le détail à côté (HRT-63) : sous 960 px de zone le détail REMPLACE la liste ; au-dessus, la liste passe
   en volet compact et le détail, borné par `--detail-max`, prend le reste. Une seule barre de défilement par volet. */
.svc__work {
  display: flex;
  flex: 1 1 0;
  gap: var(--space-4);
  min-height: 0;
  min-width: 0;
  container: svcwork / inline-size;
}

.svc__list {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.svc__work--open .svc__list {
  flex: 0 1 var(--list-compact-width);
  min-width: 0;
}

.svc__detail {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  max-width: var(--detail-max);
}

.svc__work--grey {
  filter: grayscale(var(--grayscale-stale));
  opacity: var(--opacity-stale);
}

/* Un service ouvert passe le détail en pleine largeur, sur tous les onglets (vue d'ensemble, réglages, mods, console,
   sauvegardes) : même en-tête, même largeur. « Retour à la liste » ramène la liste (design 16.1, HRT-98). */
.svc__work--open .svc__list {
  display: none;
}

.svc__work--open .svc__detail {
  max-width: none;
}

/* Les journaux ont besoin de la largeur : la liste est masquée, « Retour à la liste » la ramène (design, écran D). */
.svc__work--logs .svc__list {
  display: none;
}

.svc__work--logs {
  flex: none;
  height: calc(100vh - var(--log-chrome));
  min-height: var(--log-min-height);
}

.svc__work--logs .svc__detail {
  max-width: none;
}

@container svcwork (max-width: 959px) {
  .svc__work--open .svc__list {
    display: none;
  }

  .svc__work--open .svc__detail {
    max-width: none;
  }
}
</style>
