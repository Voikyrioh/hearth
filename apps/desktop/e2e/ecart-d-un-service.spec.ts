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
      ]),
    GIB,
  );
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
  await expect(page.locator("[data-drift-banner] [data-rights-reason]")).toContainText(
    "Votre compte ne peut pas gérer les services de ce serveur.",
  );
});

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
