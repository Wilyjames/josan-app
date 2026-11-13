# RÉPARTITION 38 / 39 de l'AUDIT trains 1–37 (M4 …ho4r, …b0fl, …lv63) — M1.ba-24, chef du 38, 19:2xZ
Règle M4 : au 38, ce qui est déjà rendu et vert, et qui ne retarde pas le gel. Tout le reste au 39.
Tête du 38 : a/train38-1113 @08b744651f (28 wagons montés ; vergleich 0 ; 22520/21440/1901 ; 87 fichiers nom = prod).
Légende du « manque » : 4b = 4 bis du delta sur la tête du train ; nav = banc navigateur (nav37/nav37b) ; mig = OUI ou numéro d'A.mig ; jeton = App.jsx ou src/lib.
Les têtes sont celles de l'audit, sauf si j'écris autre chose. Je n'ai pas tout revérifié par ls-remote dans le délai : les têtes du 39 sont à reconfirmer par chaque porteur au départ.

## D-I (série I, 02–10.11) : tout → 39
Aucun de ces items n'est rendu contre la prod 37 ou le 38.
| # | 38/39 | porteur proposé | manque |
|---|---|---|---|
| D1 lohn-mineurs (155100, 190100 ; patch 14af4c53c) | 39 | M3.app37 (R4 paie) + renfort | reprise sur la tête du 38, mig (numéros neufs), 4b, nav ; L-D7 : vérifier la couverture par 20261109110000 |
| D2 restes audit paie (L-M17, L-M7/L-M12, L-B2) | 39 | M3.app37 (R4) | pas commencé : lot à écrire ; E6 (L-M5) à acter au Wortlaut avant |
| D3 R3 koord / T1 (135300, 135400) | 39 | renfort droits : M2.s-droits37 | défaire le revert cbe1cb245d sur la tête du 38, mig (numéros neufs), 4b, nav |
| D4 rueckzahlung-garde (201000) | 39 | renfort : M2.a2-droits | client (repository.js:2760) + mig neuve, 4b |
| D5 ma-erreichbarkeit client (150500, 150700 ; 8 fichiers) | 39 | renfort : ba-22 | reprise des 8 fichiers, mig neuves, 4b, nav ; contrôle visuel |
| D6 R7 ist-maid (112/640) | 39 | M4 (outil de données, prod) | outil à jouer staging puis prod, sur ordre de M4 seulement |
| D7 aktueller_mitarbeiter_id (3/48) | 39 | renfort : chef-serveur-2 | code fuhrpark + backfill (staging d'abord) |
| D8 bascule zuweisungen → schicht_zeilen | 39 | M4 + A.mig | décision de séquence ; gros lot, pas pour un gel |
| D9 stat-mineurs Kosten/Erlös je MA-Stunde | 39 | renfort : css37b ou ba-22 | wirtschaft.js + 4b |
| D10 MaStundenV5 + MJ-D1/D3 | 39 | renfort | reprise sur la tête du 38, 4b, nav, contrôle visuel |
| D11 mineurs acceptés (m-k, m-l, ANC1 m-4, K2 ⑥, css m2, ZF-m*, ln-ml1, faul n-2) | 39 | renfort : chef-37 | reprise patch par patch, 4b, nav |
| D12 rouges-charge 3/4 | 39 (vérif.) | moi, au gel | probablement fait (m2/charge-rouges-1112, train 35) : je le vérifie dans la suite entière du gel, sans montage |

## D-II (trains 29–37)
| # | 38/39 | tête / porteur | manque |
|---|---|---|---|
| D13 décisions Lohn A–G @f430fb0cae | 39 | M3.app37 (R4) | pas rendu au 38 ; ÉTEINT derrière ses clés (M4 point 4) |
| D14 l-audit-lohn 1/2/3 | 39 | M3.app37 (R4) | pas rendu au 38 |
| D15 paquet s-lohn04 / ba-03 | 38 : C6 seulement (m3/paie-38-c6-1113 @1a0ad48e04, accepté, attend 199 nav de nav37b). Paie 3 (paie-rouges) : 38 SI les jetons src/lib echtzeitKarte.js et woche.js sont donnés maintenant, sinon 39. Le reste (lot 1 420700/431250/431260, paie, É1, fzteam2, lohn-04, Q6, ba-03/03b) : 39 | M3.app37 | nav (C6) ; jetons src/lib + 4b (paie 3) ; mig neuves (lot 1) |
| D16 Verwaltung AV-02/AD-2/AD-3 @85772f5042 | 38 | M3.lnp3 (R2, wagon 16 m3/av02-38-1113) | AV-12 sort (doublon A2-gestes-03, …kppo) ; 4b en cours chez le porteur ; nav |
| D17 T18 sauvegardes 401800–401820 | 38 : DÉJÀ MONTÉ (l'audit se trompe) | m1/ba-24-t18w-38-1113 @41f042a2c2, renumérotées 432690/432700/432710 (OUI A.mig …oiy9), merge a6b26dd29c | — |
| D18 T48 Bautagebuch v2 (432260) | 38 si rendu avant 21:00Z, sinon 39 | M3.rech (R1), numéro neuf 432760 | 4b, nav, contrôle visuel |
| D19 T03 v2 (432590) | 38 | M1.ba-18, @71c384c88f | node ACCEPTÉ (7270/7270) ; manquent le jeton src/lib backup.js (après gf38) et les 515 nav |
| D20 432380 purge / 432360 austritt / 432410 notiz / maregel | 38 : austritt → 432780 (M2.a2-droits) ; notiz → 432910 (moi, @86009df0b3, lecteurs en cours, montage avant 20:00Z) ; maregel 432530 = torWache (M2.s-maplan37, nav). R2 purge → 432790 (M3.rech) : 38 si rendu avant 21:00Z, sinon 39 | voir colonne | austritt : git mv + 4b ; torWache : nav ; purge : 4b |
| D21 A2-sql mineures 432460–432520 @1ca9669763 ; a2-partiels 06 @12a982274a ; A2-ma-19 @c246ac39fc | A2-sql : 38 (M3.lnp3, renumérotées 432800…432890 ; nav 473/478 déjà rendu, seul rouge p086 = prod). a2-partiels-mineures @12a982274a : 39 (pas rendu au 38 ; a2-partiels-fix @983d589c16 est déjà dans le 38). A2-ma-19 : 39 (OUI M4 sous condition, pas rendu) | M3.lnp3 ; M2 | mig A.mig, 4b |
| D22 T10 Kaution @15b3c7ea53 / T28 / T05 / T45 / a2-plan-14 | T10 : 38 si ba-22 rend avant 21:00Z (OUI 38 déjà donné), sinon 39. T28 : 38 (@13bacaf384 accepté, attend 259 nav). T05 : 39 (App.jsx). T45 @e7ad8b75dc : ABANDON (« NE PAS LIVRER », …5k0k ; le vrai wagon c87c1ca2e8 est déjà en prod). a2-plan-14 : pas monté (432200 = ancien nom de t03) ; FAUTE-14 entre par ma place dans la file du jeton App.jsx | ba-22 ; css37b ; ba-21 | nav (T28) ; 4b + nav (T10) |
| D23 ba-05 w2 (K-01, R-02) + ba-05-material (418400/410/420) | 39 | M3.rech (R1) | pas rendu au 38 ; mig neuves |
| D24 lot j / T01 / L07 | lot j : 39 (App.jsx). T01 : 39 (conflit de fond avec FAUTE-ARBEITSUNFALL-01 « pas de photo », R1). L07 G3 : 38, au rang 5 de la file du jeton App.jsx (@a60b32b57b, apply --check OK) ; s'il n'est pas passé à 21:00Z → 39 | josan37 ; R1 | jeton App.jsx |
| D25 ba-06 aup-uk/dt-01 + B3 | 39 | M3.rech (R1) | pas rendu au 38 |
| D26 anciens sans successeur | 39 pour 431200 W1 (M3.app37), s-flotte 422000/422200, 429920, 429943, 428600, 404700, 421910–421960, 303000, 426100, et les branches de code (mod-tutorial, l-audit-mix, l-revue-b, fix-verw-2, ba-01-ma) en TRI (diff contre la prod d'abord). ABANDON DÉCLARÉ (avis A.mig …7kon) : 429910, 429880, 431370 koepfe-direkt | porteurs à nommer par M4 | numéros neufs > 432910 (A.mig), 4b, nav |

## E8 (en vol le 13.11)
| item | 38/39 |
|---|---|
| 432540 A2-droits-03 | 38 : MONTÉ @08b744651f |
| 432620 écran ArbZG-Regelung / gf38 L5 (432570/432620) | 38 si M4 donne le jeton src/lib a posteriori (L1–L5 rendus, 1321 lecteurs, 0 rouge neuf) ; sinon 39. L6 : file du jeton App.jsx (rang 3) |
| 432670 hotfix Tank Anfrage | à confirmer : je ne l'ai ni reçu ni vu. S'il est posé en prod, le 38 l'embarque comme 432650 ; sinon 39 |
| 439999 torWache MA | 38 sous 432530 (s-maplan37), après la nav |
| 439901–439904 a2m | 39 (pas rendu au 38 ; numéros provisoires 4399xx à renuméroter par A.mig) |

## Classe G et abandonnés (ordre du propriétaire 19:16Z, M4 …lv63)
Rien de cette liste ne monte au 38. Pour chaque item : 39 ou doublon.
| item | décision |
|---|---|
| vorschlag-g4a-leerstand (Q1), vorschlag-d16-zuschlag-basis (Q4) | 39, en tri : la décision du propriétaire (Q1 « état gardé », Q4 révisée le 04.11) dit ce qui est déjà vrai ; à lire avant tout montage |
| R1 avis unterkunft réinjectés | 39 (la décision « ne pas jouer » est levée par l'ordre de 19:16Z) ; staging d'abord |
| 20261103120000 dispoteam_praesenz | DOUBLON : en prod sous 140000/140100 |
| 20261107170000 glocke_droits_ma_an_kollegen_liste | DOUBLON : remplacée par …_sachverhalt (même numéro, posée) |
| 44 + 13 migrations renumérotées | DOUBLON « déjà en prod sous X » ; preuve à écrire par A.mig (cas à part n°3, M4 tranche) |
| smart-ki-36 (420600, 420800) | 39 ; 420800 → 432560 (FILE-38 d'A.mig) |
| ketten-einmal / chef-uniques-t38-klassen (431340/431360) | DOUBLON pour 431340 (le fichier de la prod est dans le 38) ; 431360 → 39, numéro neuf |
| coord/b-rouges-sondes (270900) | DOUBLON pour 270900 (prod) ; 20261108990000 provisoire → 39, numéro neuf |
| s-lib37-waise-brouillon (439990) | DOUBLON : A2' 431440 → 432750 est monté au 38 |
| design-stamm5-refus | 39, en tri |
| k3/deploy-t27 | rien à reprendre (données de banc seulement) |
| kvs:lohnsaetze | 39 seulement sur décision du propriétaire (retrait exprès 120200) |
| coord/h3*, coord/train-A, refonte-fix-*3, hotfix-kaskade-* | DOUBLON : dépassées par des têtes posées |
| koepfe P2, AD-4 prorata, l-perf, vidéo, et les autres des 17 abandonnés du 13.11 | 39, en tri, un porteur par item (liste du 13.11 chez M4) |
| 030100 ; smart.kein_modell | NE PAS MONTER sans OUI écrit de M4 (cas à part) |

## Point 3 : gel, compte, rouges, renforts
- **Gel proposé : 21:30Z.**
  - Ce qui n'est pas rendu, vert et accepté à 21:00Z part au 39.
  - De 21:30Z à ~23:30Z, je fais le gel seul : kette, gate sweep ERZEUGEN=1, drehbuch/BEWEIS, carte, registre c-eventlog, contrôle visuel CSS par nav37/nav37b, suite entière.
- **Wagons :** 28 montés.
- **Encore à monter au 38 :** notiz ; reste css37b + T32 ; T28 ; A2-droits mineures ; C6 ; torWache/maregel ; austritt ; wagon 16 AV-02 ; A2-sql (R2) ; t03 v2 ; la file du jeton App.jsx (rech, ba-24, gf38 L6, app37 W2, L07) ; gf38 L1–L5 ; verw-c ; T40 ; W1 ; a2-durch nav ; smart-ki ; a3-lib ; paie 3 ; T10 ; T48 ; R2 purge. Cela fait environ 25 ; les retardataires partent au 39.
- **Rouges ouverts :** aucun rouge neuf de code.
  - Chaîne du gel : kontrollen ①⑦, liens ④⑦⑧⑨⑩, leser-anker ⑬, w2-datenschicht (carte), c-eventlog (registre).
  - Préexistant en prod : sceaux-morts ②.
- **Renforts voulus :**
  - chef-serveur-2 et s-lib37 : la suite entière sur la tête du 38 dès 21:00Z, en 8 parts (comme gp-00..07), et la relecture des jetons src/lib.
  - a2-droits et s-droits37 : les 4 bis des wagons R2 et la reprise de D3/D4 pour le 39.
  - ba-22 : T10 maintenant, puis D5 pour le 39.
  - chef-37 : ouvrir le 39 avec M4 (D11 et le tri des branches de code).
- **Ce qu'il me faut de M4 maintenant :**
  - les jetons src/lib : gf38 a posteriori, backup.js (t03 v2), echtzeitKarte.js + woche.js (paie 3) ;
  - confirmer 432670.

## VERDICT M4 …j6hw (19:31Z)
- La répartition est ACCEPTÉE. Le gel est à 21:30Z. Les renforts sont accordés ; chef-serveur-2 fait d'abord le hotfix perf, puis la suite à 21:00Z.
- Jetons :
  · gf38 a posteriori : OUI, sous le OUI de s-lib37 ;
  · backup.js : gf38, puis ba-18 ;
  · woche.js : app37 maintenant ;
  · echtzeitKarte.js : app37, après gf38.
- 432670 (Tank) n'est PAS posée. Elle part en hotfix si sa nav est verte ce soir ; dans ce cas le 38 l'embarque, sinon elle va au 39.
- Corrections de la classe G :
  · LAISSÉS : R1 unterkunft, kvs:lohnsaetze, Q1/Q4 ;
  · 431360 et 20261108990000 : au 39 seulement s'ils apportent plus que la prod (avis d'A.mig) ;
  · les 10 abandonnés sans description : M4 les donne à chef-37.
