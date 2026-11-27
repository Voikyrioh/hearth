---
id: BR-EDIT-005
domaine: EDIT
titre: `GET /services/{key}/spec` rend la description (noms, ports, dossiers, version), sa révision et l'écart avec l
statut: active
invariant: true
source: contexts/hearth/conceptions/2026-10-13-fonctionnelle-modifier-un-service.md (BR-EDIT-005), HRT-87
maj: 2026-11-27
---

# BR-EDIT-005 — `GET /services/{key}/spec` rend la description (noms, ports, dossiers, version), sa révision et l'écart avec l

## Règle
`GET /services/{key}/spec` rend la description (noms, ports, dossiers, version), sa révision et l'écart avec le moteur, lus sans que le moteur soit prêt.

**Amendement du 2026-11-27 (lot 0.2.3).** Quand le service a un écart, le formulaire dit : « Ce service a été changé hors de Hearth. Le formulaire montre la configuration que Hearth connaît, pas celle qui tourne. Recréer le service remet le conteneur comme Hearth l'a décrit. » (vouvoiement, renvoi vers le geste, BR-EDIT-040).

## Application (code)
- `crates/hearth-agent/src/application/service_update.rs::ServiceUpdates::view`

## Vérification
- `crates/hearth-agent/tests/service_update_https.rs::reading_the_description_never_shows_a_value_nor_the_command`

## Cas limites
- Les textes affichés et les boutons sont ceux du client (HRT-88).

## Règles liées
- BR-EDIT-035, BR-EDIT-024

## Historique
- 2026-11-14 — création (HRT-87, modifier un service par recréation, côté agent).
- 2026-11-27 — amendée (lot 0.2.3 : texte du formulaire en cas d'écart).
