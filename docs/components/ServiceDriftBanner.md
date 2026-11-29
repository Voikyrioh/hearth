# ServiceDriftBanner

Organisme · `apps/desktop/src/components/organisms/ServiceDriftBanner.vue`

Le bandeau d'écart de la fiche d'un service (HRT-308, BR-EDIT-038 à BR-EDIT-040, BR-EDIT-045), posé au-dessus des onglets, donc visible depuis chacun (vue d'ensemble, journaux, réglages, mods, sauvegardes). Il dit que le conteneur diffère de la configuration que Hearth connaît (ou n'existe plus), nomme ce qui diffère (mémoire et processeur avec leurs deux valeurs) et propose « Recréer le service » sur une seule ligne. Un écart est affiché, jamais corrigé seul. Aucun bandeau sans écart, ni pour un service adopté.

- Props : `service` (`ServiceInfo`), `recreate` (`RecreateAvailability | null` : `null` pas de geste, sinon `disabled` avec sa `reason`), `gate` (`RightsGate`)
- Événements : `recreate` (le bouton « Recréer le service » est actif)
- Notes : monté par `ServiceDetail` (`v-if` : service présent et non disparu). Posé sous les onglets, hors du bloc épinglé : il défile avec le contenu, pleine largeur. « Ce qui diffère » en pastilles, icône sur le bouton. Droit manquant : une ligne courte « Réservé aux comptes qui gèrent les services. » à côté du bouton (pas le bloc de la commande). L'action en cours n'est pas répétée ici (la fiche la dit). Règles : `services/drift.ts` (`hasDrift`, `differsList`), `services/rights.ts` (`canAct`). Tests : `services/drift.test.ts`, `e2e/ecart-d-un-service.spec.ts`.
