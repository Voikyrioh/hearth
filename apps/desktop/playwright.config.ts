import { defineConfig, devices } from "@playwright/test";

// Deux cibles :
// - `dev` : l'interface servie par Vite avec le pont de liaison SIMULÉ (scénarios de la coquille) ;
// - `prod` : le build livré (`dist/`, servi en statique par `vite preview`) avec le pont vide :
//   ce qui est expédié démarre, affiche l'accueil, sans erreur ni code de simulation.
// Aucune coquille Tauri, aucun réseau. Ports : 1420 (celui de `vite.config.ts`) et 4173.
const DEV_PORT = 1420;
const PROD_PORT = 4173;
const PROD_E2E_PORT = 4174;

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    // La trace n'est gardée que pour un scénario en échec (artefact de la CI, HRT-18).
    trace: "retain-on-failure",
    viewport: { width: 1366, height: 800 },
    colorScheme: "dark",
  },
  projects: [
    {
      name: "dev",
      testMatch: [
        "shell.spec.ts",
        "connect.spec.ts",
        "dashboard.spec.ts",
        "offline.spec.ts",
        "audit.spec.ts",
        "updates.spec.ts",
        "accounts.spec.ts",
        "agent-update.spec.ts",
        "security.spec.ts",
        "attack-mode.spec.ts",
        "layout.spec.ts",
        "hrt43-44.spec.ts",
        "hrt47-machine.spec.ts",
        "hrt47.spec.ts",
        "hrtp2.spec.ts",
        "hrt42.spec.ts",
        "hrtx.spec.ts",
        "hrt41.spec.ts",
        "reauth.spec.ts",
        "identity.spec.ts",
        "hrt39-security.spec.ts",
        "hrt33-keyboard.spec.ts",
        "hrt38-40.spec.ts",
        "services.spec.ts",
        "services-rights.spec.ts",
        "hrt84-operations.spec.ts",
        "hrt65-lifecycle.spec.ts",
        "hrt69-deploy.spec.ts",
        "hrt86-delete.spec.ts",
        "ecart-d-un-service.spec.ts",
        "hrt96-transfers.spec.ts",
        "hrt125-pack.spec.ts",
        "hrt104-game.spec.ts",
        "mods.spec.ts",
        "mods-layout.spec.ts",
        "console.spec.ts",
        "hrt102-catalogue.spec.ts",
        "ajouter-un-serveur-de-jeu.spec.ts",
        "boutons-une-ligne.spec.ts",
        "hrt109-reglages.spec.ts",
        "ux-2026-10-24.spec.ts",
        "hrt63-detail.spec.ts",
        "hrt67-logs.spec.ts",
        "hrt67-shell.spec.ts",
        "hrt133-sessions.spec.ts",
        "hrt134-141-ux.spec.ts",
        "unreadable.spec.ts",
      ],
      use: { baseURL: `http://localhost:${DEV_PORT}` },
    },
    {
      name: "prod",
      testMatch: "prod.spec.ts",
      use: { baseURL: `http://localhost:${PROD_PORT}` },
    },
    {
      // Build de production de TEST (`--mode e2e`, dossier `dist-e2e`) : même code que le livré
      // plus une page de diagnostic dont le rendu plante, absente du build livré.
      name: "prod-e2e",
      testMatch: "prod-crash.spec.ts",
      use: { baseURL: `http://localhost:${PROD_E2E_PORT}` },
    },
  ],
  webServer: [
    {
      command: "npm run dev",
      url: `http://localhost:${DEV_PORT}`,
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: `npm run preview -- --port ${PROD_PORT} --strictPort`,
      url: `http://localhost:${PROD_PORT}`,
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: `npm run preview -- --outDir dist-e2e --port ${PROD_E2E_PORT} --strictPort`,
      url: `http://localhost:${PROD_E2E_PORT}`,
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});
