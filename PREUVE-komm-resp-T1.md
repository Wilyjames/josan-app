# PREUVE KOMM responsive — T1 (C.rel-css, rôle responsive/CSS, 08.11 ~01:00Z)

Tête claude/komm-cablage @ 4235f3dd25 (prod fa52d75a50 fusionnée). VERDICT responsive : À REPRENDRE, 1 bloquant.

## Mesure (komm.cjs, ?dev=dispo, 14 tailles × clair/sombre, vrai tap : touchscreen < 1024 px, souris au-delà, elementFromPoint avant chaque tap)
- Team (carte), puis les onglets Mitteilungen, Anträge et Chats par vrai tap : chaque onglet est touché au point, fait ≥ 44 px, et passe en aria-current après le tap. 28/28.
- WA, Bestätigungen, Durchführung, Abwesenheiten par tap sur leur carte : les onglets Team sont absents, comme il se doit. 28/28.
- 0 défilement horizontal, 5 cartes partout, 0 bouton de bande hors écran.
- Cartes de la bande 40 px (≤ 600) et 34 px (≥ 768) : IDENTIQUE en prod fa52d75a50 (préexistant, hors lot).
- Barre du bas (.mobbar) cachée à 568×320 et 600×960 : IDENTIQUE en prod (préexistant).

## B1 BLOQUANT — src/styles/zentraleV2.js (règle .zentrale-team) + ZentraleBand.jsx
- La nav .zentrale-team est posée comme un élément flex de plus DANS la rangée de la bande (.zentrale), pas SOUS les cartes comme le dit le commentaire (« sous les cartes du Ressort », border-top et margin-top).
- Jusqu'à 430 px, elle n'a que 66 à 107 px de large, et les mots se coupent : 320 « Mitteilungen » sur 3 lignes, « Anträge » et « Chats » sur 2 ; de 360 à 430, « Mitteilungen » sur 2 lignes (« Mitteil-ungen »), « Anträge » sur 2 jusqu'à 375 (komm3.cjs, capture komm-360-dark.png). Aucun mot ne doit être coupé (clause 270 ③).
- ≥ 568 px : un mot par ligne, mais les onglets restent une colonne à droite, avec un filet du haut qui flotte (komm-band-768.png).
- Correctif : faire passer .zentrale-team à la ligne, sur toute la largeur de la bande (flex-basis:100% avec flex-wrap sur .zentrale, ou grid-column:1/-1, selon la mise en page), puis remesurer « 1 ligne par onglet » à 320–430.
- Le banc komm-team-groessen ne voit pas ce défaut : il teste scrollWidth > clientWidth (ce qui déborde), pas un mot cassé sur plusieurs lignes. Ajouter le compte de lignes (Range.getClientRects).
