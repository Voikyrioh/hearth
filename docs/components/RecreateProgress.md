# RecreateProgress

Organisme · `apps/desktop/src/components/organisms/RecreateProgress.vue`

Le suivi « Recréation de {nom} » (HRT-308, BR-EDIT-018, BR-EDIT-020 à BR-EDIT-022) : la fenêtre de confirmation devient cette vue (`FormDialog`, sans bouton de validation). Les étapes sont celles que l'agent ouvre (vérification, enregistrement du monde, arrêt, création, démarrage), jamais un plan inventé (`ProgressSteps`). Aucune annulation ici : recréer depuis la description ne récupère pas d'image (la modification de version a sa propre vue). Les issues se disent par leur code : recréé (il tourne, ou il reste arrêté), pas recréé (le service est revenu à son état d'avant), interrompu, résultat inconnu (le lien est tombé avant la réponse : rien ne se relance seul).

- Props : `open`, `launch` (`RecreateLaunch` : nom, `running`, `unknown`), `operation` (`ServiceOperation | null`, avant sa première annonce), `ended` (`ServiceOperation | null`, sa dernière image une fois finie)
- Événements : `close` (« Fermer » et annulation du cadre ; la recréation continue)
- Notes : posée par `pages/Services.vue` (`useServiceRecreate`). Étapes : `services/drift.ts` (`recreateSteps`). Tests : `pages/ServicesRecreate.test.ts`, `e2e/ecart-d-un-service.spec.ts`.
