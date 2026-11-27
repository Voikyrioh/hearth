# ServiceDriftBadge

Molécule · `apps/desktop/src/components/molecules/ServiceDriftBadge.vue`

Le repère d'écart d'une ligne de la liste des services (HRT-307, BR-EDIT-038, BR-EDIT-039) : un pictogramme ET des mots (« Modifié hors de Hearth », « Conteneur absent »), jamais la couleur seule. Pour « Modifié hors de Hearth » seulement, une ligne résume ce qui diffère (deux champs puis « et {n} autre(s) »). `ServiceStateBadge` reste l'unique source des états : ce repère s'ajoute à côté, il ne le remplace pas. Le nom du service est lu dans le libellé accessible du groupe.

- Props : `drift` (`modified_outside` ou `container_missing`, jamais `none`), `detail` (`DriftDetail | null`), `serviceName`
- Événements : aucun
- Notes : le repère est une pastille teintée (revue Nora 0.2.3). Monté par `ServiceTable` (ligne, seulement si l'écart n'est pas `none`). Règles : `services/drift.ts` (`driftLabel`, `listSummary`). Tests : `services/drift.test.ts`, `e2e/ecart-d-un-service.spec.ts`.
