import { flushPromises, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { SimulatedLinkBridge } from "@/link";
import { typeInto } from "@/test/confirm";
import {
  boot,
  confirmTop,
  dialogText,
  settle,
  toasts,
  topButton,
  useDeployTestClock,
} from "@/test/deploy";

// Un réglage refusé parce que le service diffère de sa description (HRT-305, HRT-309, BR-EDIT-042 à BR-EDIT-044) : un
// refus à son vrai nom, jamais « Les réglages ont changé », la saisie gardée, un bouton « Recréer le service » dans le
// message, et à la réussite le message part et la saisie reste (l'enregistrement est à refaire).
useDeployTestClock();

const KEY = "h_game";
const GIB = 1024 ** 3;
const PATH = `/servers/forge/services?service=${KEY}&onglet=reglages`;

function setup(drift: "modified_outside" | "container_missing" = "modified_outside") {
  return (bridge: SimulatedLinkBridge) => {
    bridge.services.seed("forge", [
      {
        key: KEY,
        name: "terraria",
        origin: "hearth",
        state: "running",
        drift,
        driftDetail:
          drift === "modified_outside"
            ? {
                fields: ["memory", "cpu"],
                memory: { observed: 16 * GIB, described: 12 * GIB },
                cpu: null,
              }
            : null,
      },
    ]);
    const detail = bridge.catalog.get("terraria");
    if (!detail) throw new Error("Terraria est la fiche de départ");
    bridge.gameSettings.register("forge", KEY, detail, [{ id: "password", value: "secret-1" }]);
  };
}

const row = (wrapper: VueWrapper, id: string) => wrapper.get(`[data-setting="${id}"]`);
const input = (wrapper: VueWrapper, id: string) =>
  row(wrapper, id).get<HTMLInputElement>("input, textarea");

async function type(wrapper: VueWrapper, id: string, value: string) {
  typeInto(input(wrapper, id).element, value);
  await settle();
}

async function showAll(wrapper: VueWrapper) {
  const all = wrapper
    .get("[data-settings-scope]")
    .findAll("button, input, label")
    .find((item) => item.text() === "Tout afficher");
  await all?.trigger("click");
  // Un `radio` natif change par `change`.
  const radio = wrapper
    .get("[data-settings-scope]")
    .findAll<HTMLInputElement>("input")
    .find((item) => item.element.value === "all");
  if (radio) {
    radio.element.checked = true;
    await radio.trigger("change");
  }
  await settle();
}

async function save(wrapper: VueWrapper) {
  await wrapper.get("[data-settings-save]").trigger("click");
  await flushPromises();
  await confirmTop("Enregistrer");
  await settle();
}

/** « Enregistrer » quand l'écart est déjà connu de la liste : le refus est dit tout de suite, aucune confirmation. */
async function saveKnownDrift(wrapper: VueWrapper) {
  await wrapper.get("[data-settings-save]").trigger("click");
  await settle();
}

/** Un réglage qui passe par le conteneur (variable ou argument) : l'agent doit recréer le service pour l'appliquer. */
async function typeRecreatingSetting(wrapper: VueWrapper) {
  await showAll(wrapper);
  await type(wrapper, "announcement_box_range", "5");
}

describe("refus par un écart avec la description (BR-EDIT-042, BR-EDIT-043)", () => {
  it("dit l'écart et ce qui diffère, jamais « Les réglages ont changé », rien n'est écrit", async () => {
    const { wrapper, bridge } = await boot(setup(), PATH);
    await settle();
    await typeRecreatingSetting(wrapper);
    const before = bridge.gameSettings.fileText("forge", KEY);
    const sent = bridge.gameSettings.received.length;
    await saveKnownDrift(wrapper);
    const message = wrapper.get("[data-settings-drift]").text();
    expect(wrapper.get("[data-settings-drift] h3").text()).toBe(
      "Vos réglages n'ont pas été enregistrés",
    );
    expect(message).toContain("Ce service a été modifié hors de Hearth (mémoire et processeur).");
    // L'écart est connu : rien n'est envoyé à l'agent, la confirmation ne s'ouvre pas.
    expect(bridge.gameSettings.received.length).toBe(sent);
    expect(message).toContain(
      "Recréez d'abord le service pour qu'il corresponde à sa configuration",
    );
    expect(message).toContain("Votre saisie est conservée.");
    expect(message).not.toContain("ont changé depuis que vous les avez lus");
    expect(toasts().join(" ")).not.toContain("ont changé depuis que vous les avez lus");
    expect(bridge.gameSettings.fileText("forge", KEY)).toBe(before);
    expect(topButton("Enregistrer")).toBeUndefined();
    wrapper.unmount();
  });

  it("la saisie est gardée telle quelle et rien n'est relu", async () => {
    const { wrapper } = await boot(setup(), PATH);
    await settle();
    await typeRecreatingSetting(wrapper);
    await saveKnownDrift(wrapper);
    expect(input(wrapper, "announcement_box_range").element.value).toBe("5");
    expect(wrapper.get("[data-settings-count]").text()).toBe("1 changement à enregistrer.");
    wrapper.unmount();
  });

  it("conteneur absent : le message le dit sans liste de champs", async () => {
    const { wrapper } = await boot(setup("container_missing"), PATH);
    await settle();
    await typeRecreatingSetting(wrapper);
    await saveKnownDrift(wrapper);
    expect(wrapper.get("[data-settings-drift]").text()).toContain(
      "Le conteneur de ce service n'existe plus.",
    );
    wrapper.unmount();
  });

  it("un réglage qui ne recrée pas n'est jamais refusé par l'écart", async () => {
    const { wrapper, bridge } = await boot(setup(), PATH);
    await settle();
    await type(wrapper, "motd", "Bienvenue");
    await save(wrapper);
    expect(wrapper.find("[data-settings-drift]").exists()).toBe(false);
    expect(toasts()).toContain("Réglages enregistrés.");
    expect(bridge.gameSettings.fileText("forge", KEY)).toContain("motd=Bienvenue");
    wrapper.unmount();
  });

  it("une vraie révision périmée reste un conflit de réglages", async () => {
    const { wrapper, bridge } = await boot(setup("modified_outside"), PATH);
    await settle();
    await type(wrapper, "motd", "A");
    // Une autre personne enregistre avant : la révision lue n'est plus la courante.
    bridge.gameSettings.save(
      "forge",
      KEY,
      {
        baseRev: 0,
        fileStamp: bridge.gameSettings.received.at(-1)?.request.fileStamp ?? "x",
        origin: "form",
        effect: "restart",
        changes: [{ id: "motd", action: "set", value: "B" }],
        others: [],
        driftChoices: [],
        importText: null,
      },
      "claire",
    );
    await save(wrapper);
    expect(wrapper.find("[data-settings-drift]").exists()).toBe(false);
    wrapper.unmount();
  });
});

describe("le refus de l'agent se montre même si la liste n'a pas encore l'écart (revue Stephen S2)", () => {
  it("le message apparaît dès le refus, la fenêtre se ferme, et il part quand la liste passe d'un écart à aucun", async () => {
    const { wrapper, bridge } = await boot(setup(), PATH);
    await settle();
    // La liste ne montre aucun écart, l'agent en voit un : la confirmation s'ouvre, l'agent refuse.
    bridge.services.upsert("forge", {
      key: KEY,
      name: "terraria",
      drift: "none",
      driftDetail: null,
    });
    bridge.gameSettings.driftOf = () => ({
      drift: "modified_outside",
      driftDetail: { fields: ["memory"], memory: null, cpu: null },
    });
    await settle();
    await typeRecreatingSetting(wrapper);
    await save(wrapper);
    expect(wrapper.find("[data-settings-drift]").exists()).toBe(true);
    expect(topButton("Enregistrer")).toBeUndefined();
    // La liste montre l'écart puis plus d'écart (« Recréer le service » a réussi) : le message part.
    bridge.services.upsert("forge", {
      key: KEY,
      name: "terraria",
      drift: "modified_outside",
      driftDetail: { fields: ["memory"], memory: null, cpu: null },
    });
    await settle();
    expect(wrapper.find("[data-settings-drift]").exists()).toBe(true);
    bridge.services.upsert("forge", {
      key: KEY,
      name: "terraria",
      drift: "none",
      driftDetail: null,
    });
    await settle();
    expect(wrapper.find("[data-settings-drift]").exists()).toBe(false);
    wrapper.unmount();
  });
});

describe("recréer depuis le message (BR-EDIT-044)", () => {
  it("le bouton ouvre le même dialogue que le bandeau de la fiche", async () => {
    const { wrapper } = await boot(setup(), PATH);
    await settle();
    await typeRecreatingSetting(wrapper);
    await saveKnownDrift(wrapper);
    await wrapper.get("[data-settings-recreate]").trigger("click");
    await flushPromises();
    expect(dialogText()).toContain("Recréer terraria ?");
    wrapper.unmount();
  });

  it("à la réussite le message part, la saisie est toujours là et rien n'est renvoyé seul", async () => {
    const { wrapper, bridge } = await boot(setup(), PATH);
    await settle();
    await typeRecreatingSetting(wrapper);
    await saveKnownDrift(wrapper);
    const sentBefore = bridge.gameSettings.received.length;
    await wrapper.get("[data-settings-recreate]").trigger("click");
    await flushPromises();
    await confirmTop("Recréer le service");
    const [op] = bridge.recreates.running("forge");
    bridge.recreates.succeed("forge", op?.operationId ?? "");
    await flushPromises();
    expect(wrapper.find("[data-settings-drift]").exists()).toBe(false);
    expect(input(wrapper, "announcement_box_range").element.value).toBe("5");
    // L'enregistrement est à refaire par la personne : Hearth ne le rejoue pas.
    expect(bridge.gameSettings.received.length).toBe(sentBefore);
    wrapper.unmount();
  });
});
