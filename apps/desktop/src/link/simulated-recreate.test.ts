import { describe, expect, it } from "vitest";
import { SimulatedLinkBridge } from "./simulated";

// L'agent simulé de « Recréer le service » juge COMME LE VRAI (`PUT /services/{key}/spec`, changement vide) : service
// inconnu ou adopté, action en cours, état, révision périmée, écart disparu, écart différent de celui qui a été vu.
function bridge() {
  const sim = new SimulatedLinkBridge();
  sim.services.seed("forge", [
    { key: "h_web", name: "web", origin: "hearth", drift: "modified_outside" },
    {
      key: "h_gone",
      name: "valheim",
      origin: "hearth",
      state: "stopped",
      drift: "container_missing",
    },
    { key: "h_ok", name: "propre", origin: "hearth" },
    {
      key: "e_old",
      name: "ancien",
      origin: "external",
      adopted: { by: "c", at: "2026-10-13T08:00:00Z" },
    },
  ]);
  return sim;
}

describe("l'agent simulé juge « Recréer le service » comme le vrai", () => {
  it("lit la révision et l'écart ; un service adopté ou inconnu est « disparu »", () => {
    const sim = bridge();
    expect(sim.recreates.read("forge", "h_web")).toMatchObject({
      kind: "read",
      rev: 1,
      drift: "modified_outside",
    });
    expect(sim.recreates.read("forge", "e_old")).toEqual({ kind: "gone" });
    expect(sim.recreates.read("forge", "h_inconnu")).toEqual({ kind: "gone" });
  });

  it("accepte une demande qui correspond à l'écart et à la révision vus", () => {
    const sim = bridge();
    const outcome = sim.recreates.accept("forge", "h_web", 1, "modified_outside", "marie");
    expect(outcome.kind).toBe("started");
    expect(sim.recreates.running("forge")).toHaveLength(1);
  });

  it("refuse une révision périmée, un écart différent, un service tenu ; et ne fait rien quand l'écart a disparu", () => {
    const sim = bridge();
    sim.recreates.setRev("forge", "h_web", 4);
    expect(sim.recreates.accept("forge", "h_web", 1, "modified_outside", "m")).toEqual({
      kind: "refused",
      refusal: { kind: "conflict" },
    });
    expect(sim.recreates.accept("forge", "h_web", 4, "container_missing", "m")).toEqual({
      kind: "refused",
      refusal: { kind: "drift_changed" },
    });
    expect(sim.recreates.accept("forge", "h_ok", 1, "modified_outside", "m")).toEqual({
      kind: "nothing_to_do",
    });
    sim.services.setBusy("forge", "h_gone", {
      kind: "backup",
      by: "claire",
      since: "2026-10-13T08:00:00Z",
    });
    expect(sim.recreates.accept("forge", "h_gone", 1, "container_missing", "m")).toEqual({
      kind: "refused",
      refusal: { kind: "service_busy", by: "claire" },
    });
  });

  it("à la réussite le service n'a plus d'écart : il tourne s'il tournait, reste arrêté sinon", () => {
    const sim = bridge();
    const started = sim.recreates.accept("forge", "h_gone", 1, "container_missing", "m");
    if (started.kind !== "started") throw new Error("acceptée attendue");
    sim.recreates.succeed("forge", started.opId);
    const after = sim.services.find("forge", "h_gone");
    expect(after?.state).toBe("stopped");
    expect(after?.drift).toBeNull();
  });
});
