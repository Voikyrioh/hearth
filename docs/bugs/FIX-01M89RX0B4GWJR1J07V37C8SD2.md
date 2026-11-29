---
id: FIX-01M89RX0B4GWJR1J07V37C8SD2
titre: Le badge « Figé » des réglages s'affichait avec le cadenas au-dessus du texte, en pastille ronde
date_découverte: 2026-11-25
date_correction: 2026-11-25
---

# FIX-01M89RX0B4GWJR1J07V37C8SD2 : Badge « Figé » à deux lignes

Sévérité : mineur (visuel, tous les `HTag` qui portent une icône).

## Symptôme
Dans la section « Monde » des réglages d'un jeu, le badge « Figé » est une pastille presque ronde : le cadenas est au-dessus du texte, et la pastille est posée seule au-dessus du libellé du champ. Même défaut pour « Imposé ».

## Reproduction
Ouvrir les réglages d'un serveur Minecraft, section « Monde » : le réglage « Nom du monde » porte le badge « Figé ».

## Cause root
`HTag` était un `display: inline-block` ; `HIcon` est un `display: block`. Une icône suivie d'un texte dans un `HTag` se plaçait donc sur sa propre ligne, au-dessus du texte, et la bordure arrondie en pilule enveloppait les deux lignes.

## Impacté
`apps/desktop/src/components/atoms/HTag.vue` (tous les repères avec icône : « Figé », « Imposé », « Peut gérer les services »).

## Workaround
Aucun.

## Correction
`HTag` devient `display: inline-flex; align-items: center; gap: var(--space-1)` : l'icône et le texte tiennent sur une ligne, centrés. Aucun autre style ne change ; un repère sans icône se comporte comme avant.

## Références
- Retour de Voiky sur Hearth 0.2.2 (25/11/2026)
