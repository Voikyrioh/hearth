---
id: BR-EDIT-040
domaine: EDIT
titre: « Recréer le service » est le seul geste d'un écart, quelle que soit sa forme, et ne change pas la description
statut: active
invariant: false
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-040), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-306, HRT-308
maj: 2026-11-27
---

# BR-EDIT-040 — « Recréer le service » est le seul geste d'un écart, quelle que soit sa forme, et ne change pas la description

## Règle
Le geste recrée le conteneur depuis la description enregistrée, sans nouvelle révision : la valeur observée est remplacée par la valeur enregistrée. C'est une modification vide (`PUT /services/{key}/spec`) dont `base_rev` et `seen_drift` viennent du dialogue, jamais relus à la confirmation. Il est proposé dans le bandeau de la fiche, le menu de la ligne et le message de refus des réglages. Hearth ne le déclenche jamais seul. Un service en marche est arrêté puis relancé (le monde est enregistré avant l'arrêt quand la fiche le permet) ; un service arrêté ou sans conteneur reste arrêté.

## Application (code)
- `apps/desktop/src/serviceOps/recreations.ts` : le poste qui lance une recréation la nomme « Recréation de {nom} » partout (opérations en cours, carte de la fiche, issue) ; l'agent la range parmi les modifications. « Voir » dans les opérations en cours rouvre sa progression (`useServiceRecreate::resume`).
- `crates/hearth-agent/src/application/service_update.rs::ServiceUpdates::update_wanted`
- `crates/hearth-link/src/manager/service_spec.rs::{LinkManager::recreate_service, recreate_change}`
- `apps/desktop/src-tauri/src/service_ops/recreate.rs::{read, recreate, interpret}`

## Vérification
- `crates/hearth-link/src/manager/service_spec.rs::tests::recreating_sends_an_empty_change_with_the_revision_and_the_drift_it_was_given`
- `crates/hearth-agent/tests/service_update_https.rs::a_service_whose_container_vanished_is_recreated_stopped_and_never_alone`
- `apps/desktop/src/pages/ServicesRecreate.test.ts`

## Cas limites
- Pas de geste « garder la configuration actuelle du conteneur » : pour garder 16 Go, annuler puis modifier la mémoire par le formulaire.

## Règles liées
- BR-EDIT-036, BR-EDIT-041, BR-EDIT-045

## Historique
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
