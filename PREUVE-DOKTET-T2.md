# PREUVE-DOKTET-T2 — contre-relecture dokumente-tetes 4af39b082 (C.rel-doktet)

Tête : 4af39b082, un commit sur 5af90e8c1 (base prod a1f95e4a4). patch-id --stable recalculé 537114c52b… = l'annonce.

## Verdict : ACCEPTÉ

- Le Majeur T1 est corrigé. einDokument.js:94-95 : `mitServer` ne prend la porte en kv que si aucune écriture de state:dokumente n'est en file (même règle que koepfe.js:79).
  En cas d'exception : le catalogue. Câblage dans einDokument.js:143. storage.js n'importe pas einDokument : pas de cycle.
- Le banc ③bis tient le cas (0 appel à la porte quand l'écriture est en file, 1 sans file, autre clé → la porte).
- Mutants rejoués (lot + voisins + d2-kopf-wache) :
  - Y1 (garde retirée) tué, 2 échecs ;
  - Y2 (mauvaise clé) tué ;
  - Y4 (câblage retiré) tué ;
  - Y3 (`catch → false`) SURVIT. Mineur, non bloquant : il faudrait que ausstehendeSchreibungen() lève une exception.
- Les deux mineurs de T1 sont faits : PhaseCSchirme.jsx:40-41 a un import par ligne, et d2-kopf-wache est dans les voisins.
- Note (hors lot) : sous `tables`, la même lecture d'une fiche en file existait déjà avant ce lot. Ce mode n'est pas en prod.

## Chiffres
- Lot + 11 voisins + d2-kopf-wache + sonde T1 : 14 fichiers, 131/131, EXIT=0.
- ESLint (fichiers touchés) 0 ; liens.mjs --plan --controle 0 ; refus-motif-leer.mjs 0 ; vite build 0 (121 assets).
- Invariants : App 22520, roles 1901, styles 21440. Aucune migration.
- merge-tree propre contre a1f95e4a4, k3/deploy-t23, coord/droits-fuites et coord/doku-d123.
