import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { afterEach, describe, expect, it } from "vitest";
import { TauriLinkBridge } from "./tauri";

// « Recréer le service » (HRT-306) : le pont RÉEL contre l'IPC simulé de Tauri. Deux commandes typées (`service_drift_read`,
// `service_recreate`) ; la coquille Rust construit la requête et lit la réponse par son code (tests de
// `service_ops/recreate.rs`), le pont ne fait que convertir. La révision et l'écart que le dialogue a montrés partent TELS
// QUELS : le pont n'en relit aucun.
type Call = { cmd: string; args: Record<string, unknown> };

function ipc(handler: (cmd: string, args: Record<string, unknown>) => unknown) {
  const calls: Call[] = [];
  mockIPC((cmd, args) => {
    const payload = (args ?? {}) as Record<string, unknown>;
    calls.push({ cmd, args: payload });
    return handler(cmd, payload);
  });
  return calls;
}

afterEach(() => clearMocks());

describe("le pont réel, recréer un service", () => {
  it("lit l'écart : la clé seule part, la forme et le détail sont convertis, un champ inconnu est écarté", async () => {
    const calls = ipc(() => ({
      kind: "read",
      rev: 3,
      drift: "modified_outside",
      driftDetail: {
        fields: ["memory", "unknown", "cpu"],
        memory: { observed: 17179869184, described: 12884901888 },
        cpu: null,
      },
    }));
    const read = await new TauriLinkBridge().readServiceDrift("forge", "h_web");
    expect(calls).toEqual([
      { cmd: "service_drift_read", args: { serverId: "forge", key: "h_web" } },
    ]);
    expect(read).toEqual({
      kind: "read",
      rev: 3,
      drift: "modified_outside",
      detail: {
        fields: ["memory", "cpu"],
        memory: { observed: 17179869184, described: 12884901888 },
        cpu: null,
      },
    });
  });

  it("une forme d'écart inconnue se lit « aucun écart », jamais un écart inventé", async () => {
    ipc(() => ({ kind: "read", rev: 1, drift: "unknown", driftDetail: null }));
    const read = await new TauriLinkBridge().readServiceDrift("forge", "h_web");
    expect(read).toMatchObject({ kind: "read", drift: "none", detail: null });
  });

  it("recrée : la révision et l'écart du dialogue partent tels quels, avec le mot de passe, jamais relus", async () => {
    const calls = ipc(() => ({ kind: "started", opId: "01OP" }));
    const outcome = await new TauriLinkBridge().recreateService(
      "forge",
      "h_web",
      7,
      "container_missing",
      "mot-de-passe",
    );
    expect(calls).toEqual([
      {
        cmd: "service_recreate",
        args: {
          serverId: "forge",
          key: "h_web",
          baseRev: 7,
          seenDrift: "container_missing",
          adminPassword: "mot-de-passe",
        },
      },
    ]);
    expect(outcome).toEqual({ kind: "started", opId: "01OP" });
  });

  it("rend « rien à faire » et les refus par leur code", async () => {
    ipc(() => ({ kind: "nothing_to_do" }));
    expect(
      await new TauriLinkBridge().recreateService("forge", "h_web", 1, "modified_outside", null),
    ).toEqual({ kind: "nothing_to_do" });
    ipc(() => ({ kind: "refused", refusal: { kind: "drift_changed" } }));
    expect(
      await new TauriLinkBridge().recreateService("forge", "h_web", 1, "modified_outside", null),
    ).toEqual({ kind: "refused", refusal: { kind: "drift_changed" } });
  });
});
