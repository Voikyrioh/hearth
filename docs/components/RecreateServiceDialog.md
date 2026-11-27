# RecreateServiceDialog

Organisme · `apps/desktop/src/components/organisms/RecreateServiceDialog.vue`

« Recréer {nom} ? » (HRT-308, BR-EDIT-040, BR-EDIT-041, BR-EDIT-045) : une seule fenêtre pour ce que la recréation change, garde et perd, ET pour la confirmation du socle (`AdminActDialog`, genre d'acte `service_update`, jamais couvert par l'élévation : le mot de passe est demandé à chaque fois). Elle lit d'abord l'écart frais : c'est ce qu'elle montre et ce que la confirmation envoie (jamais relu). Un service en marche est arrêté puis relancé ; les joueurs sont déconnectés, et le monde est enregistré avant l'arrêt seulement quand la fiche du jeu sait le faire (sinon la fenêtre le dit). États : lecture, prête, « rien à recréer » (un autre compte l'a déjà recréé), lecture impossible (bouton « Réessayer »). Fermer ne change rien.

- Props : `open`, `serverId`, `service` (`ServiceInfo` à l'ouverture), `current` (`ServiceInfo | null` : `null` si le service a disparu), `read` (`DriftState` de `useServiceRecreate`), `game` (`GameView | null`), `self` (le compte courant, pour les refus), `perform` (`(adminPassword) => Promise<ActReport>`)
- Événements : `close`, `retry`
- Notes : le champ de confirmation s'appelle « Mot de passe Hearth » ; « Rien à recréer » laisse la fenêtre ouverte sans message d'erreur. Posée par `pages/Services.vue` (pilotée par `useServiceRecreate`). Lignes de changement : `services/drift.ts` (`changeRows`, `refusalText`). Tests : `pages/ServicesRecreate.test.ts`, `e2e/ecart-d-un-service.spec.ts`.
