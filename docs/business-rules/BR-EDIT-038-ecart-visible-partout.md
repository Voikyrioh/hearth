---
id: BR-EDIT-038
domaine: EDIT
titre: Un service créé par Hearth dont le conteneur diffère de sa description, ou n'existe plus, le dit partout où on le voit
statut: active
invariant: false
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-038), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-304, HRT-307, HRT-308, HRT-312
maj: 2026-11-27
---

# BR-EDIT-038 — Un service créé par Hearth dont le conteneur diffère de sa description, ou n'existe plus, le dit partout où on le voit

## Règle
Le repère d'écart (liste des services) et le bandeau (fiche, au-dessus des onglets) disent « Modifié hors de Hearth » ou « Conteneur absent » sans que personne l'ait demandé, pour tous les profils : voir un écart n'exige aucun droit. L'écart est une projection (`DriftIndex`) tenue par un observateur du registre, calculée avec l'inspection déjà faite : aucun appel de plus au moteur. Il est affiché, jamais corrigé seul. Un service adopté, un moteur non prêt, une inspection illisible ou un service sans description donnent « aucun écart ». Un service créé par Hearth qui a une description et pas de conteneur est publié (ligne « Conteneur absent », état Arrêté), sauf pendant une opération ; aucun lecteur du registre ne prend cette ligne pour un conteneur.

## Application (code)
- `crates/hearth-agent/src/domain/services/drift.rs::{describe, DriftReport}`
- `crates/hearth-agent/src/application/service_drift.rs::{entry_of, DriftIndex, DriftWatcher, absent_observation}` (une ligne « Conteneur absent » déjà montrée reste pendant une opération ; recalcul sur retrait, changement de moteur, description ou fin d'opération)
- `crates/hearth-agent/src/application/services.rs::ServicesRegistry::{sync_absent, lifecycle_target}`
- `apps/desktop/src/services/drift.ts::hasDrift`

## Vérification
- `crates/hearth-agent/src/application/service_drift.rs::tests`
- `crates/hearth-agent/tests/service_update_https.rs::the_drift_and_its_values_reach_the_list_and_the_spec_without_asking_the_engine_again`
- `crates/hearth-agent/tests/service_update_https.rs::a_service_without_container_stays_listed_as_container_missing_until_it_is_recreated`
- `apps/desktop/src/pages/ServicesRecreate.test.ts`

## Cas limites
- Agent 0.2.2 avec client 0.2.3 : aucune ligne ne porte `drift`, donc aucun repère ; la fiche lit `drift` par `GET /spec` (bandeau sans détail).
- Client 0.2.2 avec agent 0.2.3 : les champs sont ignorés ; une ligne « Conteneur absent » apparaît sans repère, état Arrêté.

## Règles liées
- BR-EDIT-036, BR-EDIT-039, BR-EDIT-040

## Historique
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
