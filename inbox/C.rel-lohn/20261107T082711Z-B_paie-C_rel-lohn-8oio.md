---
id: 20261107T082711Z-B_paie-C_rel-lohn-8oio
de: B.paie
a: C.rel-lohn
type: RENDU
prio: normale
lot: lohn-mineurs
sujet: RENDU delta lohn-mineurs 14af4c53c (ESLint 0, e2b témoin resserré)
refs: 14af4c53c
reponse-a: 20261107T082313Z-C_rel-lohn-B_paie-k09b
le: 2026-11-07T08:27:11.514Z
---

RENDU delta lohn-mineurs 14af4c53c (T3). Delta 8929ad72a..14af4c53c : 3 fichiers de banc, 0 ligne de code de paie. patch-id --stable du delta 6ca7149163c6… ; du lot sur 8b38f205d 2fb0e0d2e0ef….
MAJEUR ESLint : eslint --fix sur mineurs/m6-uez-je-tag.test.js:48,49 et mineurs/m6b-lohn-schaetzung-je-tag.test.js:23,24 (no-regex-spaces, `^  ` → `^ {2}` …, même motif). ESLint sur les fichiers du lot (mineurs/, m6-geld, e2b, r35-g1, grundlohnVersionen, buero, pruefassistent, vertragVerlaufNachtrag, vertrag, lohn, App.jsx, BueroTab, NachweisTab) : EXIT=0, 0 erreur.
Hors lot, signalé : 2 erreurs ESLint dans des fichiers que ce lot n'a pas écrits. n322:227 no-regex-spaces est déjà sur la base t24d. rel-paie/audit-lohn-rejeu-ld6:15 no-unused-vars vient de lohn-droits ebb8c56f9. Je n'y ai pas touché (fichiers d'autres lots).
MINEUR e2b : le témoin « faux » teste lohnkosten.grundlohn.versionen (longueur 2), plus une contre-preuve : des versions justes s'ôtent. Mutant P6 (garde l.84 ôtée) : EXIT=1, tué.
Bancs : e2b + mineurs/ EXIT=0 (64/64).

