# ORDRE DE MONTAGE DU 38 — préparé par M1.ba-24 pour chef-38 (ordre M1 09:25Z), 13.11 ~09:40Z

Base des essais : a/train37-1113 @b003a4f881 (tête du 37). a/train38-1113 N'EST PAS créée : M1 donne le sha de base après la prod du 37.
Merges À BLANC : `git merge-tree --write-tree --name-only <b003a4f881> <tête>` (rien d'écrit, rien de poussé). Conflits LISTÉS, PAS résolus.
Aucun conflit ne touche drehbuch, BEWEIS, JOURS-BANC ni JOUBAR. App.jsx est touché par UN SEUL wagon : A2-ma-19.

## ⚠ Numéros de migration (à trancher par A.mig AVANT le montage)
La plus haute migration du 37 est 20261113432400. Toute migration d'un wagon du 38 qui a un numéro PLUS PETIT
est hors ordre, comme T24 au 37. A.mig dit, pour chacune : renommage par `git mv` (corps identique, md5 gardé)
ou ordre de pose déclaré.
- Plus petites que 432400 : 401800/401810/401820 (T18) · 418450 (t06 via ba-02) · 418480 (T02) · 420600/420800 (smart-ki) ·
  420700/431250/431260 (ba-03 lot 1) · 431440 (A2') · 432320 (t06) · 432350 (fileindex) · 432360 (a2-droits) · 432370 (T07).
- Plus grande : 432410 (A3-01).

## 1. Migrations, dans l'ordre des numéros (sous réserve d'A.mig)
| ordre | lot | tête | migration(s) | merge à blanc sur b003a4f881 |
|---|---|---|---|---|
| 1 | T18 sauvegardes | m1/t18-sicherung-1113 @cb8000f4a5 | 401800, 401810, 401820 | conflit : manifest-abweichungen.json |
| 2 | t06 (via ba-02) | m1/ba-02-train37-1113 @7f38fdf8fc | 418450 | conflit : src/__tests__/audit-schirm-rendu.test.js — ⚠ t06 a DEUX têtes (voir 7) : choisir avec ba-13 |
| 3 | T02 | m1/ba-13-t02-37-1113 @03f8b15442 | 418480 | conflits : ANKER-APP-A-POSER.md, fuhrpark/components/FahrzeugProtokollSheet.jsx, fuhrpark/repository.js, ma-profil/ProfilMaquette.jsx, manifest — Gate Sweep |
| 4 | smart-ki (s-ki37) | m2/s-ki37-1113 @3af1091e43 | 420600, 420800 | conflits : ANKER-APP-A-POSER.md, scripts/w4/rechte-saat.mjs, src/lib/rechteKatalog.js (src/lib : porteur M1.a3-lib) |
| 5 | ba-03 + É1 + lot 1 | m2/s-lohn04-1113 @73b8e70f30 | 420700, 431250, 431260 | conflits : WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md, LIENS-LAUF-4.json, LIENS-PLAN.json, ETAT-CIBLE.json, sim5-teamleiter-nur-lesen.test.js, w4-reihenfolge, src/lib/rechte.js, manifest (porteuse archivée) |
| 6 | A2' (s-lib37) | m2/s-lib37-waise-1113 @a83815d7d6 | 431440 | conflits : c-eventlog-stand-ohne-transition (épingle 94→95), w4-reihenfolge |
| 7 | t06 | m1/ba-13-t06-37-1113 @26d9e14cb8 | 432320 | conflit : audit-schirm-rendu.test.js |
| 8 | fileindex Dispo (contient A2') | m1/ba-24-fileindex-dispo-37-1113 @032f92d0c0 | (431440) + 432350 | conflits : c-eventlog, w4-reihenfolge, manifest — APRÈS 6 ; RENDU vert …hu9l |
| 9 | a2-droits verlauf | m2/a2-droits-verlauf-1113 @7c8cb15515 | 432360 | conflits : w4-reihenfolge, manifest — RENDU vert …x9sr |
| 10 | T07 Bußgeld | m1/ba-22-T07-37-1113 @c1418bcfd5 | 432370 | conflits : WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md, LIENS-LAUF-4.json, LIENS-PLAN.json, audit-schirm-rendu.test.js |
| 11 | A3-01 (a3-sql) | m1/a3-sql-fix-1113 @8884569c49 | 432410 | propre |

Conflits mécaniques qui reviendront à chaque wagon à migration : w4-reihenfolge (une ligne NACH_32 par migration : garder toutes les lignes),
manifest-abweichungen.json (un bloc ausstehend par migration : garder tous les blocs), ETAT-CIBLE.json (une entrée par interrupteur).
WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md, LIENS-*.json : fichiers produits par les instruments (kette.sh) — à régénérer, pas à fusionner à la main (à confirmer par chef-38).

## 2. Dépendances
- 8 (fileindex) contient 6 (A2') : monter 6 puis 8 (8 n'apporte alors que 432350).
- t06 : 2 et 7 sont deux têtes du même lot → une seule à monter (ba-13 / A.mig).
- ba-03 : lot 1 (5), puis paie (12), puis C6 + preuve (13).
- smart-ki (4) et ba-03 (5) touchent tous deux src/lib (rechteKatalog.js, rechte.js) : porteur src/lib M1.a3-lib.
- src/modules/lohn/components/LohnBereich.jsx est touché par TROIS wagons : ba-03 paie (12), a2-durch (16), T32 (20) → à monter l'un après l'autre, avec rejeu des lecteurs à chaque fois.

## 3. Wagons sans migration — merge à blanc
| n° | lot | tête | merge à blanc | état connu (ENTREE-38) |
|---|---|---|---|---|
| 12 | ba-03 paie | m2/s-lohn04-paie-1113 @60fd119355 | conflit : lohn/components/LohnBereich.jsx | ? |
| 13 | C6 + preuve paie | m2/s-lohn04-c6-preuve-1113 @a5c64b3738 | propre | porteur s-noms37 |
| 14 | A2-droits-03 | m2/s-droits03-37-1113 @18fa264373 | propre | partie 2 (label par migration) : numéro A.mig à venir |
| 15 | a2-modules mineures | m2/a2-modules-min-1113 @ebd47be25b | propre | RENDU 4 bis 2421, 0 rouge neuf |
| 16 | a2-durch min3 | m2/a2-durch-min3-1113 @6a976de877 | conflits : abschluss/logic.js, anforderungen/components/MaFuerDich.jsx, anforderungen/fuerDichAnsicht.js, lohn/components/LohnBereich.jsx | OUI M1 08:21Z ; épingle anfragen-premium.test.jsx:83 |
| 17 | a2-ma ajout | m1/a2-ma-fix-1113 @11ea25aa2a | propre | ? |
| 18 | A2-ma-19 + 3 fautes | m1/a2-ma-fix-1113 @084692c291 | conflit : src/legacy/App.jsx (on remplace, on n'insère jamais : 22520 lignes) | contient 17 |
| 19 | T36 W1 + T6-03 | m3/t36-w1-37-1113 @0f3af77350 | conflits : LIENS-LAUF-4.json, src/__tests__/_quelle.js | 6 rouges neufs sur l'union : PAS vert |
| 20 | T32 | m3/t32-38-1113 @a975f07025 | conflit : lohn/components/LohnBereich.jsx | ? |
| 21 | T31 | m3/t31-37-1113 @6853ede4cd | conflits : datencenter/components/DatencenterView.jsx, fuhrpark/components/FuhrparkBereich.jsx | jeton App.jsx |
| 22 | T28 | m3/t28-37-1113 @c8d52e866e | propre | 2 rouges neufs : PAS vert |
| 23 | L07 Josan G3 | m3/josan-g3-37-1113 @b64c525deb | conflits : assistent/components/AssistentFrage.jsx, assistent/handeln.js | fin de passe 09:40Z |
| 24 | s-wagons37b | m2/s-wagons37b-1113 @ca94bc5303 | propre | RENDU ≈ 09:40Z |
| — | T45 | @c87c1ca2e8 | DÉJÀ dans a/train37-1113 | NE PAS LIVRER e7ad8b75dc |

Têtes non vues (« ? » d'ENTREE-38, pas de merge à blanc) : a2-droits mineures 02/04/05/06, A3-lib-07/09, perf b1 ⑥ (431160), a2-plan 09 et 14,
a2-partiels 06, T36 W2…, verw-c, T50 (RENDU L5 @ff5ea54c81 à essayer), piste ma-l-04 −2.

## 4. Ordre proposé (après le OUI d'A.mig sur les numéros)
1) migrations 1 → 11 (une seule tête t06) ; 2) dépendances 12, 13, puis 14 ; 3) wagons sans migration verts et sans nav en attente : 15, 17, 24 ;
4) ceux qui attendent la nav ou une décision : 16, 18, 20, 21, 23, puis 19 et 22 quand ils seront verts.
À chaque wagon : 4 bis (lecteurs-complets) sur la tête du train, sous le piège ; chaque rouge avec sa colonne prod.

## 5. File nav du 38 (M2.nav37)
1. a3-sql : 69 bancs (en tête) ;
2. fileindex Dispo @032f92d0c0 : 73 bancs, md5 f391116db768140787cb324369c6e73c (DEMANDE …4csr) ;
puis, dans l'ordre de montage, les listes navigateur de chaque wagon.
