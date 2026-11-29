import { reactive } from "vue";

/**
 * Les opérations lancées par « Recréer le service » (HRT-308, BR-EDIT-040). L'agent les range parmi les modifications
 * (`kind: "update"`, BR-EDIT-018) : le poste qui les a lancées s'en souvient pour les NOMMER « Recréation de {nom} »
 * partout (opérations en cours, carte de la fiche, issue), et non « Modification de {nom} ». Mémoire seulement, bornée ;
 * un autre poste voit la modification, sans en deviner la nature.
 */
const MAX_REMEMBERED = 200;

/** L'identifiant de l'opération, puis « le service tournait » (pour dire s'il est relancé ou resté arrêté). */
const remembered = reactive(new Map<string, { running: boolean }>());

export function noteRecreation(operationId: string, running: boolean): void {
  remembered.set(operationId, { running });
  if (remembered.size > MAX_REMEMBERED) {
    const oldest = remembered.keys().next().value;
    if (oldest !== undefined) remembered.delete(oldest);
  }
}

/** L'opération est une recréation lancée d'ici ; `null` sinon. */
export function recreationOf(operationId: string): { running: boolean } | null {
  return remembered.get(operationId) ?? null;
}

export function forgetRecreations(): void {
  remembered.clear();
}
