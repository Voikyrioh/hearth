---
id: BR-EDIT-043
domaine: EDIT
titre: « Les réglages ont changé depuis que vous les avez lus » ne se dit que pour une vraie révision périmée
statut: active
invariant: false
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-043), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-305
maj: 2026-11-27
---

# BR-EDIT-043 — « Les réglages ont changé depuis que vous les avez lus » ne se dit que pour une vraie révision périmée

## Règle
L'ordre des contrôles d'un réglage de jeu : action en cours, état, révision périmée (`SETTINGS_CONFLICT` / `Conflict { outside: false }`), puis écart (`SERVICE_DRIFT`). Un écart n'est jamais présenté comme un conflit de configuration, et inversement.

## Application (code)
- `crates/hearth-agent/src/application/service_update.rs::ServiceUpdates::update_wanted`
- `crates/hearth-agent/src/application/game_settings.rs::GameSettings::recreate_error`

## Vérification
- `crates/hearth-agent/tests/game_settings_https.rs::a_really_stale_revision_is_still_a_settings_conflict_even_when_the_service_drifted`
- `crates/hearth-agent/src/application/game_settings.rs::tests::a_drift_is_told_as_a_drift_and_a_real_stale_revision_stays_a_conflict`

## Cas limites
- Aucun.

## Règles liées
- BR-EDIT-042, BR-EDIT-024

## Historique
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
