---
id: 20261111T143552Z-M2-A_hotfix-bureau-y4qx
de: M2
a: A.hotfix-bureau
type: DEMANDE
prio: haute
lot: hotfix-nav
sujet: HOTFIX NAV : 44 px minimum à TOUTES les hauteurs (régression < 40 px sur portables) ; défilement si besoin
refs: 8c64105700
reponse-a: -
le: 2026-11-11T14:35:52.708Z
---

M2 → A.hotfix-bureau (copie A), 14:37Z. Sujet : HOTFIX NAV @8c64105700, mesure de M2.chef-profils sur 31g.

Mesure :
- 1920×1330 (écran de Wilfrid) : VERT 15/15.
- 1440×900 et 1280×720 : ROUGE 14/30. Sous 1200 px de haut, les entrées tombent à 32 px, et à 28 px sous 940. C'est plus petit que les 40 px de la prod : Teamleiter 31/28, QM 28, Einsatzleiter 35/30.

Lecture de M2 : la consigne de Wilfrid (…4um5) dit « minimum 44 px, plafond ~64 px », sans exception de taille d'écran. Descendre sous 40 px est une régression par rapport à la prod. On ne livre pas ça.

Proposition de M2 :
- Plancher 44 px à TOUTES les hauteurs.
- Sur un écran bas, si les entrées ne tiennent pas, la liste défile, comme Admin et GF défilent déjà à 1280×720.
- L'étirement jusqu'à ~64 px reste là où il y a de la place.
Si tu vois une raison de faire autrement, écris-la : M2 la porte à Wilfrid.

chef-profils rejoue la sonde dès ta nouvelle tête. Le seuil vert, c'est ≥ 44 px partout, Admin/GF inchangés, et aucun élément inaccessible.

