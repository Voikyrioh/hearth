---
id: FIX-01M8E4EGD6ZTEA0QB40M5JF8WT
titre: Une image épinglée `dépôt:version@sha256:…` s'affichait « dépôt@sha256:…:version » dans la liste des services
date_découverte: 2026-11-27
date_correction: 2026-11-27
---

# FIX-01M8E4EGD6ZTEA0QB40M5JF8WT : image épinglée mal découpée à l'affichage

Sévérité : mineur (affichage). Ne cause PAS le 409 `SETTINGS_CONFLICT` (voir « Impacté »).

## Symptôme
Sur un serveur installé depuis une fiche (image épinglée par empreinte), la colonne Image du client montrait `itzg/minecraft-server@sha256:94b3…cc4e2:java17`.

## Reproduction
Observer un conteneur dont `Config.Image` vaut `itzg/minecraft-server:java17@sha256:…` (cas des fiches ; stockage d'images containerd de Docker 29, où l'image n'a plus de nom court). Test : `domain::services::image::tests::a_tag_and_a_digest_give_the_repository_and_the_tag_without_the_digest`.

## Cause root
`domain/services/image.rs::image_name` gardait le condensat dans `reference` (`dépôt@sha256:…`) même quand une version est présente ; le client écrit `reference:tag`.

## Impacté
`image_name` (liste des services, étiquette de conflit). La comparaison de dérive (`update.rs::observed_container`) coupait déjà au `@` : le test `a_containerd_pinned_container_matches_its_description` (valeurs relevées sur le serveur) montre qu'image, ports, montages, redémarrage, mémoire et processeur concordent, donc aucune dérive d'image.

## Workaround
Aucun.

## Correction
Le condensat n'est gardé dans `reference` que sans version (`app@sha256:…`) ; avec version, `reference` = dépôt, `tag` = version.

## Références
- Retour de Voiky, Hearth 0.2.2 (27/11/2026)
