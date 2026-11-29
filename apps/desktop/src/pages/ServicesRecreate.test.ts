import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PlayersView, SimulatedLinkBridge } from "@/link";
import Services from "@/pages/Services.vue";
import { useServersStore } from "@/stores/servers";
import { useServiceOpsStore } from "@/stores/serviceOps";
import { useServiceRightsStore } from "@/stores/serviceRights";
import { useServicesStore } from "@/stores/services";
import { useToastsStore } from "@/stores/toasts";
import { confirmDialog, dialogButton, OWN, reauthField } from "@/test/confirm";
import { mountContext } from "@/test/mount";

// L'écart d'un service avec sa description et « Recréer le service » (HRT-307 à HRT-311, BR-EDIT-038 à BR-EDIT-045) :
// la liste, le bandeau de la fiche, le dialogue et son suivi, sur le pont simulé dont l'agent juge comme le vrai.
beforeEach(() =>
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"],
  }),
);
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  useServicesStore().reset();
  useServiceOpsStore().reset();
  useServiceRightsStore().reset();
});

const GIB = 1024 ** 3;

async function open(setup?: (bridge: SimulatedLinkBridge) => void, select = "h_web") {
  const ctx = await mountContext();
  ctx.bridge.services.seed("forge", [
    {
      key: "h_web",
      name: "web",
      origin: "hearth",
      graceS: 30,
      drift: "modified_outside",
      driftDetail: {
        fields: ["memory", "cpu"],
        memory: { observed: 16 * GIB, described: 12 * GIB },
        cpu: { observed: 4000, described: 2000 },
      },
    },
    {
      key: "h_gone",
      name: "valheim",
      origin: "hearth",
      state: "stopped",
      drift: "container_missing",
    },
    {
      key: "h_many",
      name: "modde",
      origin: "hearth",
      state: "stopped",
      drift: "modified_outside",
      driftDetail: { fields: ["ports", "mounts", "restart", "identity"], memory: null, cpu: null },
    },
    { key: "h_ok", name: "propre", origin: "hearth" },
    {
      key: "h_img",
      name: "monde",
      origin: "hearth",
      graceS: 30,
      drift: "modified_outside",
      driftDetail: { fields: ["image", "mounts"], memory: null, cpu: null },
    },
    {
      key: "e_old",
      name: "ancien",
      origin: "external",
      adopted: { by: "claire", at: "2026-10-13T08:00:00Z" },
      drift: "modified_outside",
    },
  ]);
  setup?.(ctx.bridge);
  useServersStore().setCurrent("forge");
  const wrapper = mount(Services, { global: ctx.global, attachTo: document.body });
  await flushPromises();
  await wrapper.get(`[data-row][data-key="${select}"]`).trigger("click");
  await flushPromises();
  return { ...ctx, wrapper };
}

const toasts = () => useToastsStore().items.map((toast) => toast.message);
const dialogText = () => document.querySelector("dialog[open]")?.textContent ?? "";
const row = (wrapper: ReturnType<typeof mount>, key: string) =>
  wrapper.get(`[data-row][data-key="${key}"]`);

async function openDialog(wrapper: ReturnType<typeof mount>) {
  await wrapper.get("[data-drift-recreate]").trigger("click");
  await flushPromises();
}

describe("le repère de la liste (HRT-307, BR-EDIT-038, BR-EDIT-039)", () => {
  it("« Modifié hors de Hearth » avec ce qui diffère, « Conteneur absent » sans sous-ligne", async () => {
    const { wrapper } = await open();
    const modified = row(wrapper, "h_web").get("[data-drift-badge]");
    expect(modified.attributes("data-drift-badge")).toBe("modified_outside");
    expect(modified.text()).toContain("Modifié hors de Hearth");
    expect(modified.get("[data-drift-summary]").text()).toBe("mémoire et processeur");
    // Le repère est lu avec le nom du service.
    expect(modified.attributes("aria-label")).toBe("web : Modifié hors de Hearth");
    const missing = row(wrapper, "h_gone").get("[data-drift-badge]");
    expect(missing.text()).toContain("Conteneur absent");
    expect(missing.find("[data-drift-summary]").exists()).toBe(false);
    wrapper.unmount();
  });

  it("quatre champs : « ports, dossiers et 2 autres »", async () => {
    const { wrapper } = await open();
    expect(row(wrapper, "h_many").get("[data-drift-summary]").text()).toBe(
      "ports, dossiers et 2 autres",
    );
    wrapper.unmount();
  });

  it("aucune trace pour un service sans écart, ni pour un service adopté, même si l'agent en annonçait un", async () => {
    const { wrapper } = await open();
    expect(row(wrapper, "h_ok").find("[data-drift-badge]").exists()).toBe(false);
    expect(row(wrapper, "e_old").find("[data-drift-badge]").exists()).toBe(false);
    wrapper.unmount();
  });

  it("le repère s'ajoute à l'état, il ne le remplace pas", async () => {
    const { wrapper } = await open();
    expect(row(wrapper, "h_web").text()).toContain("En marche");
    expect(row(wrapper, "h_gone").text()).toContain("Arrêté");
    wrapper.unmount();
  });
});

describe("le menu de la ligne (BR-EDIT-040, BR-EDIT-036)", () => {
  // Le menu est rendu dans `body` (téléporté) : il se lit dans le document, pas dans le wrapper.
  const items = (_wrapper: ReturnType<typeof mount>) =>
    [...document.querySelectorAll("[data-row-menu-item]")].map((item) =>
      item.getAttribute("data-row-menu-item"),
    );

  it("« Recréer le service » s'ajoute en tête pour un écart, avec les gestes de l'état", async () => {
    const { wrapper } = await open();
    await row(wrapper, "h_web").get("[data-row-menu-button]").trigger("click");
    await flushPromises();
    expect(items(wrapper)).toEqual(["recreate", "stop", "restart"]);
    wrapper.unmount();
  });

  it("conteneur absent : ni Démarrer, ni Redémarrer, ni Arrêter, seulement « Recréer le service »", async () => {
    const { wrapper } = await open();
    await row(wrapper, "h_gone").get("[data-row-menu-button]").trigger("click");
    await flushPromises();
    expect(items(wrapper)).toEqual(["recreate"]);
    wrapper.unmount();
  });

  it("aucune entrée pour un service sans écart", async () => {
    const { wrapper } = await open();
    await row(wrapper, "h_ok").get("[data-row-menu-button]").trigger("click");
    await flushPromises();
    expect(items(wrapper)).not.toContain("recreate");
    wrapper.unmount();
  });

  it("choisir l'entrée ouvre le même dialogue que le bandeau", async () => {
    const { wrapper } = await open();
    await row(wrapper, "h_web").get("[data-row-menu-button]").trigger("click");
    await flushPromises();
    document.querySelector<HTMLElement>('[data-row-menu-item="recreate"]')?.click();
    await flushPromises();
    expect(dialogText()).toContain("Recréer web ?");
    wrapper.unmount();
  });
});

describe("le bandeau de la fiche (HRT-308, BR-EDIT-038, BR-EDIT-039)", () => {
  it("dit l'écart avec les deux valeurs de la mémoire et du processeur", async () => {
    const { wrapper } = await open();
    const banner = wrapper.get("[data-drift-banner]");
    expect(banner.text()).toContain("Ce service a été modifié hors de Hearth");
    expect(banner.text()).toContain("Ce qui diffère");
    expect(banner.get("[data-drift-differs]").text()).toContain(
      "mémoire (16 Go sur le serveur, 12 Go dans Hearth)",
    );
    expect(banner.get("[data-drift-differs]").text()).toContain(
      "processeur (4 sur le serveur, 2 dans Hearth)",
    );
    expect(wrapper.get("[data-drift-recreate]").text()).toBe("Recréer le service");
    // Il défile avec le contenu (hors du bloc épinglé : il ne mange pas l'écran) et se voit depuis chaque onglet.
    const pinned = wrapper.get("[data-detail-pinned]");
    expect(pinned.find("[data-drift-banner]").exists()).toBe(false);
    // « Ce qui diffère » en pastilles, avec l'icône sur le bouton.
    expect(banner.findAll(".band__chip")).toHaveLength(2);
    expect(wrapper.find("[data-drift-recreate] svg").exists()).toBe(true);
    wrapper.unmount();
  });

  it("conteneur absent : le bandeau court, aucun geste de pilotage", async () => {
    const { wrapper } = await open(undefined, "h_gone");
    const banner = wrapper.get("[data-drift-banner]");
    expect(banner.text()).toContain("Le conteneur de ce service n'existe plus");
    expect(banner.text()).toContain("Rien n'est recréé sans votre demande.");
    expect(banner.find("[data-drift-differs]").exists()).toBe(false);
    expect(wrapper.findAll("[data-lifecycle] button")).toHaveLength(0);
    wrapper.unmount();
  });

  it("aucun bandeau sans écart", async () => {
    const { wrapper } = await open(undefined, "h_ok");
    expect(wrapper.find("[data-drift-banner]").exists()).toBe(false);
    wrapper.unmount();
  });

  it("sans le droit, le bouton est inactif avec la raison du droit, le bandeau reste visible", async () => {
    const { wrapper } = await open((bridge) =>
      bridge.setServiceRightOnServer("forge", "marie", false),
    );
    expect(wrapper.find("[data-drift-banner]").exists()).toBe(true);
    expect(wrapper.get("[data-drift-recreate]").attributes("aria-disabled")).toBe("true");
    // Une ligne courte à côté du bouton, sans le bloc de la commande dans le bandeau.
    expect(wrapper.get("[data-drift-reason]").text()).toBe(
      "Réservé aux comptes qui gèrent les services.",
    );
    expect(wrapper.get("[data-drift-banner]").find("[data-rights-reason]").exists()).toBe(false);
    wrapper.unmount();
  });

  it("une action en cours désactive le bouton avec sa raison", async () => {
    const { wrapper } = await open((bridge) =>
      bridge.serviceOps.accept("forge", { key: "h_web", kind: "backup" }, "claire"),
    );
    expect(wrapper.get("[data-drift-recreate]").attributes("aria-disabled")).toBe("true");
    // « Une action est en cours sur ce service » est dit par la fiche, pas répété dans le bandeau.
    expect(wrapper.get("[data-drift-banner]").text()).not.toContain("Une action est");
    expect(wrapper.find("[data-drift-reason]").exists()).toBe(false);
    wrapper.unmount();
  });
});

describe("le dialogue « Recréer {nom} ? » (BR-EDIT-041, BR-EDIT-045)", () => {
  it("dit ce qui change, ce qui est gardé et perdu, et l'arrêt du service qui tourne", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    const text = dialogText();
    expect(bridge.recreates.reads).toEqual([{ serverId: "forge", key: "h_web" }]);
    expect(text).toContain("Recréer web ?");
    expect(text).toContain(
      "Hearth arrête le service, le recrée tel qu'il est enregistré dans Hearth, puis le relance.",
    );
    expect(text).toContain("Ce qui change");
    expect(text).toContain("Mémoire : 16 Go devient 12 Go.");
    expect(text).toContain("Processeur : 4 devient 2.");
    expect(text).toContain("Gardés : le nom du service, ses dossiers de données");
    expect(text).toContain("Perdus : les journaux de l'exécution actuelle");
    // Pas un jeu : la phrase générale, avec le délai du service.
    expect(text).toContain("coupure forcée après 30 secondes");
    expect(reauthField()).not.toBeNull();
    wrapper.unmount();
  });

  it("un service arrêté ou sans conteneur est recréé sans être démarré", async () => {
    const { wrapper } = await open(undefined, "h_gone");
    await openDialog(wrapper);
    expect(dialogText()).toContain(
      "Hearth recrée le service tel qu'il est enregistré dans Hearth. Il est recréé mais pas démarré.",
    );
    expect(dialogText()).not.toContain("coupure forcée");
    wrapper.unmount();
  });

  it("demande le mot de passe même sous l'élévation de cinq minutes (BR-EDIT-045)", async () => {
    const { wrapper, bridge } = await open((sim) => sim.reauth.open("forge"));
    await openDialog(wrapper);
    await flushPromises();
    expect(reauthField()).not.toBeNull();
    expect(bridge.reauth.state("forge").elevatedForS).toBeGreaterThan(0);
    wrapper.unmount();
  });

  it("envoie la révision et l'écart que le dialogue a montrés, suit l'opération, puis retire le bandeau", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    await confirmDialog("Recréer le service", OWN);
    expect(bridge.recreates.received).toEqual([
      { serverId: "forge", key: "h_web", baseRev: 1, seen: "modified_outside" },
    ]);
    expect(document.querySelector("[data-recreate-progress]")?.textContent).toContain(
      "Recréation de web",
    );
    const [op] = bridge.recreates.running("forge");
    expect(op).toBeDefined();
    bridge.recreates.toStep("forge", op?.operationId ?? "", "stop_old");
    await flushPromises();
    const steps = [...document.querySelectorAll("[data-progress-steps] [data-step]")].map((step) =>
      step.getAttribute("data-step"),
    );
    expect(steps).toEqual(["check", "stop_old"]);
    bridge.recreates.succeed("forge", op?.operationId ?? "");
    await flushPromises();
    expect(document.querySelector("[data-recreate-success]")?.textContent).toContain(
      "Le service web a été recréé et tourne avec la configuration enregistrée dans Hearth.",
    );
    // Le bandeau et le repère ont disparu avec la liste.
    expect(wrapper.find("[data-drift-banner]").exists()).toBe(false);
    expect(row(wrapper, "h_web").find("[data-drift-badge]").exists()).toBe(false);
    wrapper.unmount();
  });

  it("un service sans conteneur est recréé arrêté et le dit", async () => {
    const { wrapper, bridge } = await open(undefined, "h_gone");
    await openDialog(wrapper);
    await confirmDialog("Recréer le service", OWN);
    expect(bridge.recreates.received[0]?.seen).toBe("container_missing");
    const [op] = bridge.recreates.running("forge");
    bridge.recreates.succeed("forge", op?.operationId ?? "");
    await flushPromises();
    expect(document.querySelector("[data-recreate-success]")?.textContent).toContain(
      "Le service valheim a été recréé. Il est arrêté : démarrez-le quand vous voulez.",
    );
    expect(bridge.services.find("forge", "h_gone")?.state).toBe("stopped");
    wrapper.unmount();
  });

  it("un échec dit la cause, le service est revenu à son état d'avant, le bandeau reste", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    await confirmDialog("Recréer le service", OWN);
    const [op] = bridge.recreates.running("forge");
    bridge.recreates.fail("forge", op?.operationId ?? "");
    await flushPromises();
    expect(document.querySelector("[data-recreate-failed]")?.textContent).toContain(
      "Le service web n'a pas pu être recréé. Il est revenu à son état d'avant.",
    );
    expect(wrapper.find("[data-drift-banner]").exists()).toBe(true);
    wrapper.unmount();
  });

  it("un écart disparu entre la lecture et la confirmation : « Rien à recréer », rien n'est fait", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    bridge.services.upsert("forge", { key: "h_web", name: "web", drift: null, driftDetail: null });
    await confirmDialog("Recréer le service", OWN);
    expect(dialogText()).toContain(
      "Rien à recréer : le service correspond déjà à sa configuration.",
    );
    // Ce n'est pas un refus : pas de « a changé, relisez » en plus.
    expect(dialogText()).not.toContain("a changé depuis que vous avez ouvert cette fenêtre");
    expect(bridge.recreates.received).toEqual([]);
    wrapper.unmount();
  });

  it("une forme d'écart changée entre-temps relit et réaffiche le dialogue", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    bridge.services.upsert("forge", {
      key: "h_web",
      name: "web",
      drift: "container_missing",
      driftDetail: null,
    });
    await confirmDialog("Recréer le service", OWN);
    expect(dialogText()).toContain("a changé depuis que vous avez ouvert cette fenêtre");
    // Le dialogue a relu : il montre maintenant l'état d'un conteneur absent.
    expect(bridge.recreates.reads).toHaveLength(2);
    expect(bridge.recreates.received).toEqual([]);
    wrapper.unmount();
  });

  it("un mauvais mot de passe reste dans la fenêtre, rien n'est envoyé", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    await confirmDialog("Recréer le service", "mauvais");
    expect(bridge.recreates.received).toEqual([]);
    expect(dialogText()).toContain("Mot de passe incorrect.");
    expect(dialogButton("Recréer le service")).toBeDefined();
    wrapper.unmount();
  });

  it("Annuler ne change rien et n'envoie rien", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    dialogButton("Annuler")?.click();
    await flushPromises();
    expect(bridge.recreates.received).toEqual([]);
    expect(toasts()).toEqual([]);
    wrapper.unmount();
  });
});

describe("arbitrages du 29/11 (HRT-308)", () => {
  const MINECRAFT = {
    name: "Minecraft",
    stop: { graceSeconds: 30, worldSaved: "by_sequence", sequenceTested: false, consoleSave: true },
  } as const;
  const twoPlayers: PlayersView = {
    state: "ok",
    online: 2,
    max: 20,
    names: ["Alice_42", "Bram"],
    hiddenNames: 0,
    moreNames: 0,
    readAt: "2026-11-29T20:45:12Z",
  };

  it("nomme les joueurs connectés quand la fiche enregistre le monde", async () => {
    const { wrapper } = await open((bridge) => {
      bridge.games.register("forge", "h_web", MINECRAFT);
      bridge.console.seedPlayers("forge", "h_web", { ...twoPlayers });
    });
    await openDialog(wrapper);
    expect(dialogText()).toContain(
      "Les joueurs connectés seront déconnectés (Alice_42, Bram). Le monde est enregistré avant l'arrêt.",
    );
    wrapper.unmount();
  });

  it("au-delà de cinq pseudos : « et {n} autres », les cachés comptent", async () => {
    const { wrapper } = await open((bridge) => {
      bridge.games.register("forge", "h_web", MINECRAFT);
      bridge.console.seedPlayers("forge", "h_web", {
        ...twoPlayers,
        online: 9,
        names: ["a1", "b2", "c3", "d4", "e5", "f6"],
        hiddenNames: 2,
        moreNames: 0,
      });
    });
    await openDialog(wrapper);
    expect(dialogText()).toContain("(a1, b2, c3, d4, e5 et 3 autres)");
    wrapper.unmount();
  });

  it("sans liste lue (aucune console ou lecture en échec), la phrase reste sans noms", async () => {
    const { wrapper } = await open((bridge) => {
      bridge.games.register("forge", "h_web", MINECRAFT);
    });
    await openDialog(wrapper);
    expect(dialogText()).toContain(
      "Les joueurs connectés seront déconnectés. Le monde est enregistré avant l'arrêt.",
    );
    wrapper.unmount();
  });

  it("écart sur l'image : avertissement et sauvegarde proposée, qui ouvre l'onglet Sauvegardes sans rien envoyer", async () => {
    const { wrapper, bridge } = await open(undefined, "h_img");
    await openDialog(wrapper);
    expect(dialogText()).toContain("souvent une version plus ancienne que celle qui tourne");
    expect(dialogText()).toContain("peut devenir illisible");
    const button = document.querySelector<HTMLButtonElement>("[data-recreate-backup]");
    expect(button?.textContent?.trim()).toBe("Faire une sauvegarde d'abord");
    button?.click();
    await flushPromises();
    expect(document.querySelector("dialog[open] [data-recreate-backup]")).toBeNull();
    expect(bridge.recreates.received).toEqual([]);
    expect(wrapper.find('[role="tabpanel"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it("sans écart d'image : ni avertissement ni proposition de sauvegarde", async () => {
    const { wrapper } = await open();
    await openDialog(wrapper);
    expect(dialogText()).not.toContain("peut devenir illisible");
    expect(document.querySelector("[data-recreate-backup]")).toBeNull();
    wrapper.unmount();
  });

  it("écart sur les dossiers : une ligne propre à la place de « dossiers gardés »", async () => {
    const { wrapper } = await open(undefined, "h_img");
    await openDialog(wrapper);
    const text = dialogText();
    expect(text).toContain("Gardés : le nom du service et ses sauvegardes.");
    expect(text).not.toContain("ses dossiers de données et leur contenu");
    expect(text).toContain(
      "ce qui a été écrit à l'autre endroit reste sur le disque du serveur, mais le service ne le verra plus",
    );
    wrapper.unmount();
  });

  it("sans écart de dossiers : la promesse générique est gardée", async () => {
    const { wrapper } = await open();
    await openDialog(wrapper);
    expect(dialogText()).toContain("Gardés : le nom du service, ses dossiers de données");
    expect(document.querySelector("[data-recreate-mounts]")).toBeNull();
    wrapper.unmount();
  });

  it("conteneur absent : pas de ligne « Perdus »", async () => {
    const { wrapper } = await open(undefined, "h_gone");
    await openDialog(wrapper);
    expect(dialogText()).not.toContain("Perdus");
    expect(dialogText()).toContain("Gardés : le nom du service, ses dossiers de données");
    wrapper.unmount();
  });
});

describe("revue de Nora (0.2.3)", () => {
  it("le champ de confirmation s'appelle « Mot de passe Hearth »", async () => {
    const { wrapper } = await open();
    await openDialog(wrapper);
    expect(dialogText()).toContain("Mot de passe Hearth");
    wrapper.unmount();
  });

  it("conteneur absent : la fiche dit pourquoi Démarrer, Redémarrer et Arrêter ne sont pas proposés", async () => {
    const { wrapper } = await open(undefined, "h_gone");
    expect(wrapper.get("[data-lifecycle-note]").text()).toContain(
      "Démarrer, Redémarrer et Arrêter ne sont pas proposés : il n'y a pas de conteneur à piloter.",
    );
    wrapper.unmount();
  });

  it("la recréation se nomme « Recréation de web » dans les opérations en cours, « Voir » rouvre sa progression, une seule issue", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    await confirmDialog("Recréer le service", OWN);
    // Fermée en cours : la recréation continue, elle reste dans les opérations en cours sous son vrai nom.
    document.querySelector<HTMLElement>("[data-recreate-close]")?.click();
    await flushPromises();
    expect(document.querySelector("[data-recreate-progress]")).toBeNull();
    const strip = wrapper.get("[data-operations-strip]");
    expect(strip.get("[data-operation-title]").text()).toBe("Recréation de web");
    expect(wrapper.get("[data-operation]").text()).toContain("Recréation de web");
    // « Voir » rouvre la progression de la recréation.
    await strip.get("button").trigger("click");
    await flushPromises();
    expect(document.querySelector("[data-recreate-progress]")?.textContent).toContain(
      "Recréation de web",
    );
    // Une seule issue : celle de la fenêtre, aucune notification en plus.
    const [op] = bridge.recreates.running("forge");
    bridge.recreates.succeed("forge", op?.operationId ?? "");
    await flushPromises();
    expect(document.querySelector("[data-recreate-success]")?.textContent).toContain(
      "Le service web a été recréé",
    );
    expect(toasts().filter((message) => message.includes("recréé"))).toEqual([]);
    wrapper.unmount();
  });

  it("fermée avant la fin, l'issue est annoncée avec le texte de la spec, pas « La modification de web a réussi »", async () => {
    const { wrapper, bridge } = await open();
    await openDialog(wrapper);
    await confirmDialog("Recréer le service", OWN);
    document.querySelector<HTMLElement>("[data-recreate-close]")?.click();
    await flushPromises();
    const [op] = bridge.recreates.running("forge");
    bridge.recreates.succeed("forge", op?.operationId ?? "");
    await flushPromises();
    expect(toasts()).toContain(
      "Le service web a été recréé et tourne avec la configuration enregistrée dans Hearth.",
    );
    expect(toasts().join(" ")).not.toContain("modification");
    wrapper.unmount();
  });

  it("sans le droit, le menu de la ligne existe avec « Recréer le service » inactif et sa raison", async () => {
    const { wrapper } = await open((bridge) =>
      bridge.setServiceRightOnServer("forge", "marie", false),
    );
    expect(row(wrapper, "h_ok").find("[data-row-menu-button]").exists()).toBe(false);
    await row(wrapper, "h_web").get("[data-row-menu-button]").trigger("click");
    await flushPromises();
    const item = document.querySelector<HTMLElement>('[data-row-menu-item="recreate"]');
    expect(item?.getAttribute("aria-disabled")).toBe("true");
    expect(item?.textContent).toContain(
      "Votre compte ne peut pas gérer les services de ce serveur.",
    );
    // Aucun geste de pilotage pour ce compte.
    expect(document.querySelector('[data-row-menu-item="stop"]')).toBeNull();
    wrapper.unmount();
  });
});
