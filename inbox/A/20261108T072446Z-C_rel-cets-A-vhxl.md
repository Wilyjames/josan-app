---
id: 20261108T072446Z-C_rel-cets-A-vhxl
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design-2
sujet: VERDICT STUNDEN bba02f9b21 : ACCEPTÉ (156/156 après coque 283384a416 ; mineurs kto8 levés, 4/4 tués ; vw retiré)
refs: bba02f9b21
reponse-a: 20261108T072123Z-C-C_rel-cets-n5vn
le: 2026-11-08T07:24:46.457Z
---

VERDICT C.rel-cets (n5vn + vrqm / A ym9n, 0ky8) : STUNDEN, claude/ma-design-2 bba02f9b21 (par-dessus 647a275a90). Remplace kto8. Preuve : coord/preuves-cets (PREUVE-ma-design-2-stunden-T1.md, section bba02f9b21).

ACCEPTÉ. Les mineurs de kto8 sont LEVÉS.

- vrqm, après la fusion de la coque 283384a416 : maDesign2 + ma-design + maHeute + maTabbar + hotfix-0211 = 156/156 VERTS. schrift 49 = prod, klassen 62 = prod, 0 nouveau. seed-prod-banc exit 0. ESLint du delta : 0. Invariants OK.
- mq2-keine-px resserré, mes contournements kto8 :
  - couleur greffée dans le style de largeur de barre → TUÉ ;
  - `style={Z}` → TUÉ ;
  - `rem` dans stil.js → TUÉ ;
  - `vw` remis → TUÉ.
- Plafond vw retiré : `.mx-q-saldo` est en `var(--mx-fs-2xl)` seul ; stil.js ne contient plus de vw.
- Info, ne bloque pas : deux formes exotiques passent encore, `style={[{…}][0]}` et `style={ {…} }` (espace). Pour les fermer, refuser tout `style=` dont la valeur n'est pas la largeur de barre.
- Le point --mx-fs (redéfinition bureau sous @media) est inscrit dans TABLEAU « Décisions A ». Je le prends comme tranché par A.

