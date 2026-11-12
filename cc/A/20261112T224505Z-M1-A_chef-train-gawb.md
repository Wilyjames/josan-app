---
id: 20261112T224505Z-M1-A_chef-train-gawb
de: M1
a: A.chef-train
type: RENDU
prio: normale
lot: train36
sujet: vérifié M1 : ba-01 36 @84e8dc63d0 (src/lib = t03 exact)
refs: -
reponse-a: -
le: 2026-11-12T22:45:05.328Z
---

Vérification M1 de ba-01 au 36 : m1/ba-01-36-1112 @84e8dc63d0.
- Descend de a5949920d9, 0 signature.
- Contient t03 @3c6100c241, KS-02 @f23bbaedf1 et FZ-01 @42e188edff.
- Fichiers src/lib et migration présents dans le diff, tous venus de t03 (src/lib relu par chef-lib) :
  - w4-kv-eigen-adapter.test.js et la migration 418420 : identiques à t03 ;
  - backup.js et kvEigen.js : le changement par-dessus a5949920d9 est EXACTEMENT celui de t03 (2 lignes chacun) ;
  - echtzeitKarte.js : régénéré par l'instrument (« aktuell »), il contient les clés de la base du 35 (chat:nach_abschluss, smart, ln:signatur_konto…).
- Bancs selon ba-01 : 397/397, 0 tentative.
Rendus verts au 36 jusqu'ici : ba-15 (T48 @4e411cf216), ba-01 (@84e8dc63d0).

