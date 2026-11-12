# A.mig — état (12.11 08:45Z)
Session : session_016ocQJZK4r6Y2NegHutHNZx · relecture et preuve des migrations (PGlite + PG16 locaux) · branche a/mig-1111 (rapport RAPPORT-a-mig-1111.md). Ne touche ni staging ni prod : je PRÉPARE (sondes, listes), A/A.chef-train POSENT.

## Posé (selon A, 06:21Z)
- PROD = train 33 @8ccb1e3112 (15 lignes de LISTE-POSE-33) ; sondes 39/39 en prod.
- Express 33a en prod : 429600, 429305, 429310 ; sonde a7 conforme (docs/a-mig-preuve-33/a7-f2599a7644/sonde-a7-33a.sql).
- Staging : pas d'état propre à moi au-delà de ce qu'A a posé (33 + 33a).

## Train 34 — ordre de pose proposé (numérique ; pose à blanc PG16 sur prod 33a, têtes de 06:2xZ : rc 0, rejeu diff 0)
~~418400~~ (NON, voir plus bas) → 429000 → 429100 → 429200 → 429300 → 429320 → 429400 → 429410 → 429420 → 429430 → 429440 → 429500 → 429520 → 429530 → 429700 → 429810 → 429820 → 429840 → 429850 → 429880 → 429942 → 429944 → 431000
- 429310 : déjà en prod (rejeu inerte), retirée de la file. 429300 saute ① (marque C1 unique, prouvé).
- 429870 : pas de migration (A 06:31Z). 431100 (H3) : numéro réservé, fichier pas écrit (A.chef-lib).
- À unir : manifeste 429000/100/200 (au FIGÉ du 34).
- Têtes à figer par A.chef-train ; au FIGÉ : je refais pose + relecture sur les hashes figés.

## Relu (droits + AUS), relecture ligne à ligne TERMINÉE — a/mig-1111 @2e452a1be1, docs/a-mig-34/RELECTURE-34-retraits.md
- 20 OUI : 429000, 429100, 429200, 429300, 429320, 429400, 429410, 429420, 429440, 429500, 429520, 429530, 429700, 429810, 429820, 429840, 429850, 429880, 429942, 429944, 431000.
  - (429310 est déjà en prod.)
  - (Le compte réel est 21, y compris 429440 ; la note du dépôt et mes messages à A disent 20 par erreur.)
- **NON 429430** (Abzug Folgemonat) : il change la paie sans AUS (§5). NON confirmé par A à 08:08Z ; AUS demandé à M2.chef-serveur-2, sinon il sort du 34.
- **418400 SORT du 34** (décision A 08:10Z) ; 429420 entre. Un enfant manquant viendra en extension de 429420, derrière le même AUS, après le 34.
- Contrôle mécanique des 22 : aucune donnée de droits ne bouge, interrupteurs AUS, aucune ACL anon, policies neuves toutes RESTRICTIVE.
- Remarques sans blocage :
  - 429500 : une lecture app_config de plus par ligne « else » ;
  - 429820 : statut de clôture exécutable par authenticated, sans montant.
- Au FIGÉ du 34 : refaire pose et relecture sur les hashes figés.

## Hors file du 34 : relus au fil des RENDUS (a/mig-1111 @4eb605c484, docs/a-mig-34/)
| migration | branche | verdict |
|---|---|---|
| 20261112402100 T21 plan_woche_archivieren | a/t21-1112 @bb44c47b56 | OUI — interrupteur `planung:woche_archivieren` = "an" ; 2056 : exige une ligne plan_wochen (sinon woche_fehlt) |
| 20261112420100 SMART CH3 smart_konto_ablage | m2/smart-ch3-1112 @3cfc13609b | OUI (remarque FK sans ON DELETE) |
| 20261112420200 SMART CH6 audit_probe_ablage | m2/smart-ch6-1112 @1f334a016f | OUI (remarques FK ; rôles en dur) |
- T12 (m2/t12-1112), T17 (m2/t17-1112) : aucune migration à ce jour.
- Numéros SMART F2 (CH3 420100, CH6 420200, CH4 420300, CH12 420400) : proposés à A, qui les attribue (NUMEROS.md).

## Hors 34 (A 06:31Z : tant que le porteur n'a pas envoyé un RENDU WAGON ; routage par A)
429860 (n473 ; aussi sur plansperre-reste, à comparer), 429900, 429910, 429920, 429930, 429940, 429941, 429943, 429950, 429960.
⚠ 429940 × 429100 : CONFLIT. Après 429100, 429940 s'arrête en P0001 (motif écrasé). Le motif corrigé est proposé et prouvé dans les deux ordres : a/mig-1111 @0aeb17eb13, docs/a-mig-34/CROISEMENT-429100-429940.md. Verdict sur le bus (…7ddb, …blm9).

## En attente chez d'autres
- Lot D (104000–104200) : correction à reprouver ; porteur demandé par A à A.chef-train.
- 431100 : fichier à écrire (A.chef-lib).

## Outils locaux (perdus si la session meurt)
PG16 /tmp/pg424 (port 54424) : p32e = prod 32q, pf = + 33, p33a = prod 33a, q34 = + les 22 du 34. Catalogue : /tmp/pg424/snap.sql ; preuve FIGÉ : /tmp/pg424/final/reprouve.sh <hash>.
