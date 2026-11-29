import { computed, ref, watch } from "vue";
import { useOperationFollow } from "@/composables/useOperationFollow";
import type { ActReport } from "@/composables/useReauth";
import { useServerAction } from "@/composables/useServerAction";
import { logUiError } from "@/errors/report";
import { t } from "@/i18n";
import {
  type DriftDetail,
  type DriftKind,
  failureOf,
  type GameView,
  getLinkBridge,
  type PlayersView,
  type ServiceInfo,
  type ServiceOperation,
} from "@/link";
import { noteRecreation, recreationOf } from "@/serviceOps/recreations";
import { declaredDrift } from "@/services/drift";
import { useServiceRightsStore } from "@/stores/serviceRights";
import { useToastsStore } from "@/stores/toasts";

/** Ce que la lecture du dialogue a donné : l'écart frais, rien à recréer, ou pourquoi on ne peut pas le dire. */
export type DriftState =
  | { kind: "loading" }
  | {
      kind: "ready";
      rev: number;
      drift: Exclude<DriftKind, "none">;
      detail: DriftDetail | null;
    }
  /** L'écart a disparu (un autre compte a recréé le service) : « Rien à recréer ». */
  | { kind: "nothing" }
  | { kind: "gone" }
  | { kind: "failed" };

/** La recréation lancée, telle que la vue de suivi la suit. */
export interface RecreateLaunch {
  /** `null` : le lien est tombé avant la réponse, le résultat n'est pas connu. */
  operationId: string | null;
  name: string;
  /** Le service tournait : il est arrêté puis relancé. */
  running: boolean;
  unknown: boolean;
}

const OPTIONS = {
  unknownMessage: "drift.progress.unknownNow",
  forbiddenMessage: "rights.lost",
  passwordMissingIsRefusal: true,
} as const;

/**
 * Le parcours « Recréer le service » (HRT-308, `BR-EDIT-040` à `BR-EDIT-045`), tenu par la page :
 *
 * - « Recréer le service » (bandeau, menu de la ligne, message des réglages) ouvre le dialogue et LIT l'écart frais
 *   (révision, forme, champs) : c'est ce que l'utilisateur voit, et ce que la confirmation envoie (jamais relu) ;
 * - la confirmation est un acte jamais couvert par l'élévation : le mot de passe est demandé à chaque fois ;
 * - un refus « l'écart ou la description a changé » relit et réaffiche le dialogue ; « rien à recréer » le dit ;
 * - l'agent répond « accepté » : le dialogue devient la vue de suivi qui suit l'opération (HRT-84) ; à la réussite le
 *   bandeau et les repères disparaissent avec la liste, et `onDone` rend la main (les réglages gardent leur saisie).
 *
 * Le service visé est suivi par sa CLÉ dans la liste vivante.
 */
export function useServiceRecreate(
  serverId: () => string,
  services: () => readonly ServiceInfo[],
  options: { self?: () => string | null; onDone?: (service: ServiceInfo) => void } = {},
) {
  const toasts = useToastsStore();
  const action = useServerAction(serverId);
  const target = ref<ServiceInfo | null>(null);
  const phase = ref<"closed" | "confirm" | "progress">("closed");
  const read = ref<DriftState>({ kind: "loading" });
  /** Ce que l'agent dit du jeu (joueurs et monde) ; `null` : pas un serveur de jeu, ou pas lu. */
  const game = ref<GameView | null>(null);
  /** Les joueurs connectés au moment de l'ouverture (une lecture, jamais relue) ; `null` : pas lus, la phrase est dite sans noms. */
  const players = ref<PlayersView | null>(null);
  const launch = ref<RecreateLaunch | null>(null);
  const ended = ref<ServiceOperation | null>(null);
  let reading = 0;

  const current = computed<ServiceInfo | null>(() =>
    target.value ? (services().find((service) => service.key === target.value?.key) ?? null) : null,
  );

  async function loadGame(service: ServiceInfo, mine: number): Promise<void> {
    try {
      const outcome = await getLinkBridge().readGameView(serverId(), service.key);
      if (mine !== reading) return;
      game.value = outcome.kind === "found" ? outcome.view : null;
    } catch (error) {
      if (mine !== reading) return;
      game.value = null;
      if (!failureOf(error)) logUiError(error, "serviceRecreate:game");
    }
  }

  async function loadPlayers(service: ServiceInfo, mine: number): Promise<void> {
    if (service.state !== "running" && service.state !== "restart_loop") return;
    try {
      const outcome = await getLinkBridge().readPlayers(serverId(), service.key);
      if (mine !== reading) return;
      players.value = outcome.kind === "ready" ? outcome.view : null;
    } catch (error) {
      if (mine !== reading) return;
      players.value = null;
      if (!failureOf(error)) logUiError(error, "serviceRecreate:players");
    }
  }

  async function load(): Promise<void> {
    const service = target.value;
    if (!service) return;
    const mine = ++reading;
    read.value = { kind: "loading" };
    void loadGame(service, mine);
    void loadPlayers(service, mine);
    try {
      const outcome = await getLinkBridge().readServiceDrift(serverId(), service.key);
      if (mine !== reading) return;
      if (outcome.kind === "read") {
        const drift = declaredDrift(outcome.drift);
        read.value = drift
          ? { kind: "ready", rev: outcome.rev, drift, detail: outcome.detail }
          : { kind: "nothing" };
      } else if (outcome.kind === "gone") {
        read.value = { kind: "gone" };
      } else {
        read.value = { kind: "failed" };
      }
    } catch (error) {
      if (mine !== reading) return;
      const failure = failureOf(error);
      if (failure?.kind === "missing_services_right") {
        toasts.push({ kind: "error", message: t("rights.lost") });
        void useServiceRightsStore().noteRefusal(serverId());
        reset();
        return;
      }
      if (!failure) logUiError(error, "serviceRecreate:read");
      read.value = { kind: "failed" };
    }
  }

  function request(service: ServiceInfo): void {
    if (phase.value !== "closed") return;
    target.value = service;
    launch.value = null;
    ended.value = null;
    game.value = null;
    players.value = null;
    phase.value = "confirm";
    void load();
  }

  function reset(): void {
    reading += 1;
    phase.value = "closed";
  }

  /** « Annuler » : ne change rien et n'envoie rien. */
  function closeConfirm(): void {
    if (phase.value === "confirm") reset();
  }

  /** Lance l'acte (appelé par le dialogue, avec le mot de passe saisi) : jamais rejoué. */
  async function perform(adminPassword: string | null): Promise<ActReport> {
    const service = target.value;
    const seen = read.value;
    if (!service || seen.kind !== "ready" || phase.value !== "confirm") return { kind: "failed" };
    const id = serverId();
    // La révision et l'écart sont ceux que le dialogue a MONTRÉS : jamais relus ici.
    const result = await action.run(
      () => getLinkBridge().recreateService(id, service.key, seen.rev, seen.drift, adminPassword),
      OPTIONS,
    );
    if (!result) {
      if (action.passwordMissing.value) {
        return { kind: "refused", refusal: { kind: "password_required" } };
      }
      return action.failedReport();
    }
    const running = service.state === "running" || service.state === "restart_loop";
    if (result.kind === "unknown") {
      launch.value = { operationId: null, name: service.name, running, unknown: true };
      phase.value = "progress";
      return { kind: "unknown" };
    }
    if (result.kind === "started") {
      noteRecreation(result.opId, running);
      follow.begin(result.opId);
      launch.value = { operationId: result.opId, name: service.name, running, unknown: false };
      ended.value = null;
      phase.value = "progress";
      return { kind: "done" };
    }
    if (result.kind === "nothing_to_do") {
      // L'écart a disparu entre-temps : rien n'est fait, le dialogue le dit (BR-EDIT-045).
      // Pas un refus : « Rien à recréer » est dit par le dialogue, qui reste ouvert sans message d'erreur.
      read.value = { kind: "nothing" };
      return { kind: "refused", refusal: { kind: "nothing_to_do" } };
    }
    const refusal = result.refusal;
    if (refusal.kind === "conflict" || refusal.kind === "drift_changed") {
      // Ce que le dialogue montrait n'est plus vrai : relire et réafficher.
      void load();
    }
    if (refusal.kind === "gone") {
      toasts.push({ kind: "error", message: t("drift.refusedGone") });
      return { kind: "done" };
    }
    return { kind: "refused", refusal };
  }

  // ── Le suivi ─────────────────────────────────────────────────────────────────────────────────

  const follow = useOperationFollow(serverId, () => launch.value?.operationId ?? null);
  const operation = follow.operation;
  const finished = follow.finished;

  // La fenêtre de suivi dit l'issue elle-même (réussite comprise) : aucune notification en plus, sinon le même message
  // paraîtrait deux fois. Fermée avant la fin, l'issue est annoncée comme les autres (`release`), avec le texte de la spec.
  watch(finished, (done) => {
    const shown = launch.value;
    if (!done || !shown) return;
    ended.value = done.operation;
    if (done.operation.status === "succeeded") {
      const service = target.value;
      if (service) options.onDone?.(service);
    }
  });

  /**
   * « Voir » dans « Opérations en cours » : une recréation lancée d'ici et encore en cours rouvre sa progression.
   * Rend `false` si l'opération n'en est pas une (ou si une fenêtre de recréation est déjà ouverte).
   */
  function resume(service: ServiceInfo, shown: ServiceOperation): boolean {
    const known = recreationOf(shown.id);
    if (!known || phase.value !== "closed") return false;
    target.value = service;
    launch.value = {
      operationId: shown.id,
      name: service.name,
      running: known.running,
      unknown: false,
    };
    ended.value = null;
    follow.begin(shown.id);
    phase.value = "progress";
    return true;
  }

  /** « Fermer » : l'issue est dite ; ou la recréation continue en arrière-plan. */
  function closeProgress(): void {
    if (ended.value) follow.settle();
    else follow.release();
    reset();
  }

  return {
    target,
    phase,
    read,
    game,
    players,
    launch,
    ended,
    current,
    operation,
    busy: action.busy,
    request,
    load,
    closeConfirm,
    perform,
    resume,
    closeProgress,
  };
}

export type ServiceRecreateFlow = ReturnType<typeof useServiceRecreate>;
