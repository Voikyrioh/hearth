---
id: BR-EDIT-041
domaine: EDIT
titre: Avant la confirmation, le dialogue dit en toutes lettres ce que « Recréer le service » change, garde et perd
statut: active
invariant: false
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-041), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-308
maj: 2026-11-27
---

# BR-EDIT-041 — Avant la confirmation, le dialogue dit en toutes lettres ce que « Recréer le service » change, garde et perd

## Règle
Gardés : le nom, les dossiers de données et leur contenu, les sauvegardes, la description et sa révision. Remplacées : les valeurs observées qui diffèrent. Perdus : les journaux de l'exécution actuelle et tout ce qui avait été changé à la main. Un service qui tourne : joueurs déconnectés, monde enregistré avant l'arrêt seulement si la fiche déclare `consoleSave`, sinon la phrase le dit avec le délai de coupure forcée. Un service arrêté ou sans conteneur est recréé mais pas démarré.

## Application (code)
- `apps/desktop/src/services/drift.ts::changeRows`
- `apps/desktop/src/components/organisms/RecreateServiceDialog.vue`

## Vérification
- `apps/desktop/src/services/drift.test.ts`
- `apps/desktop/src/pages/ServicesRecreate.test.ts`

## Cas limites
- Les noms des joueurs connectés ne sont pas listés dans le dialogue en 0.2.3 (la phrase dit qu'ils seront déconnectés).

## Règles liées
- BR-EDIT-040, BR-JEU-003

## Historique
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
