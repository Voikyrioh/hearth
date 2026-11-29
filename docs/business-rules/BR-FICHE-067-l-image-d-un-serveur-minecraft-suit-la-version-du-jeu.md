---
id: BR-FICHE-067
domaine: FICHE
titre: L'image d'un serveur Minecraft suit la version du jeu (Java 8, 17 ou 21), jamais une étiquette unique
statut: active
invariant: false
source: FIX-01M8KWQ4F841GC0XCAM7HX7R5C (incident forge du 2026-11-29, Forge 1.12.2 sous Java 17), HRT-313
maj: 2026-11-29
---

# BR-FICHE-067 : l'image suit la version du jeu

## Règle
Une fiche peut déclarer une échelle `[image_by_game_version]` : la variable qui porte la version du jeu (`env`) et des marches ordonnées (`up_to` inclus, `1.21` couvre toute la 1.21.x ; étiquette précise et empreinte obligatoires). Seules les variantes marquées `image_by_game_version = true` la suivent. Pour la fiche Minecraft : jusqu'à 1.16.5 `java8` ; de 1.17 à 1.20.4 `java17` ; de 1.20.5 à 1.21.x `java21` ; suivent l'échelle le jeu officiel, Paper, Purpur et Forge (Fabric, Quilt et NeoForge gardent leur étiquette).

Comportement conservateur : version illisible (`LATEST`, instantané `24w14a`, préversion, vide) ou au-delà de la dernière marche : l'étiquette de la variante ou de la fiche (la plus récente pour le jeu officiel, Paper et Purpur ; `java17` pour Forge). L'échelle est refusée au chargement si une marche est illisible, non croissante, sans étiquette précise ou d'empreinte invalide.

Seuls les nouveaux déploiements et une recréation qui retraduit la fiche prennent le bon tag : un service existant n'est jamais modifié automatiquement (ADR-0044).

## Application (code)
- `crates/hearth-agent/src/domain/catalog/loading/image_ladder.rs::{parse_version, step_for}`
- `crates/hearth-agent/src/domain/catalog/translate.rs::translate`
- `crates/hearth-agent/src/domain/catalog/loading/invariants.rs::check_image_ladder`

## Vérification
- `domain::catalog::loading::image_ladder::tests`
- `domain::catalog::tests_minecraft::{forge_1_12_2_runs_on_java_8_and_the_image_is_pinned_by_digest, the_java_of_the_image_follows_the_game_version_at_each_boundary, an_unreadable_or_newer_version_keeps_the_variant_default_tag, variants_without_the_ladder_keep_their_own_tag, a_ladder_with_a_wrong_step_is_refused_by_the_loader}`

## Cas limites
- Fabric et Quilt restent sur `java17` (le chargeur récent n'est pas essayé sous Java 8) ; NeoForge sur `java21`.
- L'empreinte `java8` a été relevée sur le registre le 2026-11-29, sans essai réel de démarrage.

## Règles liées
- BR-FICHE-009, BR-FICHE-018

## Historique
- 2026-11-29 : création (FIX-01M8KWQ4F841GC0XCAM7HX7R5C, HRT-313).
