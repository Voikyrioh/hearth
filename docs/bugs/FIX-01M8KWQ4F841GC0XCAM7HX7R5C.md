---
id: FIX-01M8KWQ4F841GC0XCAM7HX7R5C
titre: Un serveur Forge 1.12.2 installé par Hearth bouclait au démarrage : l'image Minecraft était toujours en Java 17
date_découverte: 2026-11-29
date_correction: 2026-11-29
---

# FIX-01M8KWQ4F841GC0XCAM7HX7R5C : l'image Minecraft ne suivait pas la version du jeu

Sévérité : majeur (serveur inutilisable). Ticket HRT-313.

## Symptôme
Sur la forge, le serveur `mc-eternal` (TYPE=FORGE, VERSION=1.12.2, GENERIC_PACK, image `itzg/minecraft-server:java17`) plante à chaque démarrage : `java.lang.ClassCastException: class jdk.internal.loader.ClassLoaders$AppClassLoader cannot be cast to class java.net.URLClassLoader` (Forge 14.23.5.2859, `launchwrapper`), puis boucle de redémarrage.

## Reproduction
Installer la fiche Minecraft, variante Forge, version 1.12.2 : l'image est `java17`. Test : `domain::catalog::tests_minecraft::forge_1_12_2_runs_on_java_8_and_the_image_is_pinned_by_digest`.

## Cause root
`crates/hearth-agent/catalog/minecraft/fiche.toml` : la variante `forge` portait `image_tag = "java17"` quelle que soit la version du jeu, et `translate.rs::translate` ne lisait que l'étiquette de la variante ou de la fiche. Forge jusqu'à 1.16.5 exige Java 8 (chargeur de classes de `launchwrapper`).

## Correctif
Échelle `[image_by_game_version]` dans la fiche (domaine pur `loading/image_ladder.rs`), lue par `translate` à partir de la variable `VERSION` : Java 8 jusqu'à 1.16.5, 17 jusqu'à 1.20.4, 21 jusqu'à 1.21.x, pour le jeu officiel, Paper, Purpur et Forge ; version illisible ou plus récente : étiquette de la variante (BR-FICHE-067). Alternative rejetée : refuser une version illisible (`LATEST` est la valeur proposée). Fiche en version 6.

## Impacté
Seuls les nouveaux déploiements et une recréation qui retraduit la fiche : un service existant (comme `mc-eternal`) n'est pas modifié (ADR-0044) ; il doit être recréé ou réinstallé pour prendre `java8`.

## Workaround
Aucun côté Hearth avant ce correctif.
