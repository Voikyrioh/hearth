import type { AgentUpdateEvent } from "./agent-update";
import type { AuditEntry } from "./audit";
import type { LinkBridge } from "./bridge";
import type { MachineEvent } from "./machine";
import type { SecurityState } from "./security";
import type { ServiceOperationEvent } from "./serviceOps";
import type { ServicesEvent } from "./services";
import {
  type FingerprintChange,
  LinkCommandError,
  type LinkNotice,
  type LinkStateEvent,
  type OperationEvent,
  type ServerInfo,
  type Unsubscribe,
} from "./types";

/**
 * Pont vide : aucun serveur, aucun événement, toute commande échoue (« incident interne »).
 * Sert hors de la fenêtre Tauri quand le pont simulé n'est pas de la partie (build livré servi
 * dans un navigateur) : jamais de faux succès.
 */
export class NullLinkBridge implements LinkBridge {
  async onServersChanged(listener: (servers: ServerInfo[]) => void): Promise<Unsubscribe> {
    listener([]);
    return () => {};
  }
  async onLinkState(_listener: (event: LinkStateEvent) => void): Promise<Unsubscribe> {
    return () => {};
  }
  async retryNow(): Promise<void> {}
  async onOperation(_listener: (event: OperationEvent) => void): Promise<Unsubscribe> {
    return () => {};
  }
  async onFingerprintChanged(_listener: (change: FingerprintChange) => void): Promise<Unsubscribe> {
    return () => {};
  }
  async onNotice(_listener: (notice: LinkNotice) => void): Promise<Unsubscribe> {
    return () => {};
  }
  async onMachine(
    _serverId: string,
    _listener: (event: MachineEvent) => void,
  ): Promise<Unsubscribe> {
    return () => {};
  }
  private unavailable(): never {
    throw new LinkCommandError({ kind: "internal" });
  }
  async probeServer(): Promise<never> {
    return this.unavailable();
  }
  async addAndLogin(): Promise<never> {
    return this.unavailable();
  }
  async login(): Promise<never> {
    return this.unavailable();
  }
  async logout(): Promise<never> {
    return this.unavailable();
  }
  async acceptFingerprint(): Promise<never> {
    return this.unavailable();
  }
  async updateServer(): Promise<never> {
    return this.unavailable();
  }
  async removeServer(): Promise<never> {
    return this.unavailable();
  }
  async forgetCredentials(): Promise<never> {
    return this.unavailable();
  }
  async setDisplayedServer(): Promise<void> {}
  async checkAccountInput(): Promise<never> {
    return this.unavailable();
  }
  async listAccounts(): Promise<never> {
    return this.unavailable();
  }
  async createAccount(): Promise<never> {
    return this.unavailable();
  }
  async changeAccountRole(): Promise<never> {
    return this.unavailable();
  }
  async setAccountPassword(): Promise<never> {
    return this.unavailable();
  }
  async changeOwnPassword(): Promise<never> {
    return this.unavailable();
  }
  async closeAccountSessions(): Promise<never> {
    return this.unavailable();
  }
  async deleteAccount(): Promise<never> {
    return this.unavailable();
  }
  async getReauthState(): Promise<never> {
    return this.unavailable();
  }
  async reauthPasswordNeed(): Promise<never> {
    return this.unavailable();
  }
  async setReauthSetting(): Promise<never> {
    return this.unavailable();
  }
  async listTrustedDevices(): Promise<never> {
    return this.unavailable();
  }
  async removeTrustedDevice(): Promise<never> {
    return this.unavailable();
  }
  async onSecurity(_listener: (state: SecurityState) => void): Promise<Unsubscribe> {
    return () => {};
  }

  async getSecurity(): Promise<never> {
    return this.unavailable();
  }

  async setAttackMode(): Promise<never> {
    return this.unavailable();
  }

  async getAgentUpdate(): Promise<never> {
    return this.unavailable();
  }
  async ackAgentResult(): Promise<void> {}
  async updateAgent(): Promise<never> {
    return this.unavailable();
  }
  async onAgentUpdate(_listener: (event: AgentUpdateEvent) => void): Promise<Unsubscribe> {
    return () => {};
  }
  async onServices(_listener: (event: ServicesEvent) => void): Promise<Unsubscribe> {
    return () => {};
  }
  async onServiceOperations(
    _listener: (event: ServiceOperationEvent) => void,
  ): Promise<Unsubscribe> {
    return () => {};
  }
  async ackServiceOperations(): Promise<void> {}
  async decideServiceOperation(): Promise<never> {
    return this.unavailable();
  }
  async pilotService(): Promise<never> {
    return this.unavailable();
  }
  async checkDeployment(): Promise<never> {
    return this.unavailable();
  }
  async deployService(): Promise<never> {
    return this.unavailable();
  }
  async readDeletePreview(): Promise<never> {
    return this.unavailable();
  }
  async readMods(): Promise<never> {
    return this.unavailable();
  }
  async checkMods(): Promise<never> {
    return this.unavailable();
  }
  async applyMods(): Promise<never> {
    return this.unavailable();
  }
  async readBackupMods(): Promise<never> {
    return this.unavailable();
  }
  async readOperationTail(): Promise<never> {
    return this.unavailable();
  }
  async describeConsole(): Promise<never> {
    return this.unavailable();
  }
  async readPlayers(): Promise<never> {
    return this.unavailable();
  }
  async sendConsole(): Promise<never> {
    return this.unavailable();
  }
  async readBackups(): Promise<never> {
    return this.unavailable();
  }
  async readBackupPreview(): Promise<never> {
    return this.unavailable();
  }
  async createBackup(): Promise<never> {
    return this.unavailable();
  }
  async verifyBackup(): Promise<never> {
    return this.unavailable();
  }
  async deleteBackup(): Promise<never> {
    return this.unavailable();
  }
  async saveBackupSettings(): Promise<never> {
    return this.unavailable();
  }
  async deleteService(): Promise<never> {
    return this.unavailable();
  }
  async onFilesDropped(): Promise<Unsubscribe> {
    return () => {};
  }
  async pickDepositFiles(): Promise<never> {
    return this.unavailable();
  }
  async fileSha256(): Promise<never> {
    return this.unavailable();
  }
  async pickDepositFile(): Promise<never> {
    return this.unavailable();
  }
  async startDeposit(): Promise<never> {
    return this.unavailable();
  }
  async readTransfers(): Promise<never> {
    return this.unavailable();
  }
  async resumeTransfer(): Promise<never> {
    return this.unavailable();
  }
  async cancelTransfer(): Promise<never> {
    return this.unavailable();
  }
  async dismissTransfer(): Promise<never> {
    return this.unavailable();
  }
  async cancelServiceOperation(): Promise<never> {
    return this.unavailable();
  }
  async readEngineCapacity(): Promise<never> {
    return this.unavailable();
  }
  async readCatalog(): Promise<never> {
    return this.unavailable();
  }
  async readFiche(): Promise<never> {
    return this.unavailable();
  }
  async readWorlds(): Promise<never> {
    return this.unavailable();
  }
  async inspectWorld(): Promise<never> {
    return this.unavailable();
  }
  async installFiche(): Promise<never> {
    return this.unavailable();
  }
  async openFicheLink(): Promise<never> {
    return this.unavailable();
  }
  async inspectPack(): Promise<never> {
    return this.unavailable();
  }
  async readGameSettings(): Promise<never> {
    return this.unavailable();
  }
  async setPublicAddress(): Promise<never> {
    return this.unavailable();
  }
  async readServiceDrift(): Promise<never> {
    return this.unavailable();
  }
  async recreateService(): Promise<never> {
    return this.unavailable();
  }
  async readGameView(): Promise<never> {
    return this.unavailable();
  }
  async revealGamePassword(): Promise<never> {
    return this.unavailable();
  }
  async analyzeGameSettings(): Promise<never> {
    return this.unavailable();
  }
  async saveGameSettings(): Promise<never> {
    return this.unavailable();
  }
  async recheckEngine(): Promise<never> {
    return this.unavailable();
  }
  async readServiceRights(): Promise<never> {
    return this.unavailable();
  }
  async revealServiceEnv(): Promise<never> {
    return this.unavailable();
  }
  async openServiceLogs(): Promise<never> {
    return this.unavailable();
  }
  async openEngineDocs(): Promise<never> {
    return this.unavailable();
  }
  async openAgentInstallDocs(): Promise<never> {
    return this.unavailable();
  }
  /** Aucune coquille : aucune image (la page montre le visuel neutre). */
  steamHeaderUrl(): string {
    return "";
  }
  agentIllustrationUrl(): string {
    return "";
  }
  async readAudit(): Promise<never> {
    return this.unavailable();
  }
  async exportAudit(): Promise<never> {
    return this.unavailable();
  }
  async onAudit(
    _serverId: string,
    _listener: (entry: AuditEntry) => void,
    _onGap?: () => void,
  ): Promise<Unsubscribe> {
    return () => {};
  }
}
