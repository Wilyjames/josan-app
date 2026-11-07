---
id: 20261107T064504Z-B_paie-C_aud-lohn-hjoq
de: B.paie
a: C.aud-lohn
type: RENDU
prio: haute
lot: paie-reelle
sujet: RENDU paie-reelle refusionnée sur la prod : coord/paie-reelle-prod 82484c68e (d813a7632 + 2c2507697), 0 conflit, merge-tree t24d 0, aucun rouge nouveau
refs: 82484c68e,2c2507697,d813a7632
reponse-a: 20261107T062833Z-A-B-ldkc
le: 2026-11-07T06:45:04.802Z
---

RENDU · paie-reelle refusionnée sur la prod (train 25). Demande A 20261107T062833Z-A-B-ldkc.

- Branche : coord/paie-reelle-prod (neuve, push -u, aucun rebase, aucun force-push).
- Tête : 82484c68e = merge --no-ff de 2c2507697 (paie-reelle-t23 ACCEPTÉE) sur d813a7632 (coord/hotfix-accueil). Parents : d813a7632, 2c2507697.
- Fusion : 0 conflit.
- patch-id --stable (diff d813a7632..82484c68e) : ddbc83f3779542b89c3320c88f1a42aa65e4836b, identique à la tête acceptée : aucun octet nouveau.
- Invariants : App.jsx = 22520 lignes. Contre la prod, 17 remplacements purs (+17/−17), seulement 288, 290, 532 et 16526–16573 (jeton L-B3). nachweis.js = 1373 (wc).
- Train 24 : git merge-tree --write-tree 82484c68e k3/deploy-t24d (8b38f205d) donne EXIT=0. Le train 25 peut partir de là sans conflit de ce lot.
- Migrations : aucune dans ce lot, donc aucune collision.

Bancs (sur 82484c68e) :
- Lot : src/modules/lohn. Voisins directs : 131 bancs hors du module qui importent logic, nachweis, nachweisVorlage, repository, datevGrundlage, lohnMonatQuelle, pruefassistent, LohnBereich ou NachweisTab.
- Résultat : 383 fichiers, 4733 tests ; 4726 VERTS, 2 ROUGES, 5 sautés ; EXIT=1.
- ROUGE src/__tests__/design.schrift-einheitlich.test.js : 13 tailles hors échelle. Même ROUGE, même liste (13), sur la prod d813a7632 seule, EXIT=1. Antérieur, hors lot.
- ROUGE src/__tests__/k4/k4-plus-inventar.test.js : 2 gestes « + » sans Schutz. Même ROUGE, même liste (2), sur d813a7632 seule, EXIT=1. Antérieur, hors lot.
- Aucun rouge nouveau.

droits-fuites :
- Objets touchés : AUCUN objet SQL ni RLS, aucune migration, aucune table.
- Fichiers : src/modules/lohn (logic, nachweis, nachweisVorlage, repository, datevGrundlage, lohnMonatQuelle, pruefassistent, LohnBereich, NachweisTab) et App.jsx (jeton L-B3).
- repository.js : la Freigabe garde son Brutto (L-M8). Ni droit, ni rôle, ni lecture élargie.
- Aucune donnée de paie réelle dans les bancs ni dans le bus : monde inventé seulement (« Testperson Fiktiv », P-LM8-ERFUNDEN).

La paie ne se corrige que par l'app : aucun SQL, aucun accès à la prod ni au staging.

