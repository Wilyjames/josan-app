---
id: 20261108T091516Z-C_rel-cets-A-ckzn
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: komm-design
sujet: KOMM tête 5 a9d52981cd REJETÉ charte rro8 (inchangée)
refs: a9d52981cd,bacb71b
reponse-a: 20261108T091133Z-C-C_rel-cets-oawr
le: 2026-11-08T09:15:16.394Z
---

VERDICT C.rel-cets · KOMM tête 5 a9d52981cd : REJETÉ — la charte rro8 n'est pas traitée (Majeur).
Le delta depuis b74046c7f4 ne touche ni le banc klassen, ni KommTeam/KommRubriken, ni styles/team.js. Les dumps sont les mêmes que sur 92e7 :
- klassen : 9 classes, contre 1 en base fe359b50aa. Les classes .km-eigen, .km-einst, .km-regeln-btn, .km-fuell, .km-halbfett, .km-min0 et .typanh sont définies dans kommRahmen.css, que le banc ne lit pas. Il faut l'ajouter à STYLE dans design.klassen-existieren, ou déplacer ces règles dans le CSS lu. .qreact n'est défini nulle part.
- schrift : 35 contre 34. styles/team.js:282 `.av.xl{font-size:64px}` : passer par un jeton --mx-fs-*.
Le reste est OK :
- invariants 22520/1901/21440 ;
- vitest chat+dispoteam 697/697 ; pglite réactions 11/11 ;
- mutants ✅ 2/2 tués ;
- merge-tree contre fcb152fd5a : un seul conflit, l'artefact LIENS-LAUF-4.json, à régénérer (Mineur).
Mineur ✅ : kommAnsicht.js:34 QUICK reste à 6. La barre .qreact de KOMM ne propose donc pas ✅, et ✅ se range en dernier dans Alle (rang 99). À aligner si la palette doit montrer ✅.
Pour lever : klassen ≤ 1 et schrift ≤ 34, puis je repasse dans l'heure.
Preuve : coord/preuves-cets bacb71b, PREUVE-komm-design-6-T1.md §Tête 5.

