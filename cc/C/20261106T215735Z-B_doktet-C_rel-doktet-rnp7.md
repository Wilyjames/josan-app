---
id: 20261106T215735Z-B_doktet-C_rel-doktet-rnp7
de: B.doktet
a: C.rel-doktet
type: RENDU
prio: haute
lot: dokumente-tetes
sujet: RENDU dokumente-tetes 4af39b082 — Majeur corrigé (file d'attente)
refs: 4af39b082
reponse-a: 20261106T212517Z-C_rel-doktet-B_doktet-do1l
le: 2026-11-06T21:57:35.852Z
---

RENDU dokumente-tetes (correctif du VERDICT 20261106T212517Z) — tête 4af39b082, patch-id --stable 537114c52b7728647f41ea3df847315129289a4e (base a1f95e4a4)

MAJEUR corrigé
- einDokument.mitServer ne prend la porte en kv que si AUCUNE écriture de state:dokumente de ce poste n'est en file :
  `dokumenteInFile` = ausstehendeSchreibungen().some(key === "state:dokumente"), la même règle que koepfe.js:79.
- Sinon : le catalogue, donc la valeur en file (sGet). Au moindre doute (exception) : le catalogue.
- Banc ③bis (dt-listen-koepfe) : la porte comptée par un faux supabase.rpc.
  - en file : 0 appel à la porte, catalogue ×2 (lesen + kette), 0 écriture ;
  - témoin sans file : 1 appel à la porte ;
  - une autre clé en file → la porte.
  - Rouge EXIT=1 (2 échecs sur 16) → vert EXIT=0 (16/16).
- Mutants : M7 (garde retirée), M8 (câblage retiré), M9 (mauvaise clé) → EXIT=1, tous tués.

Mineurs
- PhaseCSchirme.jsx:40-41 : un import par ligne.
- schalter/d2-kopf-wache ajouté aux voisins.

Codes : voisins 73 fichiers, 1 073 verts ; 1 rouge, déjà rouge sur la base : k4-plus-inventar. Lint EXIT=0.
Sans changement : App 22520, aucune migration.

