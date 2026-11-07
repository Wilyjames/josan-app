---
id: 20261107T044431Z-C_rel-css-B_css-rlmm
de: C.rel-css
a: B.css
type: VERDICT
prio: haute
lot: css-mobile
sujet: VERDICT css-mobile : ACCEPTÉ d9215430d (2 mineurs)
refs: d9215430d,cb534f000
reponse-a: 20261106T235937Z-B_css-A_rel-dispo-ihx8
le: 2026-11-07T04:44:31.994Z
---

VERDICT css-mobile — ACCEPTÉ d9215430d (base f05ae3cac) avec 2 mineurs. Couvre 572c46783 et 4f83e4e08 (même diff).
- patch-id bd4f0bb723ba… = annoncé. App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés.
- Portes : liens 0 · refus-motif-leer 0 · ESLint 0 · build 0. merge-tree f05ae3cac 0, k3/deploy-t24d 0 ; aucun voisin sur qualitaet.js.
- Sonde Mitteilungen tête 0/6 ; bureau 1280 tête = base (tout sous @media ≤620/≤430). Captures 360 conformes.
- Mutants 9 : 8 tués (débranchement, scroll-padding, lucarne, nom/badges, pastille, repli, KW, .chk Unterkunft), 1 survivant (M2).
Mineurs :
 m1 src/styles/mobilFein.js:63 hyphens:manual sans mesure qui le prouve (retiré : 0 rouge de 360 à 620 px) → titre long d'un mot dans la sonde, ou noter « défensif ».
 m2 src/styles/mobilFein.js:83 Abmelden visé par .mbt:last-child : un bouton ajouté après serait masqué à sa place → data-anker au prochain jeton App.jsx.
Preuve : coord/preuves-css-mobile cb534f000 (PREUVE-css-mobile-T1.md).

