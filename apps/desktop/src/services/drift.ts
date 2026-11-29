import { safeText } from "@/audit/text";
import type { ProgressStep } from "@/components/molecules/ProgressSteps.vue";
import { type MessageKey, t } from "@/i18n";
import type {
  DriftDetail,
  DriftField,
  DriftKind,
  PlayersView,
  ServiceInfo,
  ServiceOperation,
} from "@/link";
import { launchedBy, stepName } from "@/serviceOps/messages";
import { busyText, type PilotLock } from "@/services/pilot";
import { canAct, type RightsGate } from "@/services/rights";

/**
 * L'écart d'un service avec sa description et « Recréer le service » (HRT-307, HRT-308, HRT-311, `BR-EDIT-038` à
 * `BR-EDIT-045`) : des fonctions pures, sans E/S. L'agent calcule l'écart et envoie des CODES et deux valeurs
 * numériques (mémoire, processeur) ; ceci les met en mots. Le client ne calcule jamais un écart, ne devine rien :
 * un agent plus ancien n'envoie ni détail ni valeurs, le nom de l'écart est alors dit seul, sans « undefined ».
 */

/** Un service dont l'agent a dit qu'il diffère de sa description. Un service adopté n'en porte jamais (`BR-EDIT-038`). */
export function hasDrift(
  service: Pick<ServiceInfo, "drift" | "adopted">,
): service is Pick<ServiceInfo, "drift" | "adopted"> & { drift: Exclude<DriftKind, "none"> } {
  return service.drift !== "none" && service.adopted === null;
}

const FIELD_KEYS: Record<DriftField, MessageKey> = {
  memory: "drift.field.memory",
  cpu: "drift.field.cpu",
  ports: "drift.field.ports",
  image: "drift.field.image",
  mounts: "drift.field.mounts",
  restart: "drift.field.restart",
  identity: "drift.field.identity",
};

/** Les noms des champs qui diffèrent, en mots simples, dans l'ordre de l'agent (`BR-EDIT-039`). */
export function driftFields(detail: DriftDetail | null): string[] {
  return (detail?.fields ?? []).map((field) => t(FIELD_KEYS[field]));
}

/** « {a}, {b} et {c} » : une liste de mots dite en phrase. */
export function joinWords(words: readonly string[]): string {
  if (words.length <= 1) return words[0] ?? "";
  return t("drift.join", { list: words.slice(0, -1).join(", "), last: words.at(-1) ?? "" });
}

/** Le sous-repère de la ligne : deux champs puis « et {n} autre(s) » (`BR-EDIT-039`). `""` : rien à dire. */
export function listSummary(detail: DriftDetail | null): string {
  const words = driftFields(detail);
  if (words.length <= 2) return joinWords(words);
  return t("drift.more", { list: words.slice(0, 2).join(", "), n: words.length - 2 });
}

const GIB = 1024 ** 3;
const MIB = 1024 ** 2;

/** Un nombre à une décimale au plus, virgule française, sans zéro inutile. */
function decimal(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return String(rounded).replace(".", ",");
}

/** « 12 Go », « 1,5 Go », « 512 Mo » ; `null` : « sans limite ». */
export function formatMemory(bytes: number | null): string {
  if (bytes === null) return t("drift.noLimit");
  if (bytes >= GIB) return t("drift.gigabytes", { n: decimal(bytes / GIB) });
  return t("drift.megabytes", { n: decimal(bytes / MIB) });
}

/** « 4 », « 2,5 » (processeurs entiers ou fractions) ; `null` : « sans limite ». */
export function formatCpu(millis: number | null): string {
  if (millis === null) return t("drift.noLimit");
  return decimal(millis / 1000);
}

/** « mémoire (16 Go sur le serveur, 12 Go dans Hearth) » ; rien sans les valeurs (agent plus ancien). */
function valuesText(
  key: "drift.memoryValues" | "drift.cpuValues",
  pair: { observed: number | null; described: number | null } | null,
  format: (value: number | null) => string,
): string | null {
  if (!pair) return null;
  return t(key, { observed: format(pair.observed), described: format(pair.described) });
}

/**
 * « Ce qui diffère » du bandeau : chaque champ en mots, la mémoire et le processeur avec leurs deux valeurs quand
 * l'agent les donne (`BR-EDIT-039`). Jamais une valeur pour un autre champ.
 */
export function differsList(detail: DriftDetail | null): string[] {
  if (!detail) return [];
  return detail.fields.map((field) => {
    if (field === "memory") {
      return valuesText("drift.memoryValues", detail.memory, formatMemory) ?? t(FIELD_KEYS[field]);
    }
    if (field === "cpu") {
      return valuesText("drift.cpuValues", detail.cpu, formatCpu) ?? t(FIELD_KEYS[field]);
    }
    return t(FIELD_KEYS[field]);
  });
}

/** Les lignes de « Ce qui change » du dialogue, une par champ (`BR-EDIT-041`). */
export function changeRows(detail: DriftDetail | null): string[] {
  if (!detail) return [];
  return detail.fields.map((field) => {
    switch (field) {
      case "memory":
        return detail.memory
          ? t("drift.change.memory", {
              observed: formatMemory(detail.memory.observed),
              described: formatMemory(detail.memory.described),
            })
          : t("drift.change.memoryBare");
      case "cpu":
        return detail.cpu
          ? t("drift.change.cpu", {
              observed: formatCpu(detail.cpu.observed),
              described: formatCpu(detail.cpu.described),
            })
          : t("drift.change.cpuBare");
      case "ports":
        return t("drift.change.ports");
      case "image":
        return t("drift.change.image");
      case "mounts":
        return t("drift.change.mounts");
      case "restart":
        return t("drift.change.restart");
      default:
        return t("drift.change.identity");
    }
  });
}

/** Ce champ diffère-t-il (l'agent le dit dans le détail) ? */
export function hasField(detail: DriftDetail | null, field: DriftField): boolean {
  return detail?.fields.includes(field) ?? false;
}

const NAMES_SHOWN = 5;

/**
 * Les pseudos des joueurs connectés pour la phrase du dialogue : au plus cinq, puis « et {n} autres » (les pseudos
 * cachés ou au-delà de la lecture comptent). `null` : pas de liste sûre (lecture absente, état autre que `ok`, personne
 * de connecté, aucun pseudo montrable), la phrase se dit alors sans noms.
 */
export function playerNames(view: PlayersView | null): string | null {
  if (!view || view.state !== "ok" || view.names.length === 0) return null;
  const names = view.names.map((name) => safeText(name));
  const list = names.slice(0, NAMES_SHOWN).join(", ");
  const extra = Math.max(0, names.length - NAMES_SHOWN) + view.hiddenNames + view.moreNames;
  if (extra === 0) return list;
  return extra === 1
    ? t("drift.dialog.namesMoreOne", { list })
    : t("drift.dialog.namesMore", { list, n: extra });
}

/** Le repère de la ligne : « Modifié hors de Hearth » ou « Conteneur absent ». */
export function driftLabel(kind: Exclude<DriftKind, "none">): string {
  return t(kind === "modified_outside" ? "drift.modified" : "drift.missing");
}

/** Ce que le geste « Recréer le service » est pour ce service : proposé ou non, actif ou non, et pourquoi. */
export interface RecreateAvailability {
  disabled: boolean;
  /** La raison écrite quand le geste est inactif (hors droit : `ServiceRightReason` le dit une fois). */
  reason: string | null;
  /** Qui tient le service, « Lancée par {compte}. ». */
  by: string | null;
}

/**
 * Le geste « Recréer le service » (`BR-EDIT-040`, `BR-EDIT-045`) : proposé seulement pour un service créé par Hearth
 * avec un écart ; inactif avec sa raison quand le lien n'est pas connecté (géré par `needs-link`), le droit manque,
 * une action tient le service ou le moteur n'est pas prêt. `null` : pas de geste.
 */
export function recreateOf(input: {
  service: ServiceInfo;
  gate: RightsGate;
  lock: PilotLock;
  engineReady: boolean;
}): RecreateAvailability | null {
  const { service, gate, lock, engineReady } = input;
  if (!hasDrift(service)) return null;
  if (lock.locked) return { disabled: true, reason: busyText(lock), by: lock.by };
  if (!canAct(gate)) return { disabled: true, reason: rightsReason(gate), by: null };
  if (!engineReady) return { disabled: true, reason: t("lifecycle.engineNotReady"), by: null };
  return { disabled: false, reason: null, by: null };
}

function rightsReason(gate: RightsGate): string | null {
  switch (gate.kind) {
    case "denied":
      return t("rights.reason");
    case "old-agent":
      return t("rights.oldAgent");
    case "failed":
      return t("rights.readFailed");
    default:
      return null;
  }
}

// ── Le dialogue et la progression ───────────────────────────────────────────────────────────────────

/** Un refus de l'agent mis en phrase (rien n'a été modifié). `undefined` : le texte du socle s'applique. */
export function refusalText(
  refusal: { kind: string; by?: string | null },
  self: string | null = null,
): string | undefined {
  switch (refusal.kind) {
    case "service_busy":
      return `${t("serviceOps.busy")}${refusal.by ? ` ${launchedBy(refusal.by, self) ?? ""}` : ""}`.trim();
    case "not_updatable":
      return t("lifecycle.notDrivable");
    case "engine_unavailable":
      return t("drift.refusedEngine");
    case "conflict":
    case "drift_changed":
      return t("drift.refusedChanged");
    case "gone":
      return t("drift.refusedGone");
    case "other":
      return t("drift.refusedOther");
    default:
      return undefined;
  }
}

/** Le dialogue a besoin d'un écart réel pour la forme qu'il a lue. */
export function declaredDrift(kind: DriftKind): Exclude<DriftKind, "none"> | null {
  return kind === "none" ? null : kind;
}

/**
 * Les étapes de la recréation telles que l'agent les ouvre (vérification, enregistrement du monde, arrêt, création,
 * démarrage) : jamais un plan inventé. Une étape que ce client ne connaît pas est écartée. Avant la première annonce,
 * « Vérification » est l'étape en cours.
 */
export function recreateSteps(operation: ServiceOperation | null): ProgressStep[] {
  const codes: string[] = [];
  for (const line of operation?.steps ?? []) if (!codes.includes(line.step)) codes.push(line.step);
  if (operation?.step && !codes.includes(operation.step)) codes.push(operation.step);
  if (codes.length === 0) codes.push("check");
  const current = operation?.step ?? codes.at(-1) ?? "check";
  const known = codes.filter((code) => stepName(code) !== null);
  const index = Math.max(0, known.indexOf(current));
  return known.map((code, position): ProgressStep => {
    const state = position < index ? "done" : position === index ? "now" : "later";
    return { key: code, label: stepName(code) ?? code, state };
  });
}
