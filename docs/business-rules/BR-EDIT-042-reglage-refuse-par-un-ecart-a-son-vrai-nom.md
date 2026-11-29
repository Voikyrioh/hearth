---
id: BR-EDIT-042
domaine: EDIT
titre: Un réglage qui recrée le service, refusé à cause d'un écart, l'est sous un code propre, jamais comme un conflit de réglages
statut: active
invariant: true
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-042), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-305, HRT-309
maj: 2026-11-27
---

# BR-EDIT-042 — Un réglage qui recrée le service, refusé à cause d'un écart, l'est sous un code propre, jamais comme un conflit de réglages

## Règle
`SERVICE_DRIFT` (409, `details.drift`, `details.fields`, `details.memory`, `details.cpu`) : rien n'a été écrit. `ServiceUpdates::precheck` le rend pour « Modifié hors de Hearth » ET « Conteneur absent » (un réglage de jeu ne porte pas de `seen_drift`). Un réglage qui ne recrée pas le service (prochain démarrage, fichier seul) n'est jamais refusé par l'écart. Le client dit l'écart et ce qui diffère, que rien n'est enregistré, garde la saisie et propose « Recréer le service » dans le message, sous le titre « Vos réglages n'ont pas été enregistrés ». Le message est montré là où la personne a cliqué (défilement et focus). Quand la liste montre déjà l'écart ET que tout ce qui est à enregistrer passe par le conteneur, le refus est dit tout de suite, sans ouvrir la confirmation ni interroger l'agent ; sinon l'agent juge. Le message part seulement quand la liste passe d'un écart à « aucun écart ».

## Application (code)
- `crates/hearth-agent/src/application/service_update.rs::ServiceUpdates::{precheck, update_wanted}`
- `crates/hearth-agent/src/application/game_settings.rs::GameSettings::recreate_error`
- `crates/hearth-agent/src/entrypoint/http/game_settings.rs::settings_error`
- `apps/desktop/src/composables/useGameSettings.ts::{refuseKnownDrift, driftMessage}`

## Vérification
- `crates/hearth-agent/tests/game_settings_https.rs::a_setting_that_recreates_a_service_changed_outside_hearth_is_refused_as_a_drift_and_writes_nothing`
- `crates/hearth-agent/tests/game_settings_https.rs::a_setting_that_recreates_a_service_without_container_is_refused_as_container_missing`
- `crates/hearth-agent/tests/game_settings_https.rs::a_setting_that_does_not_recreate_is_never_refused_by_a_drift`
- `apps/desktop/src/components/organisms/gameSettingsDrift.test.ts`
- `apps/desktop/e2e/ecart-d-un-service.spec.ts` (refus visible, au focus, sans confirmation)

## Cas limites
- `UpdateError::Conflict { outside: true }` est inatteignable depuis un réglage de jeu (l'écart est refusé plus tôt) : le chemin défensif de `recreate_error` ne sert qu'à ne jamais dire « les réglages ont changé ».
- Agent 0.2.2 avec client 0.2.3 : l'agent répond encore `SETTINGS_CONFLICT` sans `by` ; le client affiche l'ancien texte (accepté).

## Règles liées
- BR-EDIT-043, BR-EDIT-024, BR-EDIT-036

## Historique
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
