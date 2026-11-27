import type { LinkBridge } from "./bridge";
import { NullLinkBridge } from "./null";
import { SAMPLE_AGENT, SimulatedLinkBridge } from "./simulated";
import { TauriLinkBridge } from "./tauri";

export * from "./agent-update";
export * from "./audit";
export type { LinkBridge } from "./bridge";
export * from "./catalog";
export * from "./console";
export * from "./deploy";
export * from "./devices";
export * from "./game";
export * from "./gameSettings";
export * from "./logs";
export * from "./machine";
export * from "./messages";
export * from "./mods";
export * from "./packs";
export * from "./reauth";
export * from "./security";
export * from "./serviceBackups";
export * from "./serviceDelete";
export * from "./serviceLifecycle";
export * from "./serviceOps";
export * from "./serviceRecreate";
export * from "./services";
export {
  groupFingerprint,
  OTHER_FINGERPRINT,
  SAMPLE_AGENT,
  SAMPLE_FINGERPRINT,
  SAMPLE_SERVERS,
  type SimAgent,
  SimulatedLinkBridge,
  type SimulatedOptions,
} from "./simulated";
export { SimulatedAccounts, simulatedCheckInput } from "./simulated-accounts";
export { SimulatedAgentUpdates } from "./simulated-agent-update";
export { SimulatedAudit } from "./simulated-audit";
export { SimulatedBackups } from "./simulated-backups";
export { SimulatedCatalog } from "./simulated-catalog";
export { SimulatedDeletes } from "./simulated-delete";
export { SimulatedDeploys } from "./simulated-deploy";
export { SimulatedDevices } from "./simulated-devices";
export { HOSTILE_LINES, SimulatedLogs } from "./simulated-logs";
export { bareMachine, type Pinnable, SimulatedMachine, sampleMachine } from "./simulated-machine";
export { SimulatedReauth } from "./simulated-reauth";
export { SimulatedRecreates } from "./simulated-recreate";
export { SimulatedSecurity } from "./simulated-security";
export { SimulatedServiceOps } from "./simulated-service-ops";
export { SimulatedServices } from "./simulated-services";
export { SimulatedTransfers } from "./simulated-transfers";
export { SimulatedWorlds } from "./simulated-worlds";
export { TauriLinkBridge } from "./tauri";
export * from "./transfers";
export * from "./types";
export * from "./worlds";

let current: LinkBridge | null = null;

/** Pont utilisé par les stores. Les tests en installent un avec `setLinkBridge`. */
export function getLinkBridge(): LinkBridge {
  current ??= createLinkBridge();
  return current;
}

export function setLinkBridge(bridge: LinkBridge | null): void {
  current = bridge;
}

/** Vrai quand l'interface tourne dans la fenêtre Tauri (et non dans un navigateur). */
function insideTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

/**
 * Point de branchement : choisit le pont de l'application.
 * - Fenêtre Tauri : le pont réel (commandes et événements `link://*` de la coquille, qui les
 *   tient de `hearth-link`).
 * - Navigateur en mode développement (`vite`) : pont simulé, pilotable (panneau de
 *   développement, `window.__hearthSim`), avec un agent d'exemple (`SAMPLE_AGENT`). Ce code est
 *   retiré du binaire livré.
 * - Sinon (build livré servi dans un navigateur) : pont vide, où toute commande échoue.
 */
export function createLinkBridge(): LinkBridge {
  if (insideTauri()) {
    const bridge = new TauriLinkBridge();
    // Le démarrage de la page s'annonce à la coquille : ce qu'une page précédente a laissé ouvert est fermé là.
    void bridge.announceLogPage().catch(() => undefined);
    return bridge;
  }
  if (import.meta.env.DEV) {
    // `?servers=none` : navigateur de revue sans serveur enregistré (écran d'accueil).
    const none = new URLSearchParams(window.location.search).get("servers") === "none";
    const simulated = new SimulatedLinkBridge({
      ...(none ? { servers: [] } : {}),
      agents: [SAMPLE_AGENT],
      liveMetrics: true,
      // Le catalogue complet et les installations qui avancent seules, pour une personne devant l'écran. Une session pilotée
      // (Playwright : `navigator.webdriver`) garde le pont d'essai habituel, sauf demande explicite par `?demo=1`.
      demo: new URLSearchParams(window.location.search).has("demo") || navigator.webdriver !== true,
    });
    (window as unknown as { __hearthSim?: SimulatedLinkBridge }).__hearthSim = simulated;
    return simulated;
  }
  return new NullLinkBridge();
}
