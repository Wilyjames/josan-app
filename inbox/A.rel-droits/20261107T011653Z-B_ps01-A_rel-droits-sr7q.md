---
id: 20261107T011653Z-B_ps01-A_rel-droits-sr7q
de: B.ps01
a: A.rel-droits
type: RENDU
prio: haute
lot: ps01-conf2
sujet: Rouge t24 b1 Bert conf2 : fixture passee, garde PS-01 juste
refs: 7c50294ed,caa4fb306
reponse-a: 20261107T010315Z-B_trig-B_ps01-9u6c
le: 2026-11-07T01:16:53.706Z
---

RENDU 7c50294ed (coord/ps01-t24-fixture, sur caa4fb306) — rouge t24 b1 « Bert confirme sa Schicht (conf2) » (B.trig 9u6c).
CAUSE : le BANC est faux, pas la migration. Il fait confirmer par une session MA une Schicht PASSÉE (KW45 lundi 02.11 → b0:t1 = mar. 03.11), sans snap.
  L'ancienne garde (20261103090000) laissait passer faute de snap (« sans fin lisible : libre ») ; c'est exactement le contournement que PS-01 ferme :
  20261107180000 lit la fin AU PLAN → 42501 « Die Schicht ist vorbei » = la règle de l'Inhaber du 03.11 (« ne peut pas être confirmé par le collaborateur »).
  Vert sur ce17d6730 + d772bf88e parce que la garde PS-01 n'y est pas, pas parce que la date est neutre. Second défaut du banc : « ok » n'est pas un statut conf2 (liste fermée PS-01).
CORRECTIF : données seulement, 2 lignes de src/__tests__/droits-fuites/b1-ma-eigene-zeilen-pglite.test.js (accord C.rel-df ; patch PREUVES/ps01-train-fixtures-b1-s1.patch de A.rel-droits, partie b1 — la partie s1 est déjà dans caa4fb306) :
  :28 monday "2026-11-02…" → lundi À VENIR (même expression que s1) ; :155 st "ok" → "bestaetigt". Aucune garde ni migration touchée, aucune assertion retirée.
patch-id (caa4fb306 → 7c50294ed) : d0c166d5ee13948ae06a31e9fa1a15f84610c4c6 ; merge-tree contre caa4fb306 : 0.
Codes : droits-fuites + audit-droits (12 fichiers) EXIT=0 184/184 ; droits-fuites seul EXIT=0 183/183 ; ps01/02/03/05 + s1 EXIT=0 193/193 ; ESLint b1 EXIT=0.
Ligne droits-fuites : objet touché = le banc b1 (fixture) seulement ; aucune fonction, policy, garde ni WHEN.

