import type { ServiceDto } from "@/bindings";
import type { CancelOutcome } from "./deploy";
import { toOperation } from "./serviceOps";
import {
  type DriftRead,
  type RecreateOutcome,
  toDriftDetail,
  toDriftKind,
} from "./serviceRecreate";
import type { SimulatedServiceOps } from "./simulated-service-ops";
import type { SimulatedServices } from "./simulated-services";

/**
 * « Recréer le service » du pont SIMULÉ (navigateur de développement, Vitest, Playwright) : un petit agent qui juge
 * une demande COMME LE VRAI (`PUT /services/{key}/spec` avec un changement vide, `application/service_update.rs`) :
 * service inconnu ou adopté, action en cours, état qui ne se modifie pas, révision périmée, écart disparu (« rien à
 * recréer »), écart différent de celui que le dialogue a montré. La lecture (`read`) rend la révision et l'écart du
 * service simulé, que l'appelant pose par `services.upsert(..., { drift, driftDetail })`. La suite de l'opération
 * (étapes, issue) est PILOTÉE par l'appelant : `toStep`, `succeed`, `fail` ; rien n'avance seul. À la réussite, le
 * service n'a plus d'écart : il tourne s'il tournait, il reste arrêté sinon (un conteneur absent est recréé arrêté,
 * `BR-EDIT-015`). Jamais livré (derrière `import.meta.env.DEV`).
 */

/** Les états où une modification est possible (`updatable` de l'agent, BR-EDIT-003). */
const UPDATABLE: readonly ServiceDto["state"][] = ["running", "stopped", "error", "restart_loop"];

/** Les étapes d'une recréation sans récupération d'image (BR-EDIT-018). */
export const SIM_RECREATE_STEPS = ["check", "stop_old", "create_new", "start_new"] as const;
export type SimRecreateStep = (typeof SIM_RECREATE_STEPS)[number];

interface Held {
  operationId: string;
  key: string;
  /** Le service tournait avant : il est relancé à la fin. */
  running: boolean;
}

export class SimulatedRecreates {
  private readonly revisions = new Map<string, number>();
  private readonly held = new Map<string, Map<string, Held>>();
  /** Les lectures reçues, dans l'ordre. */
  readonly reads: { serverId: string; key: string }[] = [];
  /** Les recréations reçues, dans l'ordre (jamais de mot de passe). */
  readonly received: {
    serverId: string;
    key: string;
    baseRev: number;
    seen: "modified_outside" | "container_missing";
  }[] = [];
  /** `true` : la lecture échoue (lien sans réponse), pour un test. */
  failRead = false;

  constructor(
    private readonly services: SimulatedServices,
    private readonly ops: SimulatedServiceOps,
  ) {}

  /** La révision courante de la description d'un service (1 par défaut). */
  setRev(serverId: string, key: string, rev: number): void {
    this.revisions.set(`${serverId}/${key}`, rev);
  }

  private revOf(serverId: string, key: string): number {
    return this.revisions.get(`${serverId}/${key}`) ?? 1;
  }

  /** `GET /services/{key}/spec`, réduit à la révision et à l'écart. */
  read(serverId: string, key: string): DriftRead {
    this.reads.push({ serverId, key });
    const engine = this.services.engineState(serverId);
    if (engine !== null && engine !== "ready") return { kind: "engine_unavailable" };
    const found = this.services.find(serverId, key);
    if (!found || found.adopted !== null || found.origin !== "hearth") return { kind: "gone" };
    return {
      kind: "read",
      rev: this.revOf(serverId, key),
      drift: toDriftKind(found.drift),
      detail: toDriftDetail(found.driftDetail),
    };
  }

  /** Juge et accepte une demande, ou la refuse. Le droit, la confirmation et le moteur sont jugés par l'appelant. */
  accept(
    serverId: string,
    key: string,
    baseRev: number,
    seen: "modified_outside" | "container_missing",
    by: string,
  ): RecreateOutcome {
    const refuse = (refusal: Extract<RecreateOutcome, { kind: "refused" }>["refusal"]) =>
      ({ kind: "refused", refusal }) as const;
    const found = this.services.find(serverId, key);
    if (!found || found.adopted !== null || found.origin !== "hearth")
      return refuse({ kind: "gone" });
    if (found.busy) return refuse({ kind: "service_busy", by: found.busy.by });
    if (!UPDATABLE.includes(found.state)) return refuse({ kind: "not_updatable" });
    if (baseRev !== this.revOf(serverId, key)) return refuse({ kind: "conflict" });
    const now = toDriftKind(found.drift);
    // L'écart a disparu entre-temps (un autre compte a recréé le service) : rien à faire, `200 { applied: false }`.
    if (now === "none") return { kind: "nothing_to_do" };
    if (now !== seen) return refuse({ kind: "drift_changed" });
    this.received.push({ serverId, key, baseRev, seen });
    const operation = this.ops.accept(
      serverId,
      { key, kind: "update", step: null, steps: [], cancellable: false },
      by,
    );
    const mine = this.held.get(serverId) ?? new Map<string, Held>();
    mine.set(operation.id, {
      operationId: operation.id,
      key,
      running: found.state === "running" || found.state === "restart_loop",
    });
    this.held.set(serverId, mine);
    return { kind: "started", opId: operation.id };
  }

  // ── La suite de l'opération, pilotée par l'appelant ──────────────────────────────────────────

  private heldOf(serverId: string, opId: string): Held {
    const found = this.held.get(serverId)?.get(opId);
    if (!found) throw new Error(`recréation inconnue : ${opId}`);
    return found;
  }

  private stepsUpTo(held: Held, step: SimRecreateStep, last: "intent" | "done" = "intent") {
    const wanted = SIM_RECREATE_STEPS.filter((name) =>
      name === "stop_old" || name === "start_new" ? held.running : true,
    );
    const index = wanted.indexOf(step);
    return wanted.slice(0, index + 1).map((name, i) => ({
      step: name as string,
      state: i < index ? ("done" as const) : last,
    }));
  }

  /** Passe à une étape ; l'annulation n'est jamais possible ici (aucune image à récupérer). */
  toStep(serverId: string, opId: string, step: SimRecreateStep): void {
    const held = this.heldOf(serverId, opId);
    this.ops.update(serverId, opId, {
      status: "running",
      step,
      steps: this.stepsUpTo(held, step),
      cancellable: false,
    });
  }

  /** La recréation réussit : le service n'a plus d'écart, tourne s'il tournait, reste arrêté sinon. */
  succeed(serverId: string, opId: string): void {
    const held = this.heldOf(serverId, opId);
    const last: SimRecreateStep = held.running ? "start_new" : "create_new";
    this.ops.update(serverId, opId, { steps: this.stepsUpTo(held, last, "done") });
    const found = this.services.find(serverId, held.key);
    this.services.upsert(serverId, {
      key: held.key,
      name: found?.name ?? held.key,
      drift: null,
      driftDetail: null,
      state: held.running ? "running" : "stopped",
      neverStarted: false,
    });
    this.ops.finish(serverId, opId, "succeeded", null);
    this.held.get(serverId)?.delete(opId);
  }

  /** La recréation échoue ; l'ancien conteneur est revenu : le service garde son écart. */
  fail(
    serverId: string,
    opId: string,
    cause: Parameters<SimulatedServiceOps["finish"]>[3] = "engine_refused",
    status: "failed" | "interrupted" = "failed",
  ): void {
    this.heldOf(serverId, opId);
    this.ops.finish(serverId, opId, status, cause);
    this.held.get(serverId)?.delete(opId);
  }

  /** `DELETE /operations/services/{id}` : l'annulation n'existe pas ici (aucune image à récupérer). */
  cancel(serverId: string, opId: string): CancelOutcome {
    const dto = this.ops.of(serverId).find((item) => item.id === opId);
    if (!dto) return { kind: "refused", refusal: { kind: "not_found" } };
    return { kind: "refused", refusal: { kind: "too_late" } };
  }

  /** Les recréations en cours d'un serveur (de quoi vérifier). */
  running(serverId: string): { operationId: string; key: string }[] {
    return [...(this.held.get(serverId)?.values() ?? [])].map((held) => ({
      operationId: held.operationId,
      key: held.key,
    }));
  }

  /** L'opération telle que l'interface la suit (de quoi vérifier). */
  operation(serverId: string, opId: string) {
    const dto = this.ops.of(serverId).find((item) => item.id === opId);
    return dto ? toOperation(dto) : undefined;
  }
}
