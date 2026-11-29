import { expect, type Page, test } from "@playwright/test";
import { oneLineButtons } from "./oneLine";

// Lot 0.2.3 (HRT-307 à HRT-311) : l'écart d'un service avec sa description et « Recréer le service », sur le pont SIMULÉ
// (aucun réseau ; la chaîne réelle agent, liaison, coquille est prouvée côté Rust). L'agent simulé juge comme le vrai.
// Serveur « forge » : administrateur avec le droit de gérer les services.
const PASSWORD = "Correct-Horse-9";
const GIB = 1024 ** 3;

type Sim = {
  services: {
    seed(serverId: string, services: Array<Record<string, unknown>>): void;
    upsert(serverId: string, service: Record<string, unknown>): void;
  };
  recreates: {
    running(serverId: string): Array<{ operationId: string; key: string }>;
    toStep(serverId: string, opId: string, step: string): void;
    succeed(serverId: string, opId: string): void;
    received: Array<Record<string, unknown>>;
  };
  games: { register(serverId: string, key: string, view: Record<string, unknown>): void };
  console: { seedPlayers(serverId: string, key: string, view: Record<string, unknown>): void };
  setServiceRightOnServer(serverId: string, account: string, granted: boolean): void;
};

const sim = <T>(page: Page, run: (sim: Sim, arg: any) => T, arg?: unknown) =>
  page.evaluate(
    ([source, value]) => {
      const bridge = (window as unknown as { __hearthSim: Sim }).__hearthSim;
      return new Function("sim", "arg", `return (${source as string})(sim, arg)`)(bridge, value);
    },
    [run.toString(), arg] as const,
  );

async function open(
  page: Page,
  hash = "#/servers/forge/services",
  before?: (page: Page) => Promise<void>,
) {
  await page.goto("/?nodev#/servers/forge/dashboard");
  await expect(page.locator(".nav__item").first()).toBeVisible();
  await sim(
    page,
    (s, gib) =>
      s.services.seed("forge", [
        {
          key: "h_minecraft",
          name: "minecraft",
          origin: "hearth",
          graceS: 30,
          drift: "modified_outside",
          driftDetail: {
            fields: ["memory", "cpu"],
            memory: { observed: 16 * (gib as number), described: 12 * (gib as number) },
            cpu: { observed: 4000, described: 2000 },
          },
        },
        {
          key: "h_valheim",
          name: "valheim",
          origin: "hearth",
          state: "stopped",
          drift: "container_missing",
        },
        { key: "h_propre", name: "propre", origin: "hearth" },
        {
          key: "h_jeu",
          name: "jeu",
          origin: "hearth",
          graceS: 30,
          drift: "modified_outside",
          driftDetail: {
            fields: ["memory"],
            memory: { observed: 16 * (gib as number), described: 12 * (gib as number) },
            cpu: null,
          },
        },
        {
          key: "h_monde",
          name: "monde",
          origin: "hearth",
          graceS: 30,
          drift: "modified_outside",
          driftDetail: { fields: ["image", "mounts"], memory: null, cpu: null },
        },
      ]),
    GIB,
  );
  await sim(page, (s) => {
    s.games.register("forge", "h_jeu", {
      name: "Minecraft",
      stop: {
        graceSeconds: 30,
        worldSaved: "by_sequence",
        sequenceTested: false,
        consoleSave: true,
      },
    });
    s.console.seedPlayers("forge", "h_jeu", {
      state: "ok",
      online: 2,
      max: 20,
      names: ["Alice_42", "Bram"],
      hiddenNames: 0,
      moreNames: 0,
      readAt: "2026-11-29T20:45:12Z",
    });
  });
  await before?.(page);
  await page.evaluate((to) => {
    window.location.hash = to;
  }, hash);
  await expect(page.locator("[data-row]").first()).toBeVisible();
}

const row = (page: Page, key: string) => page.locator(`[data-row][data-key="${key}"]`);

test("la liste : le repère sous l'état, « Conteneur absent » sans sous-ligne, rien sur un service propre", async ({
  page,
}) => {
  await open(page);
  await expect(row(page, "h_minecraft").locator("[data-drift-badge]")).toContainText(
    "Modifié hors de Hearth",
  );
  await expect(row(page, "h_minecraft").locator("[data-drift-summary]")).toHaveText(
    "mémoire et processeur",
  );
  await expect(row(page, "h_valheim").locator("[data-drift-badge]")).toContainText(
    "Conteneur absent",
  );
  await expect(row(page, "h_valheim").locator("[data-drift-summary]")).toHaveCount(0);
  await expect(row(page, "h_propre").locator("[data-drift-badge]")).toHaveCount(0);
});

test("le parcours : bandeau, dialogue, progression, bandeau disparu", async ({ page }) => {
  await open(page);
  await row(page, "h_minecraft").click();
  const banner = page.locator("[data-drift-banner]");
  await expect(banner).toContainText("Ce service a été modifié hors de Hearth");
  await expect(banner).toContainText("mémoire (16 Go sur le serveur, 12 Go dans Hearth)");
  await page.locator("[data-drift-recreate]").click();
  const dialog = page.locator("dialog[open]");
  await expect(dialog).toContainText("Recréer minecraft ?");
  await expect(dialog).toContainText("Mémoire : 16 Go devient 12 Go.");
  await expect(dialog).toContainText("Perdus : les journaux de l'exécution actuelle");
  await dialog.locator("[data-reauth-field] input").fill(PASSWORD);
  await dialog.getByRole("button", { name: "Recréer le service" }).click();
  await expect(page.locator("[data-recreate-progress]")).toContainText("Recréation de minecraft");
  const [op] = await sim(page, (s) => s.recreates.running("forge"));
  await sim(page, (s, id) => s.recreates.succeed("forge", id as string), op.operationId);
  await expect(page.locator("[data-recreate-success]")).toContainText(
    "a été recréé et tourne avec la configuration enregistrée dans Hearth.",
  );
  await page.locator("[data-recreate-close]").click();
  await expect(page.locator("[data-drift-banner]")).toHaveCount(0);
  await expect(page.locator('[data-row][data-key="h_minecraft"] [data-drift-badge]')).toHaveCount(
    0,
  );
});

test("conteneur absent : seul « Recréer le service » est proposé, ni dans le menu ni dans la fiche de pilotage", async ({
  page,
}) => {
  await open(page);
  await row(page, "h_valheim").locator("[data-row-menu-button]").click();
  await expect(page.locator("[data-row-menu-item]")).toHaveText(["Recréer le service"]);
  await page.keyboard.press("Escape");
  await row(page, "h_valheim").click();
  await expect(page.locator("[data-drift-banner]")).toContainText(
    "Le conteneur de ce service n'existe plus",
  );
  await expect(page.locator("[data-lifecycle] button")).toHaveCount(0);
});

test("lecture seule : le bandeau est visible, le bouton inactif avec sa raison", async ({
  page,
}) => {
  await open(page, "#/servers/forge/services", (p) =>
    sim(p, (s) => s.setServiceRightOnServer("forge", "marie", false)),
  );
  await row(page, "h_minecraft").click();
  await expect(page.locator("[data-drift-banner]")).toBeVisible();
  await expect(page.locator("[data-drift-recreate]")).toHaveAttribute("aria-disabled", "true");
  // Une ligne courte à côté du bouton, sans le bloc de la commande dans le bandeau (N6).
  await expect(page.locator("[data-drift-banner] [data-drift-reason]")).toHaveText(
    "Réservé aux comptes qui gèrent les services.",
  );
  await expect(page.locator("[data-drift-banner] [data-rights-reason]")).toHaveCount(0);
});

test("lecture seule : le menu de la ligne existe, « Recréer le service » inactif avec sa raison", async ({
  page,
}) => {
  await open(page, "#/servers/forge/services", (p) =>
    sim(p, (s) => s.setServiceRightOnServer("forge", "marie", false)),
  );
  await expect(row(page, "h_propre").locator("[data-row-menu-button]")).toHaveCount(0);
  await row(page, "h_minecraft").locator("[data-row-menu-button]").click();
  const item = page.locator('[data-row-menu-item="recreate"]');
  await expect(item).toHaveAttribute("aria-disabled", "true");
  await expect(item).toContainText("Votre compte ne peut pas gérer les services de ce serveur.");
});

test("conteneur absent : la fiche dit pourquoi aucun geste de pilotage n'est proposé", async ({
  page,
}) => {
  await open(page);
  await row(page, "h_valheim").click();
  await expect(page.locator("[data-lifecycle-note]")).toHaveText(
    "Démarrer, Redémarrer et Arrêter ne sont pas proposés : il n'y a pas de conteneur à piloter.",
  );
});

test("le bandeau défile avec le contenu, plein largeur, « Ce qui diffère » en pastilles", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await open(page);
  await row(page, "h_minecraft").click();
  const banner = page.locator("[data-drift-banner]");
  await expect(banner.locator(".band__chip")).toHaveCount(2);
  await expect(page.locator("[data-detail-pinned] [data-drift-banner]")).toHaveCount(0);
  const before = (await banner.boundingBox())?.y ?? 0;
  await page.locator("[data-service-detail]").evaluate((el) => el.scrollBy(0, 120));
  const after = (await banner.boundingBox())?.y ?? 0;
  expect(after).toBeLessThan(before);
  // À 1920 le bandeau prend toute la largeur de la fiche.
  await page.setViewportSize({ width: 1920, height: 1080 });
  const width = (await banner.boundingBox())?.width ?? 0;
  const detail = (await page.locator("[data-service-detail]").boundingBox())?.width ?? 1;
  expect(width).toBeGreaterThan(detail - 40);
});

test("« Recréation de … » : opérations en cours, « Voir » rouvre la progression, une seule issue", async ({
  page,
}) => {
  await open(page);
  await row(page, "h_minecraft").click();
  await page.locator("[data-drift-recreate]").click();
  const dialog = page.locator("dialog[open]");
  await expect(dialog.getByText("Mot de passe Hearth")).toBeVisible();
  await dialog.locator("[data-reauth-field] input").fill(PASSWORD);
  await dialog.getByRole("button", { name: "Recréer le service" }).click();
  await expect(page.locator("[data-recreate-progress]")).toContainText("Recréation de minecraft");
  await page.locator("[data-recreate-close]").click();
  const strip = page.locator("[data-operations-strip]");
  await expect(strip.locator("[data-operation-title]")).toHaveText("Recréation de minecraft");
  await expect(page.locator("[data-service-detail] [data-operation]")).toContainText(
    "Recréation de minecraft",
  );
  await strip.getByRole("button", { name: "Voir" }).click();
  await expect(page.locator("[data-recreate-progress]")).toContainText("Recréation de minecraft");
  const [op] = await sim(page, (s) => s.recreates.running("forge"));
  await sim(page, (s, id) => s.recreates.succeed("forge", id as string), op.operationId);
  await expect(page.locator("[data-recreate-success]")).toBeVisible();
  await expect(page.locator('[data-kind="success"]')).toHaveCount(0);
});

test("réglages : le refus est visible là où l'on a cliqué, au focus, sans confirmation quand l'écart est connu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page, "#/servers/forge/services", (p) =>
    sim(
      p,
      (s, gib) => {
        const bridge = s as unknown as {
          services: { upsert(serverId: string, patch: Record<string, unknown>): void };
          catalog: { get(id: string): unknown };
          gameSettings: { register(...args: unknown[]): void };
        };
        bridge.services.upsert("forge", {
          key: "h_game",
          name: "terraria",
          origin: "hearth",
          state: "running",
          drift: "modified_outside",
          driftDetail: {
            fields: ["memory"],
            memory: { observed: 16 * (gib as number), described: 12 * (gib as number) },
            cpu: null,
          },
        });
        bridge.gameSettings.register("forge", "h_game", bridge.catalog.get("terraria"), [
          { id: "password", value: "secret-1" },
        ]);
      },
      GIB,
    ),
  );
  await page.evaluate(() => {
    window.location.hash = "#/servers/forge/services?service=h_game&onglet=reglages";
  });
  await expect(page.locator("[data-settings-tab]")).toBeVisible();
  await page.getByRole("radio", { name: "Tout afficher" }).click();
  await page.evaluate(() => {
    for (const details of document.querySelectorAll("[data-setting-theme]")) {
      (details as HTMLDetailsElement).open = true;
    }
  });
  const field = page.locator('[data-setting="announcement_box_range"]').locator("input, textarea");
  await field.fill("5");
  await page.locator("[data-settings-save]").scrollIntoViewIfNeeded();
  await page.locator("[data-settings-save]").click();
  // Pas de confirmation : le refus est dit tout de suite, visible, au focus.
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  const refusal = page.locator("[data-settings-drift]");
  await expect(refusal).toBeInViewport();
  await expect(refusal.locator("h3")).toHaveText("Vos réglages n'ont pas été enregistrés");
  await expect(page.locator("[data-settings-drift-box]")).toBeFocused();
  await expect(page.locator("[data-settings-recreate]")).toHaveText("Recréer le service");
  // La saisie est gardée.
  await expect(field).toHaveValue("5");
});

test("dialogue : deux joueurs nommés, le monde enregistré avant l'arrêt", async ({ page }) => {
  await open(page);
  await row(page, "h_jeu").click();
  await page.locator("[data-drift-recreate]").click();
  await expect(page.locator("[data-recreate-players]")).toHaveText(
    "Les joueurs connectés seront déconnectés (Alice_42, Bram). Le monde est enregistré avant l'arrêt.",
  );
});

test("dialogue : écart d'image, avertissement puis sauvegarde proposée qui ouvre l'onglet Sauvegardes", async ({
  page,
}) => {
  await open(page);
  await row(page, "h_monde").click();
  await page.locator("[data-drift-recreate]").click();
  const warning = page.locator("[data-recreate-image]");
  await expect(warning).toContainText("souvent une version plus ancienne que celle qui tourne");
  await expect(warning).toContainText("peut devenir illisible");
  await warning.locator("[data-recreate-backup]").click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page).toHaveURL(/onglet=sauvegardes/);
  await expect(page.locator('[role="tab"][aria-selected="true"]')).toContainText("Sauvegardes");
});

test("dialogue : écart de dossiers, la ligne propre remplace « dossiers gardés »", async ({
  page,
}) => {
  await open(page);
  await row(page, "h_monde").click();
  await page.locator("[data-drift-recreate]").click();
  const dialog = page.locator("dialog[open]");
  await expect(dialog.locator("[data-recreate-kept]")).toHaveText(
    "Gardés : le nom du service et ses sauvegardes.",
  );
  await expect(dialog.locator("[data-recreate-mounts]")).toContainText(
    "ce qui a été écrit à l'autre endroit reste sur le disque du serveur, mais le service ne le verra plus",
  );
});

test("dialogue : conteneur absent, aucune ligne « Perdus »", async ({ page }) => {
  await open(page);
  await row(page, "h_valheim").click();
  await page.locator("[data-drift-recreate]").click();
  const dialog = page.locator("dialog[open]");
  await expect(dialog).toContainText("Recréer valheim ?");
  await expect(dialog.locator("[data-recreate-kept]")).toBeVisible();
  await expect(dialog.locator("[data-recreate-lost]")).toHaveCount(0);
  await expect(dialog).not.toContainText("Perdus");
});

for (const width of [1100, 1280]) {
  test(`aucun bouton sur deux lignes : dialogue d'écart d'image à ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    await row(page, "h_monde").click();
    await page.locator("[data-drift-recreate]").click();
    await expect(page.locator("[data-recreate-backup]")).toBeVisible();
    const dialog = await oneLineButtons(page);
    expect(dialog.seen).toBeGreaterThan(0);
    expect(dialog.failures).toEqual([]);
  });
}

for (const width of [1100, 1280]) {
  test(`aucun bouton sur deux lignes : bandeau d'écart et dialogue à ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    await row(page, "h_minecraft").click();
    const banner = await oneLineButtons(page);
    expect(banner.seen).toBeGreaterThan(0);
    expect(banner.failures).toEqual([]);
    await page.locator("[data-drift-recreate]").click();
    await expect(page.locator("dialog[open]")).toContainText("Recréer minecraft ?");
    const dialog = await oneLineButtons(page);
    expect(dialog.failures).toEqual([]);
  });
}
