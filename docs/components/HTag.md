# HTag

Atome · `apps/desktop/src/components/atoms/HTag.vue`

Étiquette courte à contour (rôle, état). Le sens est porté par le texte, jamais par la couleur seule.

- Props : `tone` (`neutral`, `accent`, `ok`, `warn`, `crit`), `interactive` (HRT-135 : l'étiquette est un `<button type="button">` ; le clic passe à l'appelant)
- Événements et slots : slot par défaut
- Notes : `display: inline-flex` : une icône (`HIcon`, bloc) et son texte tiennent sur une ligne (FIX-01M89RX0B4GWJR1J07V37C8SD2). Tests : `atoms.test.ts`.
