# ORDRE DE MONTAGE DU 38 — préparé par M1.ba-24 pour chef-38 (ordre M1 09:25Z), 13.11 ~09:40Z

Base des essais : a/train37-1113 @b003a4f881 (tête du 37). a/train38-1113 N'EST PAS créée : M1 donne le sha de base après la prod du 37.
Merges À BLANC : `git merge-tree --write-tree --name-only <b003a4f881> <tête>` (rien d'écrit, rien de poussé). Conflits LISTÉS, PAS résolus.
Aucun conflit ne touche drehbuch, BEWEIS, JOURS-BANC ni JOUBAR. App.jsx est touché par UN SEUL wagon : A2-ma-19.

## ⚠ Numéros de migration (à trancher par A.mig AVANT le montage)
La plus haute migration du 37 est 20261113432400. Toute migration d'un wagon du 38 qui a un numéro PLUS PETIT
est hors ordre, comme T24 au 37. A.mig dit, pour chacune : renommage par `git mv` (corps identique, md5 gardé)
ou ordre de pose déclaré.
- Plus petites que 432400 : 401800/401810/401820 (T18) · 418480 (T02) · 420600/420800 (smart-ki) ·
  420700/431250/431260 (ba-03 lot 1) · 431440 (A2') · 432320 (t06) · 432350 (fileindex) · 432360 (a2-droits) · 432370 (T07).
- Plus grande : 432410 (A3-01).

## 1. Migrations, dans l'ordre des numéros (sous réserve d'A.mig)
| ordre | lot | tête | migration(s) | merge à blanc sur b003a4f881 |
|---|---|---|---|---|
| 1 | T18 sauvegardes | m1/t18-sicherung-1113 @cb8000f4a5 | 401800, 401810, 401820 | conflit : manifest-abweichungen.json |
| 3 | T02 | m1/ba-13-t02-37-1113 @03f8b15442 | 418480 | conflits : ANKER-APP-A-POSER.md, fuhrpark/components/FahrzeugProtokollSheet.jsx, fuhrpark/repository.js, ma-profil/ProfilMaquette.jsx, manifest — Gate Sweep |
| 4 | smart-ki (s-ki37) | m2/s-ki37-1113 @3af1091e43 | 420600, 420800 | conflits : ANKER-APP-A-POSER.md, scripts/w4/rechte-saat.mjs, src/lib/rechteKatalog.js (src/lib : porteur M1.a3-lib) |
| 5 | ba-03 + É1 + lot 1 | m2/s-lohn04-1113 @73b8e70f30 | 420700, 431250, 431260 | conflits : WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md, LIENS-LAUF-4.json, LIENS-PLAN.json, ETAT-CIBLE.json, sim5-teamleiter-nur-lesen.test.js, w4-reihenfolge, src/lib/rechte.js, manifest (porteuse archivée) |
| 6 | A2' (s-lib37) | m2/s-lib37-waise-1113 @a83815d7d6 | 431440 | conflits : c-eventlog-stand-ohne-transition (épingle 94→95), w4-reihenfolge |
| 7 | t06 | m1/ba-13-t06-37-1113 @94e6a0b13a (contient ba-02 @7f38fdf8fc ; 418450 renommée 432320 par git mv, md5 gardé) | 432320 | conflit : audit-schirm-rendu.test.js — RENDU …4jfd : 4 bis 4413, 0 rouge neuf ; ⚠ 2 portes neuves → gate-sweep + kette.sh à régénérer, et 2 FAKTEN avec jours DREHBUCH/BEWEIS : ARRÊT, décision M1/propriétaire (règle : on ne touche ni drehbuch ni BEWEIS) |
| 8 | fileindex Dispo (contient A2') | m1/ba-24-fileindex-dispo-37-1113 @032f92d0c0 | (431440) + 432350 | conflits : c-eventlog, w4-reihenfolge, manifest — APRÈS 6 ; RENDU vert …hu9l |
| 9 | a2-droits verlauf | m2/a2-droits-verlauf-1113 @7c8cb15515 | 432360 | conflits : w4-reihenfolge, manifest — RENDU vert …x9sr |
| 10 | T07 Bußgeld | m1/ba-22-T07-37-1113 @c1418bcfd5 | 432370 | conflits : WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md, LIENS-LAUF-4.json, LIENS-PLAN.json, audit-schirm-rendu.test.js |
| 11 | A3-01 (a3-sql) | m1/a3-sql-fix-1113 @ce4a8bd17b | 432410 | conflit : manifest-abweichungen.json — RENDU …jwut : 0 rouge neuf ; 69 nav EN ATTENTE (tête de file nav) |
| 11b | A2-sql mineures 06-29 | m2/a2-sql-mineurs-1113 @1ca9669763 | 432420, 432430, 432440, 432450, 432460, 432470, 432480, 432490, 432500, 432520 (OUI A.mig …r0ol, APRÈS tout le 37) | conflits : ETAT-CIBLE.json, manifest — RENDU …x2f1 : 4 bis 1827 md5 c3e50f45, 0 rouge neuf ; 63 nav EN ATTENTE (…y522) |

Conflits mécaniques qui reviendront à chaque wagon à migration : w4-reihenfolge (une ligne NACH_32 par migration : garder toutes les lignes),
manifest-abweichungen.json (un bloc ausstehend par migration : garder tous les blocs), ETAT-CIBLE.json (une entrée par interrupteur).
WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md, LIENS-*.json : fichiers produits par les instruments (kette.sh) — à régénérer, pas à fusionner à la main (à confirmer par chef-38).

## 2. Dépendances
- 8 (fileindex) contient 6 (A2') : monter 6 puis 8 (8 n'apporte alors que 432350).
- t06 : UNE tête, @94e6a0b13a (ba-02 incluse).
- ba-03 : lot 1 (5), puis paie (12), puis C6 + preuve (13).
- smart-ki (4) et ba-03 (5) touchent tous deux src/lib (rechteKatalog.js, rechte.js) : porteur src/lib M1.a3-lib.
- src/modules/lohn/components/LohnBereich.jsx est touché par TROIS wagons : ba-03 paie (12), a2-durch (16), T32 (20) → à monter l'un après l'autre, avec rejeu des lecteurs à chaque fois.

## 3. Wagons sans migration — merge à blanc
| n° | lot | tête | merge à blanc | état connu (ENTREE-38) |
|---|---|---|---|---|
| 12 | ba-03 paie | m2/s-lohn04-paie-1113 @60fd119355 | conflit : lohn/components/LohnBereich.jsx | ? |
| 13 | C6 + preuve paie | m2/s-lohn04-c6-preuve-1113 @a5c64b3738 | propre | porteur s-noms37 |
| 14 | A2-droits-03 partie 1 | m2/s-droits03-37-1113 @18fa264373 | propre (sa base m2/s-droits37 @6a9f4dd36f est DÉJÀ dans le 37) | RENDU …fafw : 5901 hors nav, 0 rouge neuf ; 103 nav EN ATTENTE ; partie 2 = wagon à part, numéro A.mig attendu |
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
| 23 bis | L07 Josan G3 (tête neuve) | m3/josan-g3-37-1113 @d631e38201 (contient L06 @d7e6df3295) | conflits : LIENS-LAUF-4.json, AssistentFrage.jsx, handeln.js | RENDU …r5nh : 2776 blancs, 0 rouge neuf ; 304 nav EN ATTENTE (passe 46) ; jeton App.jsx (2 remplacements) |
| 25 | T50 mesure (tuto37) | m3/t50-mesure-37-1113 @ff5ea54c81 | propre | 2 rouges ; ne pas fondre la regex seule |
| 26 | L10 glocke | m3/w10-glocke-37-1113 @355cf9e1ba | propre | si non pris au 37 (non ancêtre de 9a31) |
| ✗ | T51 assets (ba-23) | m1/ba-23-T51-37-1113 @1b1f2a83c7 | conflits : 4 Tracker*.jsx + trackerStil.js | DOUBLON, NON MONTÉ (décision M1 09:41Z) : le 37 a déjà 469779fc57 (M2.t34-a, 142 → 140) |
| ✗ | a2-outils fix + premier-tour-b | @4a5d554c54, @9e10e2f557 | — | DÉJÀ dans a/train37-1113 : rien au 38 |
| — | T45 | @c87c1ca2e8 | DÉJÀ dans a/train37-1113 | NE PAS LIVRER e7ad8b75dc |

Têtes non vues (« ? » d'ENTREE-38, pas de merge à blanc) : a2-droits mineures 02/04/05/06, A3-lib-07/09, perf b1 ⑥ (431160), a2-plan 09 et 14,
a2-partiels 06, T36 W2…, verw-c, T50 (RENDU L5 @ff5ea54c81 à essayer), piste ma-l-04 −2.

## 4. Ordre proposé (après le OUI d'A.mig sur les numéros)
1) migrations 1 → 11 (t06 seulement après la décision sur les FAKTEN) ; 2) dépendances 12, 13, puis 14 ; 3) wagons sans migration verts et sans nav en attente : 15, 17, 24 ;
4) ceux qui attendent la nav ou une décision : 16, 18, 20, 21, 23, puis 19 et 22 quand ils seront verts.
À chaque wagon : 4 bis (lecteurs-complets) sur la tête du train, sous le piège ; chaque rouge avec sa colonne prod.

## 5. File nav du 38 (M2.nav37)
1. a3-sql : 69 bancs (en tête) ;
2. fileindex Dispo @032f92d0c0 : 73 bancs, md5 f391116db768140787cb324369c6e73c (DEMANDE …4csr) ;
3. A2-droits-03 partie 1 : 103 bancs (…857v) ; t06 : en cours chez nav37 ;
puis, dans l'ordre de montage, les listes navigateur de chaque wagon.

## RENDUs reçus (accusés par M1.ba-24 sur SON adresse, 09:50Z)
- A3-01 @ce4a8bd17b (…jwut) · t06 @94e6a0b13a (…4jfd) · A2-droits-03 p.1 @18fa264373 (…fafw).
- Inbox M2.chef-38 NON accusée : …x9sr (432360), …hu9l (fileindex).

## Mise à jour 09:30Z (horloge machine)
- a/train37-1113 a bougé : @9a31a62649 (T42 + kette.sh). Les 22 merges à blanc refaits sur 9a31 : MÊMES conflits qu'à b003.
- Têtes neuves essayées sur 9a31 : A2-sql mineures (11b), L07 @d631 (23 bis), T50 (25), L10 (26), T51 (✗ doublon), a2-outils (✗ déjà au 37).
- File nav : + A2-sql mineures 63 (…y522), + L07 304 (passe 46), + T51 137 (…y7j0, inutile si T51 n'est pas monté).

## Décisions M1 (09:33Z et 09:41Z)
- Numéros < 432400 : DEMANDE posée à A.mig (…iaxc). Une migration NON posée est renommée au-delà de 432400 par son porteur ; une migration déjà posée ne se renomme jamais. Attendre la FILE-38 d'A.mig.
- t06 : reste dans la file. Étape « gel 38 : régénération officielle (kette) » — les FAKTEN des jours DREHBUCH/BEWEIS sont générés UNE fois, par le chef du 38, avec l'outil officiel, sur la tête du 38 au moment du gel. Jamais à la main, jamais par le porteur.
- LohnBereich.jsx : ba-03 paie (12) → a2-durch (16) → T32 (20), un par un, lecteurs rejoués entre chaque.
- T51 @1b1f2a83c7 : doublon, non monté.
- Inbox M2.chef-38 (…x9sr, …hu9l) : reçus par chef-38 / ba-24, aucun accusé de plus.
- Sha de base du 38 : à la prod du 37. a/train38-1113 non créée.

## Gel 38 : registre des déclencheurs (M1 09:45Z)
- c-eventlog ⑤ (compte des déclencheurs d'app_state) : au gel du 38, le chef du 38 SEUL met à jour le compte, en UN acte de registre (comme le 94 → 97 du 37), avec la liste des migrations qui ajoutent un déclencheur. L'assertion n'est pas touchée.
- Déclencheurs ajoutés, connus à ce jour :
  · T02 (ba-13), migration 432330 (numéro donné par M1 ; ORDRE plus haut disait 418480 : à confirmer par la FILE-38 d'A.mig) : +1. Rouge chez rejeu37 (…ulvd), c'est un acte de registre, pas un défaut.
  · A2' 431440 : +1 (trg_97_app_state_datei_waise_demarque). La branche le porte déjà (5246a2ecaa, 94 → 95) : conflit à résoudre au gel dans le même acte.
- Liste à compléter à chaque wagon à migration.

## Mise à jour 09:35Z (base a/train37 @9a31a62649)
| n° | lot | tête | merge à blanc | état |
|---|---|---|---|---|
| 16 bis | A2-partiels mineures | m2/a2-partiels-mineures-1113 @12a982274a (sur 983d du 37) | conflits : WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md (générés : régénérer sur la tête du train, mêmes commandes), abschluss/logic.js (aussi a2-durch), lohn/components/LohnBereich.jsx (4e wagon) | RENDU …fjk1 : 0 rouge neuf ; 124 nav en attente (…seig) ; 3 AUS neufs |
| 24 | s-wagons37b | @ca94bc5303 | propre | RENDU …l934 : node 1945/1945, 0 rouge neuf ; 182 transitifs à nav37 (…18hg) |
| 27 | verw-c | m2/verw-c-38-1113 @95fff9325c | conflit : material/repository.js | 4 bis en cours, RENDU ≈ 13:00Z |
| — | A2-droits-03 partie 2 | ? | — | numéro A.mig 432540 (…gm5x), OUI SOUS CONDITION (texte de l'erklaerung à corriger par le porteur) |
- LohnBereich.jsx : 4 wagons maintenant. Ordre M1 : ba-03 → a2-durch → T32 ; A2-partiels à placer (question à M1). abschluss/logic.js : a2-durch ET A2-partiels.
- Revert T18 dans s-wagons37b (ca94bc5303) : essai à blanc T18 @cb8000f4a5 puis ca94, et l'ordre inverse : les migrations et scripts/sicherung de T18 RESTENT (2c794a57a5 n'est pas dans le wagon T18). Pas de piège.
- Fichiers générés à régénérer au gel (outils officiels) : WORTLAUT-ABDECKUNG.md (wortlaut-abdeckung.mjs), ANKER-APP-A-POSER.md (leser-anker-poser.mjs), LIENS-*.json (kette).

## Décision M1 09:54Z — LohnBereich.jsx et abschluss/logic.js
Ordre : ba-03 paie → a2-durch → A2-partiels → T32, un par un. Après chaque wagon : lecteurs de LohnBereich.jsx et de abschluss/logic.js rejoués.
Un conflit sur abschluss/logic.js se résout DANS LA BRANCHE DU PORTEUR (A2-partiels refait son merge sur la tête du 38), jamais à la main dans le train.

## Mise à jour 09:40Z — a/train37-1113 @c499ae7dcf (reverts T33 et A2-ma-07)
- Les 28 merges à blanc refaits sur c499ae7dcf : mêmes conflits qu'à 9a31.
- T18 @cb8000f4a5 : RENDU …5tgm reçu (4 bis 1923, 0 rouge neuf ; 68 nav). Conflit à blanc : manifest. Migrations 401800/401810/401820 < 432400 : FILE-38 d'A.mig.
- A2-droits-03 partie 2 : m2/s-droits03b-38-1113 @124cebf467, migration 432540 (OUI final A.mig …019o, md5 edb334ce). Merge à blanc PROPRE. ⚠ touche src/lib/rechteKatalog.js : jeton src/lib à vérifier (porteur src/lib M1.a3-lib) avant le montage.
- ⚠ T33 (@e8248a5b8e) et A2-ma-07 (51da46b404) sont ANCÊTRES du 37 puis REVERTÉS (f76f1b17ca, 4915668ef9). Merger leurs têtes au 38 n'apporte RIEN (« déjà fusionné »). Pour les ramener : une branche neuve du porteur, sur la tête du 38, qui revert le revert puis corrige (T33 : chapitres sans barrel statique dans la coque d'App.jsx, attention T46 ; A2-ma-07 : épingle gesten-klick mtFoto avec OUI écrit de M2). Pas de cherry-pick à la main dans le train.

## Décisions M1 10:08Z
- T33 et A2-ma-07 : ordre donné par M1 aux porteurs (M3, a2-ma) : branches neuves sur la tête du 38 (revert du revert + correctif).
- A2-droits-03 partie 2 @124cebf467 : jeton src/lib donné après coup à s-droits37. NE PAS MONTER sans le OUI ÉCRIT de M2.s-lib37 (relecture de src/lib/rechteKatalog.js obligatoire).

## Règle M1 10:10Z (bancs au montage du 38)
Seuls blanche.mjs ou filtre-transitif.mjs servent à choisir les bancs ; AUCUN filtre maison (mon nav-split.mjs n'est plus utilisé). p033 doit être ABSENT au `vitest list` avant tout lancement. 2e incident = la fenêtre s'arrête.

## Mise à jour 09:45Z
- A2-droits-03 p.2 @124cebf467 : OUI écrit de M2.s-lib37 reçu (…scwu, 31/31 lecteurs de rechteKatalog). Montable au 38 (après la FILE-38 d'A.mig). Remarque non bloquante : le porteur note dans la fiche du schalter que le label « — ohne Wirkung » s'affiche dès la pose.
- A2-sql mineures (11b) : les 63 nav n'ont PAS été joués (passe 24 de nav37 marquée FAIT par erreur) ; redemandés par a2-sql (…awfw) sur @1ca9669763. Toujours en attente.
- a/train37-1113 : toujours @c499ae7dcf.

## Mise à jour 09:50Z
- A2-droits-03 p.2 : tête neuve m2/s-droits03b-38-1113 @65cbbb9188 (docs seul depuis 124cebf467 ; 432540 md5 edb334ce inchangée). Merge à blanc propre sur @c499ae7dcf. Nav : liste wi40 (469) chez nav37.
- s-wagons37b : déclaration de filtre maison (…fo5n, 0 sortie). RENDU ca94 tient : 1938 node officiels (blanche) joués, 0 p033 ; +8 nav à nav37. verw-c relancé sur la liste officielle (RENDU ≈ 13:00Z).

## Mise à jour 09:58Z (M1 09:56Z)
- 11c · s-maplan37 torWache : m2/s-maplan37-torwache-1113 @c35045cfbb, migration 432530 (OUI A.mig, md5 592c14a6). Conflits à blanc sur @c499ae7dcf : ETAT-CIBLE.json, w4-reihenfolge, manifest (mécaniques). RENDU attendu.
- a2-durch @6a976de877 : 1 ROUGE NEUF nav (kontrollen ①, passe nav37c 66, 489/492 ; vert sur la prod). NE MONTE PAS avant correction par a2-durch. Aucun rouge n'entre.
- a2-partiels, a2-sql, t34-a : archivés, lots rendus → je les monte moi-même sur le sha du 38 (sans porteur ; conflit abschluss/logic.js d'A2-partiels : à refaire par moi dans une branche de wagon, pas dans le train).
- T4-02 (a3-app, archivée) : SANS porteur, à moi. RIEN de commité (m1/a3-app-1113 n'a que le banc rouge). Le correctif touche src/legacy/App.jsx (l.9144, 9151, 10240, 10718) et 2 épingles de konf2-S03 (l.171, 173 ; OUI M2 demandé …fa8i, pas reçu). ⚠ Ma règle : je ne touche JAMAIS App.jsx → question à M1 (jeton à mon nom ou autre porteur).
- T4-02 (M1 09:57Z) : DERNIER wagon du 38. Pas de jeton App.jsx tant que M3.rech le tient (express après la prod du 37). Jeton (4 lignes, porteur M1.ba-24) donné APRÈS le rendu de rech ET avec le OUI de M2 sur konf2-S03 (…fa8i). D'ici là : on n'y touche pas.

## Mise à jour 09:59Z (base @c499ae7dcf)
- 11c 432530 @c35045cfbb : OUI A.mig confirmé (…1wds).
- 28 · A2-plan-14 : m2/a2-plan-14-1113 @117606bb42 — merge à blanc PROPRE. RENDU …v9ym : 0 rouge neuf, 0 nav. ⚠ touche App.jsx (1 ligne remplacée) : jeton à vérifier ; delta du renommage joué en lecteurs directs seulement (le reste à la suite du train).
- 29 · A2-ma-07 (branche neuve) : m1/a2-ma-07-38-1113 @a16508cf87 — merge à blanc PROPRE. nav37c : 07 prouvé (vert tête, rouge c499), 3 rouges de charge verts seuls. Épingle gesten-klick mtFoto : OUI M2 à vérifier.
- 20 · T32 @a975f07025 : nav passe 87 (…xi99) 257/260, 1 ROUGE NEUF lauf4/leser-anker-poser ⑬ (ANKER-APP-A-POSER non régénéré). Fichier généré : le porteur (M3.css37b) régénère par leser-anker-poser.mjs dans SA branche avant le montage, ou au gel par le chef avec l'outil officiel. Aucun rouge n'entre : T32 ne monte pas avec ce rouge.

## Mise à jour 10:09Z
- a/train37-1113 → @46d2722ffe (correctif a2-gestes FAKTEN + kette). Les 32 merges à blanc refaits : AUCUN changement.
- 29 · A2-ma-07 @a16508cf87 : RENDU …tkij reçu (5 rouges = c499, nav prouvé, 0 sortie). Épingle gesten-klick mtFoto : le commit cite « OUI M1 08:09Z » ; la règle demande un OUI ÉCRIT DE M2 → à faire confirmer avant le montage.

## Mise à jour 10:16Z (base @46d2722ffe)
- 3 · T02 : tête neuve m1/ba-13-t02-37-1113 @8b809a976d, migration 418480 → 432330 (git mv, md5 86c67376 gardé, OUI A.mig). RENDU …9yda. Conflit à blanc : manifest seul. ⚠ touche src/lib/echtzeitKarte.js : jeton src/lib à vérifier. Rouges : liens ⑧ (régénération au gel), c-eventlog ⑤ 94→95 (registre au gel). Au GEL par le chef, outils officiels : ERZEUGEN=1 gate-sweep, kette (LAUF-4 + WORTLAUT), DREHBUCH 2026-11-26/27/30, 12-02, 12-03 .kontrolle.json puis BEWEIS. kontrollen ② bis (kraftstoff wocheArchivieren) PRÉEXISTANT depuis la prod 36. nav37 en cours.
- 30 · permis TL/EL v4 (s-wagons37a) : m2/fuehrerschein-v4-38-1113 @5b78091fa3, migration 432210 (OUI A.mig …ztrj, FILE-37 v7 n°20 ; < 432400 → FILE-38). Conflits à blanc : ETAT-CIBLE, w4-reihenfolge, manifest. RENDU …9npw : 0 rouge neuf ; 265 hors filtre chez nav37b (pas de GO sans eux).
- 29 · A2-ma-07 : épingle mtFoto = OUI écrit de M1 08:09Z, M2 absent (…ux48) ; condition (seul écart, avant → après dans le commit) remplie selon le porteur. Accepté sous l'autorité de M1.

## Mise à jour 10:27Z — a/train37-1113 @96626a39f6 (« tête finale »)
- Merges à blanc refaits sur 96626a39f6 :
  · 26 · L10 glocke @355cf9e1ba : DANS LE 37 → rien au 38.
  · 16 · a2-durch min3 @6a976de877 : conflit EN PLUS sur durchfuehrung/repository.js (à cause du revert a2-durch-fix). Toujours bloqué par son rouge neuf kontrollen ①.
  · Toutes les autres têtes : mêmes conflits.
- a2-durch-fix (wagon b64c587567) REVERTÉ au 37 (9e0a040645, verdict M1 10:06Z) → part au 38 : branche neuve du porteur sur la tête du 38 (revert du revert + correctif, sans rein.rouge mêlé au code). Même règle que T33 / A2-ma-07.
- Conteneur redémarré à ~10:20Z : battement relancé ; dist/ refait par le démarrage, effacé.

## Décisions M1 10:27Z
- T02 : JETON src/lib DONNÉ à M1.ba-24, pour src/lib/echtzeitKarte.js SEUL (pas les autres fichiers src/lib) ; à RENDRE à la fin de T02. a3-lib tient src/lib n°3 pour machbarkeit seulement.
- A2-ma-07 @a16508cf87 : OUI M1 08:09Z CONFIRMÉ pour l'épingle gesten-klick mtFoto de ce wagon seul.
- Hotfix en prod 1f28c6c796 (JosanVorwarnung regroupé), josan.vorwarnen = aus. La base du 38 = tête du 37, qui inclura 1f28c6c796 : vérifier `git merge-base --is-ancestor 1f28c6c796 <base 38>` avant de créer a/train38.

## Mise à jour 10:31Z — a/train37-1113 @051dbd0a7d (hotfix 1f28c6c796 inclus, vérifié par merge-base)
- Les 32 merges à blanc refaits : AUCUN changement.

## Lots ORPHELINS — porteur M1.ba-24 depuis M1 10:40Z (rien ne sort du 38 sans M1)
| lot | tête | rang | à faire par moi |
|---|---|---|---|
| t06 (ba-13) | m1/ba-13-t06-37-1113 @94e6a0b13a | 7 | migration 432320 : rang FILE-38 ; 2 portes neuves → régénération officielle au gel (gate-sweep, kette, drehbuch, BEWEIS) |
| T02 (ba-13) | m1/ba-13-t02-37-1113 @8b809a976d | 3 | 432330 ; jeton src/lib/echtzeitKarte.js à moi (à rendre en fin de T02) ; registre c-eventlog 94→95 ; régénérations au gel |
| a2-partiels 06 | c447b3e261, REVERTÉ dans le 37 par 983d589c16 | après A2-partiels mineures | branche de wagon m1/ba-24-partiels06-38 sur la tête du 38 : revert de 983d589c16 ; migration 432300 NON posée → renommée > 432400 (git mv, numéro A.mig) ; casse Gate Sweep, c15-e21 et liens ⑧ → régénération officielle au gel ; règle PR-ma-f-06 n°116 (6ce69e2711, déjà au 37) à respecter |
| a2-modules mineures | m2/a2-modules-min-1113 @ebd47be25b | 15 | merge propre ; RENDU 4 bis 2421, 0 rouge neuf |
| ba-03 + É1 + lot 1 (s-lohn04) | lot 1 @73b8e70f30 ; paie @60fd119355 ; C6 @a5c64b3738 | 5, 12, 13 | passation travail/M2.s-lohn04/PASSATION.md ; migrations 420700/431250/431260 → FILE-38 ; conflits src/lib/rechte.js (jeton à demander) |
| T18 | m1/t18-sicherung-1113 @cb8000f4a5 | 1 | heure de Berlin DÉJÀ corrigée dans b06363bc44 (incluse) ; 4018xx → FILE-38 ; nav 68 |
| T4-02 | rien de commité | dernier | jeton App.jsx après M3.rech + OUI M2 konf2-S03 |

## Mise à jour 10:43Z — a/train37-1113 @face1f7265 (hotfix n°2 5e92b454df inclus)
- 32 merges à blanc refaits : AUCUN changement.
- T03 v2 (ba-18) m1/ba-18-t03-v2-1113 @e9b408e4c0 + migration 432200 : SORT du 37 (revert -m 1 2cf9812d79 annoncé par chef-37 …vod4, verdict M1 10:38Z ; revert pas encore vu dans face1f7265). Au 38 : branche neuve de ba-18 sur la tête du 38 (revert du revert ; gestes nommés SANS baisser la borne banc-spielen 30). 432200 non posée → renommée > 432400 (A.mig).

## Décisions du propriétaire (M1 10:45Z)
- 31 · Règle de nuit ArbZG, option A sous AUS planung:arbzg_nacht : a2-plan rouverte, RENDU à chef-38 (attendu).
- T18 : le Worker est installé PAR LE PROPRIÉTAIRE au bureau, APRÈS la prod du 38. Fiche FR simple (≈15 min, test final = sauvegarde arrivée) préparée par M1.ba-24 sur la branche du wagon T18.
- koepfe P2 : ABANDONNÉ (ligne retirée d'ENTREE-38).
- Logo « JC · Aurore » : PAS de wagon (déjà en prod web depuis le 12.11, 5c0d490e0d) ; recompilation exe 1.0.1 / APK vc3 = geste du propriétaire au bureau (desktop/LOGO-1112-AUF-DEM-PC.md). M1 10:59Z.

## T18 — tête neuve (porteur M1.ba-24) 10:55Z
- m1/ba-24-t18-38-1113 @cfe7a65093 = @cb8000f4a5 + 1 commit docs seul : docs/sicherung/INSTALLATION-SIMPLE.md (fiche FR du propriétaire, ≈15 min + test final le lendemain : objets R2 du jour, r2_geprueft_am rempli, relecture --pruefen). Sans captures (pas de navigateur).
- lecteurs-complets cb8000f4a5..cfe7a65093 : 824 (md5 c3a2042f, travail/M1.ba-24/lecteurs-t18-fiche-cfe7a65093.txt), balayeurs de docs. NON joués (régime économe : pas de suite avant la prod du 37) → joués au montage du 38 sur la tête du train.

## Mise à jour 10:55Z — a/train37-1113 @ee03cd97cb (revert T03 v2 vu : 7d49d3b0ba ; PT409 432560 ; t04-fix)
- 32 merges à blanc refaits : un seul change. 4 · smart-ki (s-ki37) @3af1091e43 : + conflits src/__tests__/smart-srv/auftragsbuch-pglite.test.js et src/modules/smart/auftragRepository.js.
- ⚠ DOUBLON : la migration 420800 de smart-ki (smart_konto_schreiben → PT409) est REMPLACÉE au 37 par 432560 (a3-sql, plus large : + josan_gedaechtnis_schreiben). 420800 n'est pas posée → le porteur (M1.a3-lib) la retire de sa branche (avec le code client et l'épingle déjà au 37), sur la tête du 38. Question posée à M1.
- OUI M1 10:55Z (donné à a3-lib) : 420800 SORT de smart-ki ; 432560 (au 37) la remplace. Tête neuve de smart-ki attendue.

## Mise à jour 10:59Z
- 32 · gf38 L1-L4 (profil GF restructuré) : m3/gf-profil-38-1113 @3bc8e25b69 (base a/train37). Merge à blanc PROPRE sur @ee03cd97cb ; ni migration, ni App.jsx/styles/roles/src/lib. AUS gf:profil_v2. RENDU …fd0p : 7 bancs ciblés 25/25, 0 sortie ; ⚠ PAS de 4 bis (lecteurs-complets) → à faire avant montage (après la prod du 37, régime économe). L5/L6 hors wagon (L6 = jeton App.jsx + roles.js).
- 4 · smart-ki : tête neuve m1/a3-lib-ki-1113 @e7a04744df (420800 retirée par git rm ; reste 420600, < 432400 → FILE-38). 5 conflits à blanc sur @ee03cd97cb : ANKER-APP-A-POSER.md (régénéré), rechte-saat.mjs, rechteKatalog.js (src/lib, porteur a3-lib), auftragsbuch-pglite.test.js, auftragRepository.js. Le porteur refait son merge sur la tête du 38 quand je la donne, puis RENDU.

## Mise à jour 11:26Z — a/train37-1113 @3d15475f77 (431120 alias initplan) : 33 merges à blanc refaits, AUCUN changement.

## Mise à jour 11:31Z — wagon paie (orphelin ba-03, à moi depuis M1 11:13Z)
- 12 · ba-03 paie : tête REMPLACÉE par m3/paie-rouges-38-1113 @9a72ad28b3 (M3.app37, RENDU …kc9x via s-noms37 …72bi) : contient @60fd119355 ; 5/5 rouges paie réglés (n158 en dette, OUI M1) ; nav37 en attente.
- Merge à blanc sur @3d15475f77 : WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md (générés : régénérés au gel), lohn/components/LohnBereich.jsx (ordre M1 : 1er des 4).
- ⚠ touche src/lib/echtzeitKarte.js (mon jeton = T02 SEUL), src/lib/woche.js et un banc src/lib/__tests__ : jeton src/lib à vérifier avant montage (question à M1).
- Ne contient pas le lot 1 (@73b8e70f30) : monter lot 1 (5) avant.
- Wagon paie (M1 11:32Z) : jeton src/lib DONNÉ APRÈS COUP à M3.app37 (echtzeitKarte.js, woche.js, ce wagon seul) ; je le MONTE. Conditions : (1) merge-tree T02 @8b809a976d × paie @9a72ad28b3 = PROPRE ; echtzeitKarte.js fusionné garde les deux intentions (T02 : 1 ligne state:fahrgemeinschaften ; paie : clés lohn:* + ECHTZEIT_OHNE_LESER), 0 marqueur. Fichier produit par scripts/echtzeit-karte.mjs : le rejouer au gel sur la tête du train et comparer. (2) Lecteurs de woche.js dans la 4 bis du montage. (3) Rien de retiré, aucune borne neuve.
- Correction M1 : @60fd = ba-03 paie, au 38 (pas l'express lnp3).

## Mise à jour 11:38Z
- 30 · permis v4 @5b78091fa3 : nav37b RENDU (…0e41) 263/265, AUCUN rouge neuf, 0 tentative → vert complet.
- 33 · gf38 L5 (Leitlinien) : m3/gf-profil-38-l5-1113 @fac4b88736, migration 432570 (OUI A.mig …x4z4, md5 cc69f36d). Merge à blanc PROPRE sur @3d15475f77. ⚠ touche src/lib/roles.js (OUI roles.js = M1) ; A.mig : branche faite sur une tête du 37 qui portait encore 432200 → le porteur fait un MERGE simple de la tête du 37 avant le montage (pas de rebase). ⚠ « relever 58 → 59 dans 4 bancs d'inventaire » = monter une borne : décision M1 SEULE, je ne monte aucune borne.
- 33 · gf38 L5 : tête NEUVE @b14f48c429 (RENDU …e855 ; sur L1-L4 3bc8e25b69). Merge à blanc PROPRE sur @3d15475f77. roles.js l.1695 + rechte-saat + 4 inventaires (58→59) : OUI M1 (…z2sf), rien retiré. 33 bancs ciblés verts, 0 sortie. 4 bis (L1-L4 et L5) APRÈS la prod du 37. Mise à jour de base : MERGE simple de la tête du 37, PAS de rebase (pas de force-push).

## Mise à jour 11:54Z
- 31 · ArbZG nuit (FAUTE-A2-plan-09, option A) : m2/a2-plan-09-nacht-1113 @6ca3bdce5d (base coord/train-ecrans-5 @5e92b454df, PAS la tête du 37). RENDU …c5gh : 0 rouge neuf, 0 nav. AUS planung:arbzg_nacht.
  · Merge à blanc sur @3d15475f77 : conflits LIENS-LAUF-4.json, src/lib/arbzg.js, src/lib/arbzgSchreiben.js, assistent/arbzgZelle.js (son wagon 37 A2-plan a changé arbzg.js). Avec FAUTE-14 @117606bb42 : mêmes 4 conflits.
  · ⚠ touche src/lib (arbzg.js, arbzgSchreiben.js, planungsAssistent.js) : jeton src/lib à vérifier (question M1).
  · Le porteur fait un MERGE simple de la tête du 37 dans sa branche (conflits résolus chez lui, pas dans le train), puis de FAUTE-14 ou dans l'ordre que je donnerai.
  · Affichage App.jsx NON câblé (jeton App.jsx avant d'allumer EIN) : AUS seulement au 38.

## Jetons M1 11:53Z (ArbZG nuit, FAUTE-14)
- src/lib n°9 à M2.a2-plan : arbzg.js, arbzgSchreiben.js, planungsAssistent.js SEULS ; remplacements seulement, aucun fichier neuf ; APRÈS son merge du 37 ; relecture + OUI de M2.s-lib37 AVANT que je reçoive le wagon 31 ; jeton rendu à M1 au RENDU.
- App.jsx, ligne de FAUTE-14 (wagon 28 @117606bb42) : non couverte jusqu'ici → ajoutée à MON tour App.jsx (file : rech → M1.ba-24 [T4-02 + FAUTE-14, 1 ligne, remplacement] → gf38 → app37 W2). Je la pose moi-même pendant mon tour. ⇒ FAUTE-14 monte AVEC T4-02, en dernier wagon.
- planung:arbzg_nacht reste AUS au 38 ; un banc de rendu nav sera exigé avant tout allumage (train ultérieur).
- 9 · 432360 @7c8cb15515 : rejoué au filtre officiel (…w8yi) : 0 rouge neuf, 0 sortie. Tête inchangée.

## 34 · .jv-namen (M1 12:06Z, porteur M1.ba-24)
- m1/ba-24-jvnamen-38-1113 @979084b845 (base a/train37 @3d15475f77) : 1 ligne CSS dans src/styles/refonte/assistenz.js, bloc josan-vorwarnung. Ni styles.js ni App.jsx.
- Preuve sous piège v2 : base → design.klassen-existieren ROUGE (seule entrée « JosanVorwarnung.jsx: .jv-namen »), hotfix-1311-vorwarnung-gruppe vert ; tête → 2/2 fichiers, 13/13, tentatives 0.
- lecteurs-complets 3d15475f77..979084b845 : 1913 (md5 eeee320c, travail/M1.ba-24/lecteurs-jvnamen-979084b845.txt) — NON joués (régime économe) → au montage.
- 34 · OUI M1 12:08Z pour @979084b845 ; les 1913 lecteurs se jouent AU MONTAGE du 38.

## 28 + 31 fusionnés (a2-plan) — 12:14Z
- m2/a2-plan-09-nacht-1113 @b471f973cb (RENDU …7jdo) = nuit ArbZG (31) + merge de a/train37 @3d15475f77 + FAUTE-14 (28) SANS App.jsx. Merge à blanc PROPRE sur @3d15475f77. Morceau App.jsx de FAUTE-14 : travail/a2-plan/faute14-App.jsx.diff (à poser par MOI pendant mon tour App.jsx).
- Bancs ciblés : ArbZG 1623/1624, 14 : 2145/2149 ; kontrollen ② bis = base ; 3 rouges attendent la ligne App.jsx (27/27 avec le diff). ⇒ le wagon fusionné monte EN DERNIER, avec T4-02, quand j'ai le jeton App.jsx.
- ⚠ src/lib : jeton n°9 = arbzg.js, arbzgSchreiben.js, planungsAssistent.js. La tête touche AUSSI src/lib/duplikationFrisch.js (existant) et crée src/lib/duplikatNeuZuordnen.js (FICHIER NEUF), tous deux de FAUTE-14 (85c1d959cd, 117606bb42) : hors jeton n°9 → question M1. OUI s-lib37 demandé par le porteur.
- M1 12:14Z : JETON src/lib n°10 après coup à a2-plan (duplikationFrisch.js remplacement + duplikatNeuZuordnen.js neuf), conditions : OUI s-lib37 (DEMANDE envoyée), appelant + banc vert, nom sans conflit (vérifié). Appelant de prod = App.jsx (diff) → condition (2) remplie seulement avec mon tour App.jsx. ⚠ le diff App.jsx de FAUTE-14 remplace 2 lignes (l.607 import, l.8538), pas 1. Sans OUI s-lib37 : FAUTE-14 sort du 38, le reste d'a2-plan monte.
- M1 12:15Z : condition (2) remplie à mon tour App.jsx (banc vert sur la tête montée). Mon tour App.jsx = T4-02 + FAUTE-14 (l.607 import et l.8538) : remplacements seulement, aucune insertion, compte de lignes App.jsx vérifié avant et après (22520).

## Mise à jour 12:17Z — tête candidate du 37 @e40a89899d (registre problemMelden d'avant T03 v2 + Gate Sweep + kette)
- 35 têtes en merge à blanc : 34 inchangées. a2-plan @b471f973cb : 2 conflits NEUFS, WORTLAUT-ABDECKUNG.md et LIENS-LAUF-4.json (fichiers générés : régénérés au gel par les outils officiels, ou merge de e40a par le porteur).
- 11c · torWache/MA @c35045cfbb (432530) : RENDU …ejb1 : node 1551, 0 rouge neuf ; nav 265 en file. Merge à blanc sur e40a : conflits mécaniques (ETAT-CIBLE, w4-reihenfolge, manifest).

## Mise à jour 12:30Z
- 27 · verw-c @95fff9325c : RENDU …l6sb : 4121/4121 node (filtre officiel), 1 rouge NEUF ATTENDU lauf4/liens ⑧ (lien LAUF 4 neuf) → Gate Sweep / liens régénérés AU GEL par le chef. 3 constats renommés .rouge.test → .rouge.constat (15 noms AVANT = 15 APRÈS). Porteur jusqu'à la prod : M2.s-wagons37b.
- 10 · T07 Bußgeld @c1418bcfd5 (432370) : RENDU …d492, 0 sortie. Restes au GEL par le chef : drehbuch (kontrollen ① ⑦ : ligne « Grund ist Pflicht » décalée dans fuhrpark/repository.js), gate-sweep (liens ④ ⑩ : 4 portes neuves fuhrparkAbzug*), générés (WORTLAUT, ANKER, LIENS, LIENS-PLAN).
- src/lib/echtzeitKarte.js est touché par T02, paie et T07 (régénéré par scripts/echtzeit-karte.mjs) → le RÉGÉNÉRER UNE FOIS au gel sur l'union, et comparer.
- ANKER-APP-A-POSER.md : une seule régénération au gel, sur l'union (T07, T10, T42, a2-partiels, paie, smart-ki…).

## Mise à jour 12:36Z
- 11b · A2-sql mineures @1ca9669763 : nav37 RENDU (…w3ke) 62/63, 0 rouge neuf (seul p086 F1 = prod), 0 sortie → VERT COMPLET.
- FAUTE-A2-droits-01 @9995e282a6 : rejoué au filtre officiel (…fzqe), 0 rouge neuf — tête DÉJÀ dans le 37 (e40a) : rien au 38 ; 185 nav en attente chez nav37 (pour le 37).
- 16 · a2-durch : tête REMPLACÉE par m2/a2-durch-min4-1113 @9df936022b (min + min2 + min3 @6a976de877 + min4 02/03/04 ; aucune migration). 4 bis = suite entière 7140 : 10 rouges = 4 prod, 1 charge, 5 « de la chaîne » (kontrollen ① jour 2026-12-02, liens ⑦ ⑧) → régénération au gel ? (rouge kontrollen ① déjà vu par nav37c : M1 avait dit « aucun rouge n'entre » → question M1).
  · Merge à blanc sur @e40a89899d : 11 conflits (rein.rouge.test.js, abschluss/logic.js, MaFuerDich.jsx, fuerDichAnsicht.js, durchfuehrung/repository.js, LohnBereich.jsx, maPlanLogik.js, warteschlange.js, src/lib/befehle.metier.js, src/lib/ketten/ketteKompass.js, src/lib/ketten/repository.js) : le porteur MERGE la tête du 37 dans sa branche.
  · ⚠ touche src/lib (befehle.metier.js, ketten/ketteKompass.js, ketten/repository.js) : jeton ? (question M1).
- M1 12:36Z, a2-durch : JETON src/lib n°11 après coup (befehle.metier.js, ketten/ketteKompass.js, ketten/repository.js ; remplacements seulement) ; OUI de M2.s-lib37 (désarchivée 12:34Z) OBLIGATOIRE, sinon a2-durch ne monte pas. a2-durch NE régénère RIEN : au gel, je régénère (kette) puis je rejoue ses 5 rouges de chaîne ; s'il en reste un rouge → a2-durch SORT du 38. kontrollen ① « jour 2026-12-02 » : a2-durch prouve AVANT le gel qu'il est rouge, même message, sur e40a SANS ses changements ; sinon rouge neuf à corriger.

## perf b1 ⑥ (M1.ba-22) — 12:40Z
- m1/ba-22-b1-38-1113 @91f59b19fa, migration 431160 (md5 4f66aa77) : A.mig NON tel quel (…26bf) — les 2 tables neuves app_state_ma_zellen et app_state_ma_zellen_stand n'ont PAS de classe (règle : la classe dans la MÊME migration). Remède : git mv vers 20261113432580 (réservé) + 2 lignes tabellen_klassen ; A.mig relit le diff et donne le OUI. Vérifier que 431160 n'est posée ni en prod ni en staging (schema_migrations) : M1.
- Déclencheurs app_state +2 (trg_98_ma_zellen, trg_98_ma_zellen_weg) → registre c-eventlog au gel.

## Mise à jour 12:45Z
- perf b1 ⑥ : tête neuve m1/ba-22-b1-38-1113 @52baf46a16, migration 432580 (md5 f8aec8da) : OUI A.mig (…9emq), classes « system » posées dans la même migration ; 431160 RETIRÉ (NUMEROS). Reste M1 : schema_migrations prod + staging sans 431160. Déclencheurs app_state +2 au registre du gel. Rang : après 432570.
- a2-plan @b471f973cb : OUI de M2.s-lib37 (…pk8d) sur les jetons n°9 et n°10 (lecteurs 98/99 ; seul rouge = duplikat-neu-zuordnen ③, ATTENDU jusqu'à ma ligne App.jsx). Remarques NON bloquantes, à porter dans les fiches avant tout allumage : ① la porte d'écriture ne refuse jamais la nuit (pas de période) ; ② le serveur ne connaît pas la règle de nuit ; ③ duplikatNeuZuordnen NON idempotent (un 2e passage après échec partiel décale deux fois) → à traiter AVANT de passer DUPLIKAT_NEU_ZUORDNEN à « an ».
- a2-plan : tête @30bed2b75f = @b471f973cb + docs seul (3 remarques s-lib37 dans les fiches de schalter, …94zy).

## Mise à jour 12:53Z (M1 12:52Z)
- 35 · fiche postfach:domaenen (334) : m3/fiche-postfach-domaenen-37-1113 @21fe827a2e = e40a + docs/schalter/postfach-domaenen.md seul. Merge à blanc PROPRE. Documentation seulement.
- Remarques s-lib37 dans les fiches (a2-plan @30bed2b75f) : nuit ArbZG « EIN ne refuse jamais pour la nuit » = PRÉSENTE (planung-arbzg_nacht.md ①). FAUTE-14 : la non-idempotence est écrite, MAIS il manque la consigne « après un échec partiel, ne relancer que les magasins de gefallen » → demandée à a2-plan.
- 16 · a2-durch @9df936022b : NON de s-lib37 au jeton n°11 (M1 12:53Z). Une ligne INSÉRÉE dans src/lib/ketten/repository.js (~l.729) décale les suivantes → 2 rouges NEUFS : kontrollen ① (clefQuelle repository.js:745) et liens ⑦. Ce ne sont PAS des rouges de chaîne. Correctif du porteur : 0 ligne insérée (l'instruction au bout de la ligne remplacée), nouvelle tête à s-lib37 qui rejoue. Sans OUI s-lib37 : a2-durch HORS du 38.
- 16 · a2-durch, merge du 37 (…lskr) : OUI chef-38 (…verdict) à « A = version du 37 pour 02/03/04/09 (clé 03 du 37 gardée, rein.rouge supprimé comme au 37) ; B = les deux intentions (21 + ln-box, blocs 08/22) », conditions : bancs 02/03/04/09 gardés et adaptés (aucune assertion retirée), 0 ligne décalée dans les fichiers du drehbuch, correctif 0-insertion de s-lib37, lecteurs-complets puis OUI s-lib37.
- 24 · s-wagons37b @ca94bc5303 : nav37b (…v31q) 189/189 verts, 0 tentative → VERT COMPLET.

## Mise à jour 13:00Z
- 24 · s-wagons37b @ca94bc5303 : RENDU COMPLET (…85if), node + nav verts, 0 rouge neuf.
- T33 au 38 : m3/t33-38-1113 @3b47743b84 (sur e40a ; revert du revert f76f1b17ca + correctif SANS barrel : kapitel/index.js → register.js). RENDU …sng0 : ma-weg-direkt ① vert, 0 rouge neuf, 0 sortie. Merge à blanc PROPRE. Ni App.jsx, ni src/lib.
- a2-plan : tête @a51c55cd1f = @30bed2b75f + docs seul (consigne « ne relancer que les magasins de gefallen » dans planung-duplikat_neu_zuordnen.md).

## Mise à jour 13:10Z
- 19 · T36 W1 + T6-03 : tête NEUVE m3/t36-w1-37-1113 @c591f91d18 (merge de e40a89899d ; les 6 rouges neufs de l'union sont réglés). RENDU …krpp : 4 bis delta joués (2085 + 1306), 1 rouge = design.klassen-existieren .jv-namen, PRÉEXISTANT au 37 (réglé par mon wagon 34) ; 0 sortie. Merge à blanc PROPRE. App.jsx 22520 (remplacement, jeton W1). 269 nav NON joués → DEMANDE à M2.nav37 (liste travail/M3.app37/w1-38-nav.txt, md5 22c84b37).
- 36 · URGENT (M1 13:16Z) : « Gemeldet als » déborde à 390 px dans le Kasten du Wochenplan (prod). CSS refonte Planung seul (ni styles.js, ni App.jsx). Confié à M2.s-wagons37b (DEMANDE bus). Preuve : banc nav 390 px neuf rouge→vert (joué par nav37), bancs Planung verts, 4 bis.

## Mise à jour 13:20Z
- 16 · a2-durch : tête @427a1caba3 (merge simple de e40a fait ; merge à blanc PROPRE). 09 = deux fautes distinctes (37 : schicht_bestaetigen ; lui : Aushang/wochenplan_senden) → les deux gardées. Wagon a2-durch-fix (05, 08, 10, 11) REMIS par revert de 9e0a040645 (le revert du 37). rein.rouge supprimé, ses bancs déplacés dans m2-a2-durch-1113/rein-partiels-02-05.test.js (7/7, aucune assertion retirée). kontrollen ① et liens ⑦ verts sans régénération ; 0 insertion en src/lib (16b24e275c). liens ⑧ rouge : 4 liens neufs « lokal:v2:schalter_gemerkt » → régénération au gel ; s'il reste rouge → a2-durch SORT. 4 bis en cours (5103). OUI s-lib37 à obtenir sur @427a1caba3.
- 12 · paie @9a72ad28b3 : RENDU complet (…3wqy, …mpdd) : 0 rouge neuf ; liens au chef (gel).
- 27 · verw-c @95fff9325c : nav37b (…g2mi) 286/287 (④ = ee18), 0 tentative → VERT COMPLET (reste liens ⑧ au gel).
- 36 · gemeldet390 : M2.s-wagons37b a pris (…iq0m), tête @544c139639, merge à blanc PROPRE, ni styles.js ni App.jsx ; bancs en cours.
- 16 · a2-durch @427a1caba3 : NON s-lib37 (M1 13:22Z) : ketten/repository.js l.728, l'appel glockeFuerFehlendeFreigabe est APRÈS un « // » (en commentaire) → sous EIN la cloche ne part jamais. Correctif : le code AVANT le commentaire + banc neuf « cloche part sous EIN, pas sous AUS ». liens ⑧ (4 liens neufs) : régénération au gel par moi, s'il reste rouge → a2-durch sort. Puis nouvelle relecture s-lib37.
- 27 · verw-c : RENDU COMPLET (…oldg) ; seul neuf = liens ⑧ attendu (gel).
- 36 · CORRECTION M1 13:31Z : cause = .nwahl-refus (styles.js l.14303-14305) sous EIN josan.arbzg_tor, pas préexistant. Correctif : 1 ligne REMPLACÉE dans styles.js (JETON styles.js n°S1 à s-wagons37b, cette ligne seule, 21440 lignes inchangées). Preuve : banc arbzg2 d'allumage @888cd4e434 KASTEN-BREITE sous EIN ≤ 390 px + bancs Planung. josan.arbzg_tor éteint en prod (attente propriétaire), rallumé seulement avec ce correctif en prod et le banc vert.

## Mise à jour 13:35Z
- 36 · gemeldet390 @544c139639 : nav37 (…cckt) banc neuf gemeldet-als-390-kasten : ROUGE sur e40a (« scrollWidth 835 > clientWidth 348 ») / VERT sur 544c, 0 sortie. ⚠ À rapprocher du diagnostic M1 13:31Z (AUS tient, EIN déborde) : ce banc est rouge sur e40a — sous quel état de josan.arbzg_tor ? Question M1. 228 lecteurs en file nav.
- 19 · T36 W1 @c591f91d18 : nav37b (…czso, ordre M1 13:33Z) 3 rouges NEUFS → W1 NE MONTE PAS : kontrollen ② bis (kraftstoffRepository.wocheArchivieren#IDEMPOTENCE ; vert sur da87c48200 — ba-13 le disait préexistant depuis la prod 36 : à trancher), css-contraste banc-contraste.nav (scripts/m3-css/abri.mjs absent), a2-ma-06-07 A2-ma-07 (photo 0 au lieu de 1).
- M1 13:36Z : (1) wagon 36 GARDE LES DEUX correctifs (refonte = défaut AUS, .nwahl-refus S1 = défaut EIN) ; banc sous AUS PUIS EIN josan.arbzg_tor, 2 scrollWidth ; vert seulement si les deux états tiennent dans 390 px. (2) kontrollen ② bis : chef-37 tranche (5e92 contre e40a, fichier seul). W1 ne monte pas avant que ses 3 rouges soient réglés.
- 19 · W1 : M3.app37 (…fd1m) : les 3 rouges sont « neufs contre da87 » mais aucun fichier en cause n'est dans le diff W1 (17 fichiers) → ils viendraient de la tête du 37 ; rejeu sur e40a demandé à nav37b. W1 reste bloqué jusqu'à ce rejeu (règle M1 13:36Z).

## Mise à jour 13:46Z — tête candidate du 37 @0028fc5edb (e40a + FAKTEN idempotenz wocheArchivieren, docs ; prod du 37 visée ~15:05Z)
- 39 têtes en merge à blanc : 37 inchangées. Changent (fichiers GÉNÉRÉS seulement, régénérés au gel) : a2-durch @427a1caba3 (+ WORTLAUT-ABDECKUNG.md), T36 W1 @c591f91d18 (+ WORTLAUT-ABDECKUNG.md, LIENS-LAUF-4.json).

## Mise à jour 13:48Z (base @0028fc5edb)
- 19 · T36 W1 @c591f91d18 : nav37b rejoue ses 3 rouges sur e40a (…qhhw) → ROUGES aussi : ils viennent de la tête du 37, pas de W1. M3.app37 (…zu5t) : 0 rouge neuf, nav 265/269, « prêt pour le 38 ». ⚠ Règle 13:38Z : un rouge n'est préexistant que s'il est rouge, même message, sur la PROD 5e92b454df. Ces 3 rouges sont des rouges du 37 candidat (kontrollen ② bis réglé dans 0028 par les FAKTEN ; css-contraste abri.mjs absent ; A2-ma-07 photo, wagon reverté au 37 et revenu au 38 par @a16508cf87) → à faire trancher : W1 monte-t-il avec eux ? Question M1.
- 36 · gemeldet390 : tête @faf9dfb1ab = refonte (src/styles/refonte/dispo.js, +13) + 1 ligne REMPLACÉE dans src/styles.js (.nwahl-refus : min-width:0 ; max-width:min(22rem,80vw,calc(100vw - 118px))), 21440 → 21440 lignes, jeton S1. Merge à blanc PROPRE sur 0028. Bancs en cours (AUS et EIN).
- M1 13:50Z : chef-37 juge css-contraste (abri.mjs) et A2-ma-07 sur 0028 contre 5e92 (nav37 si navigateur). W1 EN ATTENTE du verdict.

## Mise à jour 13:53Z — tête candidate du 37 @a0b819812a (remplace 0028 ; prod ~15:05Z)
- a0b8 = 0028 + scripts/m3-css/abri.mjs (banc-contraste.nav) + « it A2-ma-07 retirés avec le revert d'A2-ma-07 » dans a2-ma-06-07-material-browser.test.js (verdict M1 13:53Z).
- 39 merges à blanc refaits : AUCUN changement.
- 19 · W1 : 2 de ses 3 rouges sont réglés DANS le 37 (abri.mjs ajouté ; it A2-ma-07 retirés) et ② bis par 0028 → W1 peut monter une fois le verdict chef-37 écrit (attente M1/M4).
- ⚠ 29 · A2-ma-07 @a16508cf87 : sa branche ne touche pas a2-ma-06-07-material-browser.test.js → au merge, le fichier prend la version du 37 SANS les it A2-ma-07. Le wagon 38 perdrait ses propres bancs. Le porteur (M1.a2-ma) doit merger a0b8 et REMETTRE les it A2-ma-07 dans sa branche (aucune assertion retirée).
- PASSATION (…u4r9, 13:46Z) : M4 est coordinateur en chef à la place de M1 ; le bus est le seul canal vers M4.
- M1 13:51Z : CONFIRME la passation. M4 est le coordinateur en chef ; RENDU/GO/BLOQUÉ/DEMANDE → M4 par le bus ; M1 ne tranche plus rien (ses dernières décisions transmises à M4, …psdl).
- 29 · A2-ma-07 : tête NEUVE m1/a2-ma-07-38-1113 @c17e36b6f5 (merge de a0b8 + it A2-ma-07 remis ; …k4va). Passe node en cours.
- M4 13:50Z (…xdxo) : josan.arbzg_tor ÉTEINT en staging et prod. Wagon 36 (gemeldet390) reste nécessaire avant tout rallumage.

## Mise à jour 14:03Z — tête candidate du 37 @656f5a40ce (kette sur a0b8)
- 39 merges à blanc refaits : AUCUN changement. A2-ma-07 @c17e36b6f5 inclus.
- PASSATION : M1.ba-24 PASSE au compte M4 (JUMELLES-M4, ordre du propriétaire). La jumelle reprend à la fiche passation/M1-SUITE/fenetres/M1.ba-24.md.
- 15:38Z (jumelle ba-24, compte M4) : a/train37-1113 → @43b68e8528 (revert partiel d'a2-gestes-fix, drehbuch 12-03 ; kette). 51 têtes refaites à blanc contre 43b6 : seuls t03 v2 @71c384c88f et b1 @e41b712a2a gagnent un conflit, WORTLAUT-ABDECKUNG.md (chaîne, réglé au montage par kette). Décisions 15:11Z-15:33Z : t03 banc-spielen 30→29 (a) au gel ; 432210 → 432600 après 432590 ; echtzeitKarte.js retiré de t03 (carte au gel) ; a2-gestes drehbuch (2 gestes 12-03 à id réels) DEMANDÉ à M1.a2-gestes.

## LISTE DE CONTRÔLE DU 38 — ordre M4 « tout maintenant » (…mw44, 15:54Z) — tenue par M1.ba-24 (jumelle, compte M4), 15:57Z
Base des merges à blanc : a/train37-1113 @3bba51ba4b (revert A2-gestes-03 + Gate Sweep 40/40 + kette). a/train38-1113 se crée sur le SHA DE PROD du 37 (pas avant).
Légende : [x] = prêt à monter (node + nav rendus, 0 rouge neuf) · [~] = en cours / il manque une pièce · [ ] = pas commencé. « chaîne » = conflit sur un fichier régénéré par kette (WORTLAUT, ANKER, LIENS, LIENS-PLAN) → réglé au montage par MA régénération.

| # | lot | porteur | tête (ls-remote 15:55Z) | à blanc sur 3bba | état | manque |
|---|---|---|---|---|---|---|
| 1 | T03 v2 (432590) | M1.ba-18 | m1/ba-18-t03-v2-1113 @71c384c88f | chaîne | [~] | suite entière 7270 (8 parts, renfort a3-sql + chef-serveur-2) — gp-07 795/795 + gp-06 873/873 (a3-sql), gp-04+05 1667/1667 (chef-serveur-2), 0 rouge, 0 sortie à 16:08Z ; nav 515 (nav37) ; jetons kvEigen.js ACCORDÉ (M4 …mw44), backup.js APRÈS gf38 ; OUI s-lib37 final (…xn5w) ; banc-spielen 30→29 au gel (décision 15:22Z) |
| 2 | A2-ma-07 (mtFoto) | M1.a2-ma | m1/a2-ma-07-38-1113 @c17e36b6f5 | propre | [x] | — (node 1319, 2 rouges = 5e92 ; nav 3/3 …miav) |
| 3 | a2-gestes : A2-gestes-03 (code + bancs unitaires + banc de mesure) | M2.s-noms37 | m2/a2-gestes-38-1113 @b13ac643dd (base 3bba) | — | [~] | DÉCISION (b) 16:05Z : pas de gestes monat-zu, pas de CONNUS, registre rueck comme au 37 (rejeu à id réels mesuré impossible …zhjf) ; 4 bis à rendre ; (a) instrument au 39 |
| 4 | verw-c | M2.s-wagons37b | m2/verw-c-38-1113 @95fff9325c | CONFLIT repository.js | [~] | merge 3bba par le porteur + 4 bis + colonne 5e92 |
| 5 | T40 v2 ét. 1-2 (+ decor-colonnes, km-kopfzahl v2) | M2.s-wagons37b | m2/s-wagons37b-1113 @ca94bc5303 | propre | [~] | 182 transitifs nav (nav37) à rendre |
| 6 | W1 app37 (T36) | M3.app37 | m3/t36-w1-37-1113 @c591f91d18 | chaîne | [~] | 3 rouges réglés dans a0b8 → rejouer sur la tête 37 ; nav 265/269 |
| 7 | b1 ⑥ 432580 | M1.ba-22 | m1/ba-22-b1-38-1113 @e41b712a2a | chaîne | [x] | 4 bis 1865 (87b9feee) 1595 node + 270 nav, 0 rouge neuf, colonnes 656f/5e92 (…7nqa) |
| 8 | 420800 → 432560 ; 431380/431390 retirés | A.mig | (FILE-38) | — | [~] | FILE-38 d'A.mig avec l'ordre complet |
| 9 | permis TL/EL v4 (432210 → 432600, après 432590) | M2.s-droits37 | m2/fuehrerschein-v4-38-1113 @8e52233705 | propre | [~] | OUI A.mig 432600 md5 31dbb23f (…lx0j) ; git mv + merge + 4 bis + 265 nav (…9ino, accusé …kyxw) |
| 10 | wagon 36 « Gemeldet als » 390 px | M2.s-wagons37b | m2/s-wagons37b-gemeldet390-38-1113 @faf9dfb1ab | propre | [~] | 240 lecteurs nav (nav37) ; après sa prod : rallumer josan.arbzg_tor (M4) |
| 11 | .jv-namen (wagon 34) | M1.ba-24 | m1/ba-24-jvnamen-38-1113 @979084b845 | propre | [x] | lecteurs 1913 (md5 eeee320c) à jouer AU MONTAGE |
| 12 | nuit ArbZG a2-plan 09+37+14 | M2.a2-plan (archivée) → moi | @b471f973cb (RENDU …vxwh) | chaîne | [~] | App.jsx l.607 + l.8538 au tour de ba-24 (file jeton) ; jetons src/lib n°9/10 OUI |
| 13 | a2-durch min4 | M2.a2-durch | m2/a2-durch-min4-1113 @4b95fd55cf | chaîne | [~] | nav 66 sur la tête finale (nav37) ; liens ⑧ 4+3 à la table de jeu au gel |
| 14 | T07 Bußgeld (432370) | M1.ba-22 | m1/ba-22-T07-37-1113 @c1418bcfd5 | chaîne + audit-schirm-rendu.test.js | [~] | node + nav FAIT (500/505 …1iyb) ; conflit audit-schirm-rendu au montage (UNION) |
| 15 | torWache 432530 | M2.s-maplan37 | m2/s-maplan37-torwache-1113 @c35045cfbb | CONFLIT ETAT-CIBLE, w4-reihenfolge, manifest | [~] | merge 3bba (UNION) par le porteur ; nav 58/265 à rendre |
| 16 | FAUTE-A2-droits-03 (432540) | M2.s-droits37 | m2/s-droits03b-38-1113 @65cbbb9188 | propre | [~] | suite entière à relancer ; jeton rechteKatalog.js à vérifier ; nav 469 |
| 17 | A2-droits mineures 02/04/05/06 | M2.a2-droits | m2/a2-droits-1113 @fca815c8fa | propre | [~] | 4 bis 6221 (≈2 h) |
| 18 | A3-01 + PT409 | M1.a3-sql | m1/a3-sql-fix-1113 @ce4a8bd17b | CONFLIT manifest | [~] | 2 bancs nav (umzug-u4-material, k436) + 69 nav ; merge 3bba (UNION manifest) |
| 19 | fiche 334 (postfach:domaenen) | M3 | m3/fiche-postfach-domaenen-37-1113 @21fe827a2e | propre | [x] | doc seulement ; LOT-2 ⑦ après la prod |
| 20 | t06 (FAKTEN au gel) | M1.ba-24 (orphelin) | m1/ba-24-t06-38-1113 @4d015a515a (= 7f38 + merge 3bba, UNION audit-schirm-rendu sur la même ligne, 885 lignes) | réglé | [~] | 6 fichiers wagon + audit 389/389, 0 sortie ; 4 bis complet au montage ; FAKTEN + BEWEIS au gel |
| 21 | T02 (432330 ; echtzeitKarte) | M1.ba-24 (orphelin) | m1/ba-24-t02-38-1113 @71fdc42308 (= 8b80 + merge 3bba, UNION manifest additive) | réglé | [~] | t02 + ba05 + audit 378/378, 0 sortie ; echtzeitKarte 208 = 37 ; 4 bis complet au montage ; liens ⑧ et carte au gel ; nav T02 |
| 22 | a3-lib (07/09/13) | M1.a3-lib | m1/a3-lib-fix-1113 @d20c94e593 | chaîne | [~] | RENDU lecteurs ~5420 |
| 23 | smart-ki | M2.a2-durch (M4, …v8kw) | m2/s-ki37-1113 @3af1091e43 | CONFLIT ANKER, rechte-saat.mjs, auftragsbuch-pglite, rechteKatalog.js (src/lib), auftragRepository.js | [~] | merge 3bba par le porteur + JETON src/lib rechteKatalog.js (s-lib37) ; 420800 retirée (M1 10:55Z) |
| — | 030100 | — | — | — | DEHORS | décision (jamais en prod) |
| — | koepfe P2 | — | — | — | DEHORS | ABANDONNÉ (propriétaire 10:45Z) |
| — | T18 Worker | propriétaire | fiche @cfe7a65093 | — | DEHORS | installé par le propriétaire APRÈS le 38 |

### File du jeton App.jsx (tenue par M1.ba-24 depuis …mw44) — UN porteur à la fois
0. (HOTFIX ArbZG GF : n'a PLUS besoin d'App.jsx, …38qv 16:30Z ; jeton src/lib arbzgSchreiben.js chez M4 ; migration 432610) → 1. M3.rech → 2. M1.ba-24 : T4-02 + FAUTE-14 + nuit ArbZG (l.607 import + l.8538) → 3. M3.gf38 (L6) → 4. M3.app37 (T36 W2).
### Jetons src/lib (M4 …mw44)
- kvEigen.js → M1.ba-18 : ACCORDÉ. backup.js : d'abord M3.gf38 (a posteriori, relu s-lib37), puis M1.ba-18. echtzeitKarte.js : régénérée par moi au gel. rechteKatalog.js : smart-ki et A2-droits-03 → à vérifier (un porteur à la fois).
- 16:33Z · gf38 (M3.gf38, L1-L4 @88d755618a, L5 @ddc1bf0ef1, L6 local @0246ec7c80) : décisions du chef : merge 3bba ; liens ④⑩ régénérés au gel par moi ; AUS-06 → migration NEUVE (pas de changement de 432570), numéro A.mig > 432610 (432610 = hotfix ArbZG GF) ; fixture t36/e2-stammdaten OUI sous condition (seule la ligne « Unternehmensleitlinien » ajoutée dans les 4 cas master, diff + md5 au RENDU) ; L6 attend le jeton App.jsx (rang 3). Hors liste M4 : ajouté ici pour ne rien oublier.
- 16:37Z · coord/train-ecrans-5 = 3bba51ba4b (vu par ls-remote) : la prod du 37 semble en cours. J'attends le SHA DE BASE donné par M4 avant de créer a/train38-1113 (doit contenir 1f28c6c796 et 5e92b454df).
- 16:41Z · 37 EN PROD @3bba51ba4b (M4 …13z9). a/train38-1113 créée sur 3bba. Montés (dans cet ordre) : A2-ma-07 @9c292fe6ca, .jv-namen @979084b845, fiche 334 @21fe827a2e, b1 ⑥ @e41b712a2a, T07 @c1418bcfd5 (+ 8687b3c99d : nom de personne retiré l.47 de fuhrparkAbzug.js), T02 @71fdc42308 (manifest UNION), t06 @4d015a515a, a2-durch @4b95fd55cf → tête @9075320e3e. Suite entière en 8 parts : travail/M1.ba-24/suite-38-9075/.
- 16:55Z · a2-gestes @b13ac643dd monté (décision b) ; f30eda5c17 : nom réel retiré d'un banc de T02 (ba05-terrain-fotos l.26 → pseudonyme, 6/6 vert, 0 sortie). Tête @f30eda5c17. Fixture gf38 e2 : OUI écrit (4 changements, même droit). 432620 (gf38 AUS-06) OUI final A.mig. 432630 (classe system audit_g6) : porteur M1.ba-24, relecture chef-serveur-2. permis v4 nav 3318/3320 0 rouge (…bjxp), node attendu. torWache : merge fait @c2d87c0e97, 4 bis fin ~18:45Z. t03 gp-03 : w2-datenschicht P04 (state:unterkunft_probleme) → carte au gel.
- 17:00Z · CONDITION DU GEL (règle du propriétaire 16:54Z, M4 …gehc) : contrôle visuel CSS par nav37/nav37b de CHAQUE écran changé par le 38 (390 + 1440, clair + sombre, rôles concernés, interrupteurs AUS et EIN) ; captures listées, « défauts vus : 0 », correctif CSS d'abord sinon. 432630 : 1 rouge neuf (lecteur _katalog-aus-den-migrationen ne lit pas le bloc do $$) → retour à A.mig (…7vz7), pas monté. gf38 fixture e2 commitée L5 @19b3b4c4f3 (md5 c4b875ef).
- 17:11Z · prod → coord/train-ecrans-5 @ac4659d5b8 (hotfix heute-zuerst, CSS) : mergée dans le train (3cd018cdeb). gp-00 (1052) : 4 fichiers rouges ; rejoués seuls sur 9075 et sur la prod ac46 : listen-wache-pglite et papierkorb-pglite = charge (verts seuls) ; agenten-datumfeld ③ (t06, MaUrlaubAenderung l.59-60 input date nu) = NEUF → corrigé par moi (DatumFeld, 0 ligne en plus, 766/766) @141b2b3d7e, remonté → train @9991a3e6b7 ; audit-knopf-ohne-grund (T07, FuhrparkAbzuegeTeil l.78-79 sans title) = NEUF → DEMANDE à ba-22. 432630 v2 (md5 0514f1dd) : 638/638 verts, vergleich 0 → relecture chef-serveur-2 demandée (…n3ph), branche m1/ba-24-g6-klasse-38-1113 @7e27e8b5fa.
- 17:18Z · 432630 (OUI chef-serveur-2 …rvuv) MONTÉ (m1/ba-24-g6-klasse-38-1113 @7e27e8b5fa). t03 v2 @71c384c88f : node ACCEPTÉ (7270/7270, …l0qk) ; attend jeton backup.js (après gf38) + 515 nav.
- 17:24Z · prod → @1e9ec7af02 (hotfix ArbZG GF, 432610) mergée dans le train (manifest UNION vérifiée : 0 entrée perdue des deux côtés). Remontés/montés : T07 @088d68f297 (title sur 2 boutons), permis v4 @8e52233705 (432600), T50 principale @24e8426128. Tête @f21cd3a5e1. Migrations du 38 dans l'arbre : 432330, 432370, 432580, 432600, 432630 (432610 = prod). T50 voie (i) + regex + 2 questions → train 39. W1-38 @709dfbf88f : attend 136 nav (nav37).
- 17:32Z · t06 : 418450 (numéro retiré) → 432320 (git mv, md5 8c131fc3), t06 @f63f2463b8, remonté ; clé du manifeste unique ; vergleich 0 sur le train. Tête @7b6b62097c. A.mig : hors ordre OUI pour tout le 38 sous 432610 (0 objet commun) ; 432600 gardé. Attendus au 38 avec OUI A.mig : 432530 (torWache, nav 277), 432540 (A2-droits-03), 432570 (?), 432590 (t03), 432620 (gf38).
- 17:38Z · gf38 L1-L4 @dd8a57159c, L5 @a6510694eb (CSS reporté, 1321 lecteurs 0 rouge neuf) : montage au jeton src/lib a posteriori de M4.
- 17:48Z · gp-00 + gp-01 @9075 FAITES (2030/2030, 0 sortie) : 2 rouges neufs corrigés (t06 DatumFeld, T07 title), 4 charge, 3 chaîne/registre au gel (c-eventlog 99→100 T02, kontrollen ① lignes fuhrpark, liens), 2 préexistants prod (leser-anker ⑬, sceaux-morts ②) — travail/M1.ba-24/suite-38-9075/RESULTAT-gp00-gp01.md. Pas de renfort reçu : je lance gp-02 puis gp-03. A3-01 @63a584b228 : node 1589/1589, attend 277 nav.
- 18:22Z · OUBLIÉS (M4 …thjk) : répartition travail/chef-38/OUBLIES-REPARTITION.md ; porteurs M3 (…lqlz) : L07 fenêtre neuve, T28 css37b, paie app37, renforts rech = R1, lnp3 = R2. Montés : a2-modules @ebd47be25b, uk-06/07 @b7925f6002, cloche client @c5090fbb01, wocheArchivieren idem @e07f9f82cd, ba07-07 @9c03195c94 (test : ligne du train gardée), T33-38 @3b47743b84, T18 wagon m1/ba-24-t18w-38-1113 @41f042a2c2 (401800/810/820 → 432690/700/710), A2' + fileindex m1/ba-24-fileindex-38-1113 @b49839eed4 (431440 → 432750, 432350 → 432770 ; w4 NACH_32 UNION ; c-eventlog : n à l'acte de registre du gel, PGlite dit 101). Correctif chef : datei-waise l.51 (vraie table arbeitsunfaelle). PAS montés : T01 warteschlange (conflit de fond avec FAUTE-ARBEITSUNFALL-01 « pas de photo » → R1), lot j nurLesen (App.jsx → file du jeton). Tête @1660dbedcb. Lecteurs directs des petits wagons 142/142, T18 248/248 (branche), fileindex 76/76, 0 sortie.
- 18:29Z hotfix 432650 monté @0e3606b312 (97/97). Complément …m94z réparti (OUBLIES-REPARTITION.md). Rouge v10 .jv-namen : correctif m1/ba-24-jv-v10-38-1113 @0a707d1e8e, lecteurs en cours. notiz 432410→432910 : porteur ba-24.
- 18:30Z css37b : T32 @664cb7f53b + reste @133a11abf9 acceptés, montage après nav37b (reste puis T32 ; LohnBereich résolu par le chef) ; T31 + MaPlan → 39.
- 18:35Z OUI épingle e2 master-* (A2-droits-03, s-droits37) ; R2 wagon 16 : AV-12 abandon déclaré (doublon A2-gestes-03), le reste au 38 ; s-lib37 OUI datei-waise l.51 ; notiz m1/ba-24-notiz-38-1113 @86009df0b3 (432910, vergleich 0, 1605 lecteurs en file) ; gp-02/03 FAIT.
- 18:41Z A2-droits mineures @7b1149a1ea accepté (merge à blanc propre, montage après 515 nav) ; jeton App.jsx : L07 G3 (josan37 @a60b32b57b) au rang 5 ; A.mig OUI notiz 432910 (…2p7r).
- 18:50Z MONTÉS : jv-v10 @0a707d1e8e (v10 vert ; 1700 lecteurs CSS : 0 rouge du CSS) et t37-welt @db71173c84 (t37/t37b, rouges neufs du hotfix 432650 dans leurs mondes « sans correctif »). Tête a/train38-1113 @e106b5f15d ; 22520/21440/1901 ; 23/23 directs, 0 sortie. ROUGE NEUF OUVERT : wache1 ① fantôme audit_g6_nz_sicherung_20261104 (g6 432630, merge c65fbaf93d) → A.mig …h6x8 (v3 avec create table if not exists, sinon revert déclaré et g6 → 39). Restes de chaîne au gel : kontrollen ①⑦, liens ④⑦⑧⑨⑩, leser-anker ⑬, w2-datenschicht (carte) ; préexistant prod : sceaux-morts ②.
- 19:02Z MONTÉS : 432630 v3 (m1/ba-24-g6v3-38-1113 @7ce90eaadc, A.mig …u7pe ; wache1 vert, rouge neuf FERMÉ) et A2-droits-03 @6de0d330e1 (suite 7306 + nav 474, épingle e2 master OUI). Tête @08b744651f, vergleich 0, 87 fichiers nom (= prod). C6 paie @1a0ad48e04 accepté, attend 199 nav (nav37b). OUI s-lib37 bancs t37/t37b.
- 19:12Z T28 @13bacaf384 accepté (jeton App.jsx du 37, 23 remplacements, 22520), montage après nav37 259. Paie 3 : (b) boucle cassée côté code ; jetons src/lib echtzeitKarte/woche à M4, sinon 39.
- 19:31Z M4 …j6hw : répartition acceptée, GEL 21:30Z (coupure des rendus 21:00Z). Jetons src/lib : gf38 a posteriori OUI (sous s-lib37), backup.js gf38 puis ba-18, woche.js app37, echtzeitKarte.js app37 après gf38. 432670 : hotfix possible ce soir.
- 19:37Z A3-01 vert (node 1589 + nav 277) = contenu de notiz @86009df0b3 (432910) ; paie 3 candidat 38 (echtzeitKarte régénérée par l'outil), rendu avant 21:00Z.
- 19:43Z PROD 51b741141d (hotfix quelle-dokumente) MERGÉE dans le train : tête @e3803489d3 ; directs 38/38 (6 fichiers kvLeseRecht + hotfix), 0 sortie ; les 1328 lecteurs du delta passent dans la suite entière de 21:00Z. a2-ma-fix @249807b4bc node accepté, attend nav. T10 @6d79a7e2e7 : 4 bis + nav ~20:40Z.
- 19:50Z a2-ma-fix → 39 (porteur, …tpwy). Paie 3 → 39 (nav 21:20Z > coupure).
- 19:54Z MONTÉ notiz = A3-01 (m1/ba-24-notiz-38-1113 @86009df0b3, 432910 ; A3-01 rendu vert node 1589 + nav 277 ; 1605 lecteurs sur le 38 : 0 rouge neuf, les rouges sont ceux de sa base 0e36 corrigés depuis + chaîne du gel + 1 charge). Tête @729e94851f ; vergleich 0 (1035) ; 22520/21440/1901 ; 87 ; directs 46/46, 0 sortie.
- 19:55Z T48 et T10 → 39 (4 bis après la coupure). a2-ma-fix : 39 sauf avis contraire de M4. Abandonnés PRIS : tous au 39 (M4 …h0qw).
- 20:05Z a3-lib → 39 (incident navigateur 19:59Z, 70 refusées 0 acceptée ; RENDU impossible avant la coupure). Répétition du gel sur scratchpad/wtgel @729e94851f : gate-sweep 40/40, kette.sh 2 portes EXIT=0 ; kontrollen EXIT=1 : fehlendeFakten 6 (t06 ×2, T07 ×4), fiches FAKTEN en préparation pour le gel.
- 20:19Z PROD 4c2d28014c mergée (@eac5e43f8b ; 432660, e4e41f4698) ; R2 wagon 5a A2-sql @ae763b0e4a MONTÉ (432800…432890) → tête @afc62ec8bf ; lecteurs 51b7 1328 : 0 rouge neuf. Répétition du gel : 6 FAKTEN t06/T07 écrites (kontrollen EXIT=0, 2 portes EXIT=0) ; restent blocs monat rueck (A2-gestes-03) et ligne 691→710 (T07). T10 nav 202/202 vert mais 4 bis 22:20Z → 39.
- 20:33Z T32 @664cb7f53b MONTÉ (nav 192/192 ; LohnBereich l.1 train + l.2 T32) → tête @ea3c315b2e ; directs 1557/1557. Reste css37b → 39. C6 nav 195/199 (4 rouges chaîne/charge, rejeu ~20:50Z). DEMANDE M4 …ar4r : sceaux-morts ② (10 neufs) au gel.
- 20:39Z C6 MONTÉ → tête @ac3fb7a389. Répétition du gel : t06 refaites au 30.11 (8 sceaux reviennent) ; restent 2 sceaux morts neufs rueck (couverture A2-gestes-03) → M4 (a) recommandé. verw-c node OK, nav 294 en attente.
- 20:47Z M4 …280o : (a) OUI (sceaux-morts ② déclaré 10→12, rejeu 04.12 au 39). Script du gel prêt et testé sur @ac3fb7a389 (scratchpad/gel-faits.sh + gel-registre.sh) : 8 fiches FAKTEN (t06 au 30.11, T07, rueck monat), 175 citations recalées, gate-sweep 40/40, kette 2 portes EXIT=0, chaîne verte sauf sceaux-morts ② (2 neufs déclarés). verw-c → 39.
- 20:58Z COUPURE : tête @ac3fb7a389 (voir message …coupure à M4) ; attente de la prod de 21:15Z puis GEL.
- 21:13Z GEL : prod 46b5f01613 mergée @bb29f0d654 ; COMMIT DU GEL @4d2b6100ca (FAKTEN t06/T07/rueck, 175 citations recalées, gate-sweep 40/40, kette EXIT=0, registre c-eventlog 99→101 ; sceaux-morts ② déclaré 12). Build 140. Suite entière 8 parts (travail/M1.ba-24/suite-38-gel), visuel + 522 nav (nav37/37b), FILE-38 à A.mig.
- 21:31Z Suite du gel : gp-004..007 VERTS (s-lib37, a2-droits, s-droits37). FILE-38 A.mig @eb4dce1f82 (23 md5 = ma liste ; sondes AVANT/APRÈS 0). Visuel nav37 lancé 21:28Z (~22:10Z).
