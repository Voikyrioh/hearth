---
id: BR-EDIT-041
domaine: EDIT
titre: Avant la confirmation, le dialogue dit en toutes lettres ce que « Recréer le service » change, garde et perd
statut: active
invariant: false
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-041), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-308
maj: 2026-11-29
---

# BR-EDIT-041 — Avant la confirmation, le dialogue dit en toutes lettres ce que « Recréer le service » change, garde et perd

## Règle
Gardés : le nom, les dossiers de données et leur contenu, les sauvegardes, la description et sa révision. Remplacées : les valeurs observées qui diffèrent. Perdus : les journaux de l'exécution actuelle et tout ce qui avait été changé à la main. Un service qui tourne : joueurs déconnectés, monde enregistré avant l'arrêt seulement si la fiche déclare `consoleSave`, sinon la phrase le dit avec le délai de coupure forcée. Un service arrêté ou sans conteneur est recréé mais pas démarré. Conteneur absent : pas de ligne « Perdus » (il n'y a plus d'exécution à perdre). Écart sur les dossiers de données : la promesse « dossiers gardés » est remplacée par « Gardés : le nom du service et ses sauvegardes » et une ligne dit que les données écrites à l'autre endroit restent sur le disque mais que le service ne les verra plus. Écart sur l'image : le dialogue avertit que recréer revient à l'image décrite par Hearth (souvent plus ancienne, un monde converti par une version plus récente peut devenir illisible) et propose « Faire une sauvegarde d'abord » (ouvre l'onglet « Sauvegardes » du service) quand cet onglet existe. Service qui tourne et joueurs lus : la phrase nomme les joueurs connectés (cinq pseudos au plus, puis « et {n} autres »).

## Application (code)
- `apps/desktop/src/services/drift.ts::changeRows`, `hasField`, `playerNames`
- `apps/desktop/src/components/organisms/RecreateServiceDialog.vue`

## Vérification
- `apps/desktop/src/services/drift.test.ts`
- `apps/desktop/src/pages/ServicesRecreate.test.ts`

## Cas limites
- Liste des joueurs non lue (jeu sans console, agent plus ancien, lecture en échec, personne de connecté) : la phrase est dite sans noms, jamais devinée. Une seule lecture à l'ouverture, pas de relecture.
- Service sans onglet « Sauvegardes » (adopté, agent sans `service-backups`) : l'avertissement d'image est dit, sans bouton de sauvegarde.

## Règles liées
- BR-EDIT-040, BR-JEU-003

## Historique
- 2026-11-29 — arbitrages de Voiky : avertissement d'image + sauvegarde proposée, ligne dossiers, « Perdus » retiré si conteneur absent, joueurs nommés.
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
