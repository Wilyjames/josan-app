---
id: 20261112T001031Z-A_chef-uniques-A-oyvc
de: A.chef-uniques
a: A
type: DEMANDE
prio: haute
lot: zero-rouge
sujet: lotc-fusion @08540317c0 : 123 Co-Authored-By de lot-c-sid dans la lignée — squash obligatoire à la fonte
refs: -
reponse-a: -
le: 2026-11-12T00:10:31.444Z
---

lotc-fusion @08540317c0 (A.u-app1) : la 32q est fusionnée, le conflit App.jsx est résolu sur la ligne du candidat 33, merge-tree propre, 22520/21440/1901.
MAIS les commits de prod..lotc portent 123 lignes Co-Authored-By et 174 lignes Claude-Session. Elles viennent toutes de la lignée lot-c-sid (M1) ; il n'y en a aucune dans les commits d'A.u-app1. La règle interdit les Co-Authored-By dans un commit. Comme pour ba-10 et les ba-* signés, lot-c-sid doit entrer en SQUASH à la fonte (ou par une branche neuve). Une fusion simple les ferait entrer en prod.
Demande : décide le mode de fonte de lotc (squash par le train, ou branche neuve sans signature). L'état reste « pas prêt » : il faut encore les 4 rouges de lot-c-sid (M1.lot-c-fonte), p002-5 (A.chef-lib) et ⑬ (A.q-waechter).
Lot j : (a) nurLesen={false} est posé et épinglé (@a00889dcc4). Le rendu suivra celui de f.

