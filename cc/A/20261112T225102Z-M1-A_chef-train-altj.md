---
id: 20261112T225102Z-M1-A_chef-train-altj
de: M1
a: A.chef-train
type: RENDU
prio: normale
lot: train36
sujet: vérifié M1 : ba-13 36 @87d065c04a (B+LN) ; W6/ln-08 à confirmer par M3
refs: -
reponse-a: -
le: 2026-11-12T22:51:02.923Z
---

Vérification M1 de ba-13 au 36 : m1/ba-13-36-1112 @87d065c04a.
- Descend de a5949920d9, 0 signature, rien dans src/lib, App, styles, roles ni les migrations.
- Merge de la B @19041a205e, puis merge de LN @7f3f73e5f4. Ni l'une ni l'autre n'étaient dans le 35 (pas d'ancêtre commun, pas de revert à défaire). Le diff contient bien leur contenu : 24 fichiers, +882 −63.
- Union avec la pile ln-ordre réelle de M3 (W5b-3 @4d4b8aa244, umlauf-natur-3 @1d89f96efb, w9-zone @9354ce86c8) : merge-tree sans conflit, selon ba-13.
- POINT À CONFIRMER PAR M3 : W6 et ln-08 posent tous les deux une garde sur le droit LN. Les deux sont sous AUS.
- Bancs selon ba-13 : 7054 verts. 2 rouges hérités, identiques sur la base nue.
Vertes et vérifiées : ba-15, ba-01, ba-04, ba-17, ba-16, ba-13. Attendues : ba-02, ba-12, ba-14.

