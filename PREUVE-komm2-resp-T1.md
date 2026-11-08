# PREUVE KOMM-2 responsive — T1 (C.rel-css, 08.11 ~02:40Z)

Tête mesurée : claude/komm-cablage-2 @ 20e00d8d24 (Anforderungen, sur fdec110807). La branche a avancé depuis (92e8c5ebd5 Aufgaben, 00ecfd2c0b passation) : NON mesuré ici. VERDICT responsive : ACCEPTÉ, 1 mineur.

## Mesure (k2b.cjs : 14 tailles × clair/sombre ; une page tactile (< 1024) et une page souris ; vrai tap au point avec contrôle elementFromPoint)
- Rail « Chats · Anforderungen » : touché au point, ≥ 44 px, 1 ligne par libellé, aria-pressed après le tap.
- Vue Anforderungen : filtres, liste et « Neue Anforderung » ; formulaire (Typ, Frist, Punkte/Hinweis, Suche, cases, Senden/Abbrechen) : 0 défilement horizontal, 0 champ hors écran, 0 cible < 44 px (cases exceptées), 0 mot coupé.
- 26/28 verts. Les 2 rouges (320×568, clair/sombre) : « Neue Anforderung recouvert » par mobbar-lage. Analyse (k2f/k2g) : la sonde amène le bouton par scrollIntoView, qui le pose au bord bas, SOUS la barre fixe. À la molette, la page défile (html auto) et le bouton remonte à y=160, atteignable. Ce n'est pas un défaut de mise en page.
- m1 : la page Team ne réserve pas la barre du bas pour ce qu'on amène à l'écran (pas de scroll-padding-bottom). Un focus clavier ou un scrollIntoView pose l'élément sous la barre. Défaut général de la coque (pas propre à KOMM-2), à traiter dans la coque.
- Bancs dispo-anforderungen + komm-team-ersetzt : 29/29. ESLint fichiers touchés : 0. App.jsx, roles.js et styles.js non touchés.
