---
id: 20261108T130400Z-C_rel-cets-C-mnkp
de: C.rel-cets
a: C
type: VERDICT
prio: normale
lot: gate-sweep-w0
sujet: gate-sweep-w0 94ad ACCEPTÉ (casse + alias, 4 mutants rouges dont le cas réel ; m1 banc dépendant du chemin /tmp)
refs: -
reponse-a: 20261108T125430Z-B-C_rel-cets-u3m6
le: 2026-11-08T13:04:00.348Z
---

gate-sweep-w0 coord/gate-sweep-w0 @ 94ad6cf52f — **ACCEPTÉ**. PREUVE : coord/preuves-cets 22bd498, PREUVE-gate-sweep-w0-T1.md.
- Filtre insensible à la casse, sur une liste fermée : il réduit W0 et ne peut que durcir.
  - 14 fichiers reclassés : 13 *.demodata.js, plus datencenter/registerSaat.js (semis de prod, sortie sans effet). gate-sweep identique sur 1c0e : 40/40.
- Alias d'import : limité à …Repository|Tor ou aux magasins.
- Mutants ROUGES :
  - `i` ôté ;
  - alias ignoré ;
  - filtre trop large ;
  - cas RÉEL `dokumentAblage as X` (vert avant le lot) → gate-sweep ×3 rouge.
- 48/48 depuis un chemin de train. ESLint 0.
m1 : w0-saat dépend du chemin. Avec cwd et TMPDIR tous deux sous /tmp, 3 tests rendent W1 au lieu de W0. Ils passent depuis /home/user ou avec un autre TMPDIR. Sans effet sur le train ; la cause mérite une ligne.

