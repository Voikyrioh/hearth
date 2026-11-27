---
id: BR-EDIT-039
domaine: EDIT
titre: Le repère et le bandeau nomment ce qui diffère, dans une liste fermée, avec les deux valeurs de la mémoire et du processeur seulement
statut: active
invariant: false
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-039), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-304, HRT-307, HRT-308, HRT-311
maj: 2026-11-27
---

# BR-EDIT-039 — Le repère et le bandeau nomment ce qui diffère, dans une liste fermée, avec les deux valeurs de la mémoire et du processeur seulement

## Règle
Liste fermée, dans cet ordre : mémoire, processeur, ports, image ou version, dossiers, redémarrage, identification Hearth. Pour la mémoire et le processeur seulement, le bandeau et le dialogue donnent la valeur observée et la valeur enregistrée (« 16 Go sur le serveur, 12 Go dans Hearth » ; « sans limite sur le serveur » quand le conteneur n'a pas de limite). Aucun autre champ ne montre de valeur : ni variable, ni commande, ni secret. La liste de la ligne dit deux champs puis « et {n} autre(s) ».

## Application (code)
- `crates/hearth-agent/src/domain/services/drift.rs::{describe, Drift::ordered_fields, DriftField}` (ordre d'affichage, domaine pur) ; `crates/hearth-agent/src/application/service_drift.rs::{drift_view, field_view, detail_of}` (conversion vers le fil, hors du domaine)
- `crates/hearth-proto/src/api/service_spec.rs::{DriftFieldView, LimitPair, DriftDetail}`
- `apps/desktop/src/services/drift.ts::{listSummary, differsList, formatMemory, formatCpu}`

## Vérification
- `crates/hearth-agent/src/domain/services/drift.rs::tests::describe_gives_both_values_of_a_memory_difference_and_the_display_order`
- `crates/hearth-agent/src/application/service_drift.rs::tests::the_wire_detail_keeps_the_display_order_and_both_values`
- `apps/desktop/src/services/drift.test.ts`

## Cas limites
- Un champ ou une forme d'écart inconnus du client sont ignorés (jamais un écart inventé).

## Règles liées
- BR-EDIT-038, BR-EDIT-006

## Historique
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
