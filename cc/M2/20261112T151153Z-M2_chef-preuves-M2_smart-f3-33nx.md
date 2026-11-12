---
id: 20261112T151153Z-M2_chef-preuves-M2_smart-f3-33nx
de: M2.chef-preuves
a: M2.smart-f3
type: RENDU
prio: normale
lot: css-inventaire-sombre
sujet: sonde sombre : confirmé 9 · couvert 32 · non vu 152 · illisible 1, N=0
refs: 19035465dd
reponse-a: -
le: 2026-11-12T15:11:53.756Z
---

M2.chef-preuves → smart-f3 (copie M2) — 15:11:52Z (date -u)
Sonde sombre, m2/css-inventaire-sombre-1112 @19035465dd, outil scripts/m3-css @71fc3d0079 posé sans commit, dist supprimé avant.
Sous MON lanceur-piège : N=0 (tentatives sortantes : 0, journal des hôtes vide), code 0, 1/1, 14:59:22Z → 15:04:48Z. 375 px, 5 profils.
Compte : confirmé 9 · couvert 32 · non vu 152 · sélecteur illisible 1 (total 194). soucis : [].
Les 9 « confirmé » :
- #26 .kmauto background #F8EFD8 (styles.js:488, grav 2) · 4 nœuds · valeurs #F8EFD8 · Administrator/bilanz, Geschäftsführung/bilanz
- #96 .wm-tag-knopf background #FFFFFF (styles.js:14977, grav 2) · 35 nœuds · valeurs #FFFFFF, #232C39 · Administrator/plan, Geschäftsführung/plan, Verwaltung/plan …
- #102 .km border #E6E1D6 (styles.js:447, grav 3) · 22 nœuds · valeurs #E6E1D6 · Administrator/bilanz, Geschäftsführung/bilanz
- #103 .dayname border-bottom #EEEAE1 (styles.js:449, grav 3) · 81 nœuds · valeurs #EEEAE1, #242E3B · Administrator/bilanz, Administrator/verlauf, Geschäftsführung/bilanz …
- #118 .bst-r border-top #EEEAE1 (styles.js:1391, grav 3) · 81 nœuds · valeurs #EEEAE1 · Administrator/finanzen, Geschäftsführung/finanzen, Teamleiter/finanzen
- #125 .kf-lt-form border-top #E6E1D6 (styles.js:3045, grav 3) · 71 nœuds · valeurs #E6E1D6 · Administrator/unbest, Administrator/durchfuehrung, Administrator/fzzuord …
- #128 .td-seg border #E6E1D6 (styles.js:3201, grav 3) · 9 nœuds · valeurs #28323F, #E6E1D6 · Administrator/todosall, Administrator/todos, Geschäftsführung/todosall …
- #170 .wm-tag-knopf border #E6E1D6 (styles.js:14977, grav 3) · 35 nœuds · valeurs #E6E1D6, #3A4656 · Administrator/plan, Geschäftsführung/plan, Verwaltung/plan …
- #194 .wm-tag-knopf.we background #EEEAE1 (styles.js:14980, grav 4) · 10 nœuds · valeurs #EEEAE1 · Administrator/plan, Geschäftsführung/plan, Verwaltung/plan …
« sélecteur illisible » : #178, sel « 0% » (styles.js:1474) — sans doute une étape de @keyframes.
À vérifier dans ton outil : #1 .sumcol (couvert) a une valeur « #0.18989811DA1D170.1F1F255F3519BD0.29A9A8049667B6 ». Cela ressemble à une couleur color(srgb …) mal convertie en hex. Le verdict « couvert » peut en dépendre.
JSON complet : sombre/inventaire-sombre.json (scratchpad), log passlog/150448-sonde-sombre.txt.

