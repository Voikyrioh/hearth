import type {
  DriftReadOutcome as BoundRead,
  RecreateOutcome as BoundRecreate,
  DriftDetailDto,
  DriftKindDto,
} from "@/bindings";
import type { AdminActKind } from "./reauth";

/**
 * « Recréer le service » (HRT-306, `BR-EDIT-038` à `BR-EDIT-045`) : types de l'interface et conversions depuis les
 * types générés (`bindings.ts`). L'écart d'un service : sa forme, les champs qui diffèrent et, pour la mémoire et le
 * processeur seulement, la valeur observée et la valeur enregistrée. Jamais une variable, une commande ni un secret.
 * Une valeur que ce client ne connaît pas est ignorée, jamais lue comme un écart.
 */

/** Recréer est la modification d'un service : un acte confirmé, JAMAIS couvert par l'élévation (`BR-EDIT-045`). */
export const RECREATE_ACT_KIND: AdminActKind = "service_update";

/** La forme de l'écart. `none` : aucun (ou une forme inconnue de ce client). */
export type DriftKind = "none" | "modified_outside" | "container_missing";

/** Un champ qui diffère, dans l'ordre de `BR-EDIT-039`. */
export type DriftField = "memory" | "cpu" | "ports" | "image" | "mounts" | "restart" | "identity";

/** La valeur observée et la valeur enregistrée (mémoire en octets, processeur en millièmes) ; `null` : aucune limite. */
export interface LimitPair {
  observed: number | null;
  described: number | null;
}

export interface DriftDetail {
  fields: DriftField[];
  memory: LimitPair | null;
  cpu: LimitPair | null;
}

const KNOWN_FIELDS: readonly string[] = [
  "memory",
  "cpu",
  "ports",
  "image",
  "mounts",
  "restart",
  "identity",
];

export function toDriftKind(dto: DriftKindDto | null | undefined): DriftKind {
  return dto === "modified_outside" || dto === "container_missing" ? dto : "none";
}

export function toDriftDetail(dto: DriftDetailDto | null | undefined): DriftDetail | null {
  if (!dto) return null;
  return {
    fields: dto.fields.filter((field): field is DriftField => KNOWN_FIELDS.includes(field)),
    memory: dto.memory ? { ...dto.memory } : null,
    cpu: dto.cpu ? { ...dto.cpu } : null,
  };
}

/** L'écart frais d'un service : sa révision, sa forme, son détail. */
export type DriftRead =
  | { kind: "read"; rev: number; drift: DriftKind; detail: DriftDetail | null }
  | { kind: "gone" }
  | { kind: "engine_unavailable" };

export function toDriftRead(dto: BoundRead): DriftRead {
  if (dto.kind === "read") {
    return {
      kind: "read",
      rev: dto.rev,
      drift: toDriftKind(dto.drift),
      detail: toDriftDetail(dto.driftDetail),
    };
  }
  return dto;
}

/** Pourquoi l'agent a refusé la recréation (rien n'a été modifié) : des CODES, jamais un texte. */
export type RecreateRefusal = Extract<BoundRecreate, { kind: "refused" }>["refusal"];

/** Ce que l'envoi a donné : démarrée, rien à faire, refusée, ou résultat inconnu (jamais rejoué). */
export type RecreateOutcome = BoundRecreate;

export function toRecreateOutcome(dto: BoundRecreate): RecreateOutcome {
  return dto;
}
