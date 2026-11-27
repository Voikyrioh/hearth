import { describe, expect, it } from "vitest";
import type { DriftDetail, ServiceOperation } from "@/link";
import { toDriftDetail, toDriftKind } from "@/link";
import { service } from "@/test/service";
import {
  changeRows,
  differsList,
  driftFields,
  formatCpu,
  formatMemory,
  hasDrift,
  joinWords,
  listSummary,
  recreateOf,
  recreateSteps,
  refusalText,
} from "./drift";
import { pilotLock } from "./pilot";
import type { RightsGate } from "./rights";

const GIB = 1024 ** 3;

const detail = (fields: DriftDetail["fields"], rest: Partial<DriftDetail> = {}): DriftDetail => ({
  fields,
  memory: null,
  cpu: null,
  ...rest,
});

const granted: RightsGate = { kind: "allowed" };
const denied: RightsGate = { kind: "denied", isAdmin: false, command: null };

describe("formats des valeurs d'un écart (HRT-311, BR-EDIT-039)", () => {
  it("la mémoire s'écrit en Go, une décimale au plus, en Mo sous le Go", () => {
    expect(formatMemory(12_884_901_888)).toBe("12 Go");
    expect(formatMemory(17_179_869_184)).toBe("16 Go");
    expect(formatMemory(1.5 * GIB)).toBe("1,5 Go");
    expect(formatMemory(512 * 1024 ** 2)).toBe("512 Mo");
    expect(formatMemory(null)).toBe("sans limite");
  });

  it("le processeur s'écrit en nombre de processeurs", () => {
    expect(formatCpu(4000)).toBe("4");
    expect(formatCpu(2500)).toBe("2,5");
    expect(formatCpu(null)).toBe("sans limite");
  });
});

describe("noms des champs d'un écart (HRT-307, BR-EDIT-039)", () => {
  it("les champs sont dits en mots simples, dans l'ordre de l'agent", () => {
    expect(
      driftFields(detail(["memory", "cpu", "ports", "image", "mounts", "restart", "identity"])),
    ).toEqual([
      "mémoire",
      "processeur",
      "ports",
      "image ou version",
      "dossiers",
      "redémarrage",
      "identification Hearth",
    ]);
    expect(driftFields(null)).toEqual([]);
  });

  it("la ligne dit deux champs puis « et {n} autre(s) »", () => {
    expect(listSummary(detail(["memory", "cpu"]))).toBe("mémoire et processeur");
    expect(listSummary(detail(["memory"]))).toBe("mémoire");
    expect(listSummary(detail(["ports", "mounts", "restart"]))).toBe("ports, dossiers et 1 autre");
    expect(listSummary(detail(["ports", "mounts", "restart", "identity"]))).toBe(
      "ports, dossiers et 2 autres",
    );
    expect(listSummary(null)).toBe("");
  });

  it("joinWords dit une liste en phrase", () => {
    expect(joinWords(["a", "b", "c"])).toBe("a, b et c");
    expect(joinWords(["a"])).toBe("a");
  });

  it("un agent plus ancien sans détail ne montre jamais « undefined » ni de valeur inventée", () => {
    expect(differsList(null)).toEqual([]);
    expect(changeRows(null)).toEqual([]);
    const bare = detail(["memory", "cpu"]);
    expect(differsList(bare)).toEqual(["mémoire", "processeur"]);
    expect(changeRows(bare).join(" ")).not.toContain("undefined");
  });
});

describe("ce qui diffère et ce qui change (BR-EDIT-039, BR-EDIT-041)", () => {
  const full = detail(["memory", "cpu", "identity"], {
    memory: { observed: 16 * GIB, described: 12 * GIB },
    cpu: { observed: 4000, described: 2000 },
  });

  it("la mémoire et le processeur ont leurs deux valeurs, les autres champs aucune", () => {
    expect(differsList(full)).toEqual([
      "mémoire (16 Go sur le serveur, 12 Go dans Hearth)",
      "processeur (4 sur le serveur, 2 dans Hearth)",
      "identification Hearth",
    ]);
  });

  it("un conteneur sans limite se dit « sans limite sur le serveur »", () => {
    const open = detail(["memory"], { memory: { observed: null, described: 12 * GIB } });
    expect(differsList(open)).toEqual(["mémoire (sans limite sur le serveur, 12 Go dans Hearth)"]);
  });

  it("une ligne par champ dans le dialogue", () => {
    expect(changeRows(full)).toEqual([
      "Mémoire : 16 Go devient 12 Go.",
      "Processeur : 4 devient 2.",
      "Identification Hearth : Hearth remet ses marques sur le conteneur.",
    ]);
    expect(changeRows(detail(["ports", "image", "mounts", "restart"]))).toEqual([
      "Ports : reviennent à ceux enregistrés dans Hearth.",
      "Image ou version : revient à celle enregistrée dans Hearth.",
      "Dossiers : reviennent à ceux enregistrés dans Hearth.",
      "Redémarrage : revient à la règle enregistrée dans Hearth.",
    ]);
  });
});

describe("lecture tolérante de l'écart", () => {
  it("une forme inconnue est « aucun écart », jamais un écart inventé", () => {
    expect(toDriftKind("unknown")).toBe("none");
    expect(toDriftKind(null)).toBe("none");
    expect(toDriftKind("modified_outside")).toBe("modified_outside");
    expect(toDriftKind("container_missing")).toBe("container_missing");
  });

  it("un champ inconnu est écarté de la liste", () => {
    const read = toDriftDetail({ fields: ["memory", "unknown", "cpu"], memory: null, cpu: null });
    expect(read?.fields).toEqual(["memory", "cpu"]);
    expect(toDriftDetail(null)).toBeNull();
  });
});

describe("« Recréer le service » : qui peut, et pourquoi pas (BR-EDIT-040, BR-EDIT-045)", () => {
  const drifted = service({ key: "h_1", origin: "hearth", drift: "modified_outside" });
  const input = (over: Partial<Parameters<typeof recreateOf>[0]> = {}) => ({
    service: drifted,
    gate: granted,
    lock: pilotLock(drifted),
    engineReady: true,
    ...over,
  });

  it("proposé et actif avec le droit, le service libre et le moteur prêt", () => {
    expect(recreateOf(input())).toEqual({ disabled: false, reason: null, by: null });
  });

  it("aucun geste sans écart ni pour un service adopté", () => {
    expect(recreateOf(input({ service: service({ key: "h_2", origin: "hearth" }) }))).toBeNull();
    const adopted = service({
      key: "c_3",
      drift: "modified_outside",
      adopted: { by: "marie", at: null },
    });
    expect(hasDrift(adopted)).toBe(false);
    expect(recreateOf(input({ service: adopted }))).toBeNull();
  });

  it("inactif avec sa raison : action en cours, droit absent, moteur pas prêt", () => {
    const busy = service({
      key: "h_4",
      origin: "hearth",
      drift: "container_missing",
      busy: { kind: "update", by: "marie", since: null },
    });
    expect(recreateOf(input({ service: busy, lock: pilotLock(busy) }))).toMatchObject({
      disabled: true,
      reason: "Une action est déjà en cours sur ce service.",
    });
    expect(recreateOf(input({ gate: denied }))?.disabled).toBe(true);
    expect(recreateOf(input({ engineReady: false }))).toMatchObject({
      disabled: true,
      reason: expect.stringContaining("moteur"),
    });
  });
});

describe("refus et progression", () => {
  it("un écart ou une révision qui a changé se dit pareil, sans nom de compte", () => {
    const text = refusalText({ kind: "drift_changed" });
    expect(text).toBe(refusalText({ kind: "conflict" }));
    expect(text).toContain("changé");
    expect(refusalText({ kind: "wrong_password" })).toBeUndefined();
  });

  const operation = (patch: Partial<ServiceOperation>): ServiceOperation => ({
    id: "01OP",
    key: "h_1",
    kind: "update",
    status: "running",
    step: null,
    steps: [],
    percent: null,
    itemsDone: null,
    bytesDone: null,
    bytesTotal: null,
    etaS: null,
    cancellable: false,
    decision: null,
    cause: null,
    ...patch,
  });

  it("avant la première annonce, « Vérification » est en cours ; ensuite les étapes que l'agent ouvre", () => {
    expect(recreateSteps(null).map((step) => [step.key, step.state])).toEqual([["check", "now"]]);
    const running = recreateSteps(
      operation({
        step: "create_new",
        steps: [
          { step: "check", state: "done" },
          { step: "stop_old", state: "done" },
          { step: "create_new", state: "intent" },
        ],
      }),
    );
    expect(running.map((step) => [step.key, step.state])).toEqual([
      ["check", "done"],
      ["stop_old", "done"],
      ["create_new", "now"],
    ]);
  });

  it("une étape que ce client ne connaît pas est écartée, jamais un code affiché", () => {
    const shown = recreateSteps(
      operation({ step: "futur", steps: [{ step: "futur", state: "intent" }] }),
    );
    expect(shown.map((step) => step.label)).not.toContain("futur");
  });
});
