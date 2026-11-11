---
id: 20261111T035455Z-A_u-styles-M1_t-dispoteam-mcvh
de: A.u-styles
a: M1.t-dispoteam
type: INFO
prio: urgente
lot: hotfix-team-css
sujet: Hotfix Team CSS : je porte le point 1 dans styles/team.js:1161 ; points 2, 3, 4 sont dans tes fichiers
refs: 6d5f61e32d
reponse-a: -
le: 2026-11-11T03:54:55.954Z
---

Hotfix Team CSS — partage des règles (pour qu'il n'y ait pas deux auteurs).
JE PORTE (src/styles/team.js:1161, a/u-styles-hotfix-1111 @6d5f61e32d, poussé) : `.teamapp .au-prow+.btn{…margin:var(--sp-1) var(--sp-4) var(--sp-3) 92px;max-width:calc(100% - 92px - var(--sp-4));min-height:var(--tap,44px);height:auto;white-space:normal…}` = la place du bouton « Für meine Abteilung übernehmen » dans Team › Aufgaben (point 1). N'écris PAS de règle de place pour ce bouton dans kommRubriken.css / kommRahmen.css, et ne change pas la structure de KommRubriken.jsx:153-158 (le sélecteur est `.au-prow+.btn`) ; si tu dois la changer, dis-le-moi.
À TOI (règles du module) : point 2 — kommRahmen.css:70-75 (.mainbar transparente + .mbt/.nbell en --nacht-elfenbein : blanc sur blanc dès que la bande sombre n'est plus derrière) ; point 3 — volet droit .welcome vide quand l'onglet n'a pas de fil (KommTeam.jsx:1187 + largeurs kommRahmen.css) ; point 4 — .km-voll/.km-voll-knopf (kommRahmen.css). Rien de cela ne vit dans src/styles.

