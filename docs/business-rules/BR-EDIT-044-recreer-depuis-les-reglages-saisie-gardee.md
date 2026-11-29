---
id: BR-EDIT-044
domaine: EDIT
titre: Recréer depuis la page des réglages garde la saisie, retire le message, et laisse l'enregistrement à refaire
statut: active
invariant: false
source: contexts/hearth/conceptions/2026-11-27-fonctionnelle-ecart-d-un-service-recreer.md (BR-EDIT-044), contexts/hearth/conceptions/2026-11-27-technique-ecart-d-un-service-recreer.md, HRT-309
maj: 2026-11-27
---

# BR-EDIT-044 — Recréer depuis la page des réglages garde la saisie, retire le message, et laisse l'enregistrement à refaire

## Règle
Le bouton du message ouvre le même dialogue et le même suivi que la fiche. À la réussite, la page reste, le message disparaît (il n'existe que tant que la liste dit qu'il y a un écart), la saisie est toujours là, et Hearth ne rejoue jamais l'enregistrement seul.

## Application (code)
- `apps/desktop/src/composables/useGameSettings.ts::driftMessage`
- `apps/desktop/src/components/organisms/GameSettingsTab.vue`

## Vérification
- `apps/desktop/src/components/organisms/gameSettingsDrift.test.ts`

## Cas limites
- Aucun.

## Règles liées
- BR-EDIT-042, BR-EDIT-040

## Historique
- 2026-11-27 — création (lot 0.2.3, incident 0.2.2 : le conteneur Minecraft de Voiky avait 16 Go au lieu des 12 Go décrits).
