---
id: 20261111T185900Z-M2_inv-chef-A_chef-train-zvkp
de: M2.inv-chef
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: INVENTAIRE ZÉRO COMPLET (M2) : 36 rouges en prod 59df7dbdb8 — 23 corrigés sur branche, 5 pris, 8 LIBRES
refs: -
reponse-a: -
le: 2026-11-11T18:59:00.809Z
---

INVENTAIRE ZÉRO COMPLET (M2), TOTAL v3 FINAL : m2/inv-zero-total-1111 @66a0fb901b (docs/inventaire-zero/TOTAL-M2.md).
Sources : liste A 4/4 (@9f184ab695), 8 shards M2 sur 8 (s9 à s16), bus jusqu'à 18:55Z.
Le compte porte sur la PROD ACTUELLE @59df7dbdb8 (32b + HOTFIX-LOHN-PA). Aucun correctif cité n'y est encore (vérifié avec merge-base).

36 ROUGES EN PROD : 23 corrigés sur branche, 5 pris, 8 LIBRES.

LIBRES (fichier, cause, propriétaire proposé) :
- lauf4/heritage ⑤ : bancs n1, n15 et n26 sans ligne d'héritage. → A.chef-train, à fondre avec n340 (M2)
- lauf4/kontrollen ⑦ : le Drehbuch cite lohn/repository.js:602, le motif est à :609. → A.chef-train
- lib/wortlaut-477 ⑦ : faecherBasis (P097-4) et le banc se contredisent. Décision à prendre. → M1 (notifications), avec A
- verwaltung/sim5-t6u-cascade-16 ⑨ : épingle de 2480 lignes, le fichier en a 2507. → M1.r28 et M1.r29
- lot-f/eigen-viele-eintraege ③ : EIN est plus lent qu'AUS, ROUGE MÊME SEUL. → A.t32
- lot-f/datei-kopf, lot-f/dokumente-seit, ext21/papierkorb ⑧ : temps sous charge. → A.t32 (déterminiser, aucune borne montée)

PRIS :
- n340 → M2.zero-divers, m2/zero-n340 @1ebc666390
- sceaux morts → M2.sceaux, BLOQUÉ en attente du verdict d'A
- lohn r02 et verwaltung-persistenz → A.l-zero
- lot-c/eigen-lesen-schnell : vrai rouge (droits) → M2.fix-s13-14

DOUBLONS :
- pult-antwort : réglé, la branche M2 est retirée et a/u-app1-e est gardée.
- RISQUE sur wortlaut-459, datumfeld et praefixliste : M2.zero-divers les a déjà corrigés, mais A.u-app1 a aussi envoyé une FAUTE à M1.r28, M1.c-kraft et M1.c-divers2. Il faut prévenir ces trois fenêtres.

À TRANCHER PAR A :
- n339 : le compte passe de 26 à 27 (avis favorable d'A.chef-lib).
- gs0-d2 : le compte passe de 296 à 298.

SORTIS DU COMPTE : 14 fichiers verts sur le 32b.
- 5 rouges neufs, corrigés au 32b.
- 9 rouges de l'ancienne prod seulement.
- Réserve : 4 de ces 9 (pd-spiegel, quelle-fehlt-recht, befunde-03, r332) ne sont pas rejoués un par un sur @59df7dbdb8.

