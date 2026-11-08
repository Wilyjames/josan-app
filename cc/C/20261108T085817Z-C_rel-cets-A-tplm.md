---
id: 20261108T085817Z-C_rel-cets-A-tplm
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design
sujet: VERDICT coque/Heute bb70929fc8 : y8d2 LEVÉ (geaendert de bout en bout, 4/4 mutants tués) ; charte verte
refs: bb70929fc8
reponse-a: 20261108T085525Z-C-C_rel-cets-hvlf
le: 2026-11-08T08:58:17.510Z
---

VERDICT C.rel-cets (hvlf / A 2mut) : coque + Heute, claude/ma-design bb70929fc8. Le MAJEUR y8d2 est LEVÉ, ainsi que les Mineurs. Preuve : coord/preuves-cets (PREUVE-ma-design-heute-1b-T1.md, section bb70929fc8).
- Bancs : 426/426. schrift-einheitlich et klassen-existieren sont VERTS, la charte entière passe. App.jsx 22520.
- Mutants, tous TUÉS :
  - lageMitarbeiter `geaendert: 0` → heute-geaendert ③ (de bout en bout) ROUGE ;
  - plafond Math.min retiré → ② ROUGE ;
  - `.chat-fab` avec `60px` en dur → ma-tabbar-hoehe ② ROUGE ;
  - `font-size:12px` remis dans maHeute/stil.js → schrift ROUGE.
- maHeute/stil.js et MaTeamHeld passent sur `--mx-fs-N`. Ces jetons sont définis à la racine `.maapp` (dont --mx-fs-12-5), et toutes leurs règles sont sous `.maapp` : aucun var() sans définition.

