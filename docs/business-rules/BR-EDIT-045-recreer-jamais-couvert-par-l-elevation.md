---
id: BR-EDIT-045
domaine: EDIT
titre: « Recréer le service » est un acte d'administration jamais couvert par l'élévation, avec droit, état et verrou jugés
statut: active
invariant: true
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-045), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-306
maj: 2026-11-27
---

# BR-EDIT-045 — « Recréer le service » est un acte d'administration jamais couvert par l'élévation, avec droit, état et verrou jugés

## Règle
Acte `ServiceUpdate` (0x13) : même confirmation que « Appliquer la modification » (mot de passe de Hearth, ou poste de confiance selon le compte), jamais couvert par l'élévation de cinq minutes ; `seen_drift` est signé dans l'acte. Il faut le droit de gérer les services ; sans lui, service occupé, moteur non prêt ou lien non connecté, le bouton est désactivé avec sa raison. Si l'écart a disparu à la confirmation, rien n'est fait : « Rien à recréer : le service correspond déjà à sa configuration. » ; si l'écart ou la révision ont changé, le dialogue relit et se réaffiche. « Rien à recréer » n'est pas un refus : le dialogue reste ouvert et le dit sans « a changé, relisez ». Sans le droit, le menu de la ligne d'un service qui diffère existe quand même, avec « Recréer le service » inactif et sa raison ; la fiche dit en une ligne courte « Réservé aux comptes qui gèrent les services. » à côté du bouton inactif.

## Application (code)
- `crates/hearth-link/src/manager/service_spec.rs::LinkManager::recreate_service`
- `apps/desktop/src-tauri/src/service_ops/recreate.rs::interpret`
- `apps/desktop/src/services/drift.ts::recreateOf`
- `apps/desktop/src/pages/Services.vue::readOnlyControls`, `apps/desktop/src/composables/useServiceRecreate.ts::perform`

## Vérification
- `apps/desktop/src-tauri/src/service_ops/recreate.rs::tests`
- `apps/desktop/src/pages/ServicesRecreate.test.ts`
- `apps/desktop/src/link/tauri-recreate.test.ts`

## Cas limites
- Aucun.

## Règles liées
- BR-EDIT-017, BR-EDIT-040

## Historique
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
