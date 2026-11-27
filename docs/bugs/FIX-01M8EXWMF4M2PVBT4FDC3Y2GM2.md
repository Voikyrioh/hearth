---
id: FIX-01M8EXWMF4M2PVBT4FDC3Y2GM2
titre: Un réglage refusé parce que le service diffère de sa description affichait « Les réglages ont changé depuis que vous les avez lus » (HRT-305)
date_découverte: 2026-11-27
date_correction: 2026-11-27
---

# FIX-01M8EXWMF4M2PVBT4FDC3Y2GM2 : faux message de conflit quand le service diffère de sa description

Sévérité : majeur (Voiky bloqué : aucun moyen de réaligner le service depuis le client).

## Symptôme
Le conteneur Minecraft avait 16 Go au lieu des 12 Go décrits. Enregistrer un réglage qui recrée le service renvoyait `409 SETTINGS_CONFLICT` et le client disait « Les réglages ont changé depuis que vous les avez lus », ce qui est faux.

## Reproduction
Installer un serveur de jeu, changer la limite de mémoire du conteneur hors de Hearth, enregistrer un réglage `env` ou `args`. Tests : `tests/game_settings_https.rs::a_setting_that_recreates_a_service_changed_outside_hearth_is_refused_as_a_drift_and_writes_nothing`, `a_setting_that_recreates_a_service_without_container_is_refused_as_container_missing`, `a_really_stale_revision_is_still_a_settings_conflict_even_when_the_service_drifted`, `a_setting_that_does_not_recreate_is_never_refused_by_a_drift` ; unitaire `game_settings::tests::a_drift_is_told_as_a_drift_and_a_real_stale_revision_stays_a_conflict`.

## Cause root
Deux causes réunies : `game_settings.rs::recreate_error` traduisait `UpdateError::Conflict { outside: true }` en `SettingsError::Conflict { by: None, at: None }` et perdait `outside` ; `update_game` passait `seen_drift = None`, donc tout écart était refusé comme conflit. Un conteneur absent, lui, était recréé sans rien dire.

## Impacté
`ServiceUpdates::precheck` et `update_wanted` (réglages de jeu seulement : `PUT /services/{key}/spec` garde `SPEC_CONFLICT` avec `details.outside`), `recreate_error`, la route `PUT /services/{key}/settings`.

## Workaround
Aucun côté client (le service ne pouvait pas être réaligné).

## Correction
Nouveau code `SERVICE_DRIFT` (409, `details.drift` = `modified_outside` ou `container_missing`, `details.fields`, `details.memory`, `details.cpu`) : `UpdateError::Drift(DriftReport)`, rendu par `precheck` pour les deux écarts et par `update_wanted(Game)` après la vraie révision périmée, traduit par `recreate_error` en `SettingsError::ServiceDrift` (hors demande mixte déjà écrite : `RECREATE_NOT_AVAILABLE` partiel). `SETTINGS_CONFLICT` ne dit plus que la révision réellement périmée. **Écart de comportement** : un réglage qui recrée un service sans conteneur est maintenant refusé (BR-EDIT-042), il recréait sans rien dire.

## Références
- Retour de Voiky, Hearth 0.2.2 (27/11/2026) ; ticket HRT-305 ; BR-EDIT-042, BR-EDIT-043.
