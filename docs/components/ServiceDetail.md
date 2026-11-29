# ServiceDetail

Organisme · `apps/desktop/src/components/organisms/ServiceDetail.vue`

Détail d'un service (HRT-63, BR-SVC-007 à 009, 016, 027, 028), à côté de la liste (route `services?service={clé stable}`). Données de la liste déjà chargée ; service disparu : lisible, grisé, homonyme proposé jamais ouvert d'office. Démarrer, arrêter, redémarrer et l'onglet Journaux ne sont pas branchés : une phrase le dit.

En-tête (nom, état, « Ce service n'existe plus. ») collé en haut du volet au défilement. Tout texte du serveur passe par `audit/text.ts::safeText` (caractères bidirectionnels, invisibles, de contrôle remplacés par un repère) et les textes longs défilent dans `BoundedText`. La commande n'est montrée qu'aux comptes qui peuvent gérer les services et si elle a été lue (`services/detail.ts::detailsView`, BR-SVC-028).

- Props : `serverId`, `opened` (`services/detail.ts::openedService`), `gate` (droit), `reasonId`, `connected`, `engineReady`, `focusTitle`. Émet `back`, `openOther`, `retryRights`, `recreate` (HRT-308), `update:tab`, `decide`, `gesture`, `delete`, `addServer`.
- Tests : `pages/ServicesDetail.test.ts`, `services/detail.test.ts`, `e2e/hrt63-detail.spec.ts`.

HRT-67 : l'onglet « Journaux » est actif et adressable (`?onglet=journaux`) ; il remplace le détail et masque la liste (`LogViewer`). Un service adopté se lit avec le droit de gérer les services (`services/detail.ts::logsAccess`).

HRT-109 : l'onglet « Réglages » (`?onglet=reglages`, `GameSettingsTab`) est deuxième après « Détail » pour un service créé par Hearth (ni adopté ni en déploiement) ; l'agent annonce la capacité `game-settings` (prop `gameSettings`), la vue n'est lue qu'à l'ouverture de l'onglet (BR-FICHE-054). Il masque la liste, comme les journaux, sans fixer la hauteur.

- HRT-308 : le bandeau `ServiceDriftBanner` (écart avec la description, « Recréer le service ») est posé au-dessus des onglets, pour les services non disparus. Événement `recreate` (service) : « Recréer le service » depuis le bandeau ou le message de refus des réglages (`GameSettingsTab`) ; la page ouvre `RecreateServiceDialog`.
- HRT-104 : pour un service créé depuis une fiche, `GameCards` ajoute quatre cartes (adresse, ports à ouvrir, mot de passe, arrêt du jeu) au-dessus de « Général ».
