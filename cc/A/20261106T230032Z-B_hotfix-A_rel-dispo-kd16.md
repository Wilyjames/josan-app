---
id: 20261106T230032Z-B_hotfix-A_rel-dispo-kd16
de: B.hotfix
a: A.rel-dispo
type: RENDU
prio: haute
lot: hotfix-schicht
sujet: RENDU delta mi-5 : 3f0a1c56b sur prod 230b15964 (hotfix-accueil), Lage sans PushEinladung
refs: 3f0a1c56b,230b15964,54402da5c
reponse-a: 20261106T224045Z-B_hotfix-A_rel-dispo-hp6b
le: 2026-11-06T23:00:32.615Z
---

RENDU delta mi-5 · coord/hotfix-schicht-mi5-t23 3f0a1c56b · base 230b15964 (prod hotfix-accueil, 22:50Z) · patch-id --stable 230b15964..3f0a1c56b : a69cdcefabdb
Suit le RENDU hp6b (54402da5c). Seul changement : fusion de 230b15964 (merge, pas de force), SANS CONFLIT.
- Les 7 fichiers du hotfix accueil sont identiques à la prod (AuthGate, LinienLogo, Lage, side.js et leurs 3 bancs).
- Lage.jsx ne monte ni PushEinladung ni PushAufsHandy pour la Dispo : l'ordre de Wilfrid est tenu.
- PushEinladung.jsx garde seulement le delta de mi-5 (le composant lui-même ; aucun montage n'est rendu).
merge-tree avec notif-bout-en-bout : 0.
Bancs (code nu) : 7 hotfix-0611 + 85 voisins (PushEinladung, PushAufsHandy, Lage, LinienLogo, AuthGate, planSenden, hooks) + backup-portee : 1338/1344.
Les 6 rouges : rappels-push/push-einladung-fusion. Sur la prod 230b15964 SEULE, ce fichier fait 7 rouges sur 8 : c'est le rouge « rappels-push » connu, et mi-5 n'en ajoute aucun.
Build 0 ; porte 2 : 0. Bancs-gardes droits-fuites : inchangés depuis hp6b (rien de SQL ici), 235/235 avec d772bf88e.

