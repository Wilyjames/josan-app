# RAPPORT — tri de la boîte M2 avant le 12.11 13:00Z (M2.t-urgent)

Lecture seule. Aucun accusé posé. Bus lu à 14:00Z (tête a7b401f9bd).
Boîte M2 avant 13:00Z : 568 messages sans accusé. 96 sont à trier (18 BLOQUE, 72 DEMANDE, 6 URGENT). Les autres (239 INFO, 214 RENDU, 17 VERDICT, 2 ACK) ne sont pas triés ici.

## Bilan
- **RÉGLÉ : 88**, dont 18 « dépassés » (surtout les ordres du train 33, en prod @8ccb1e3112).
- **ENCORE OUVERT : 8.** Les preuves de « non fondu » ont été vérifiées avec `git merge-base` contre la prod @ed7fbec01e et le 34 (@35505011a9 + paquet @ceeee07c92).

## Encore ouvert (8)
| n° | id | sujet | ce qui manque | porteur proposé |
|---|---|---|---|---|
| 1 | …tb8f | P052-4 ligne lohnkosten.festsatz | correctif sous AUS sur m2/fautes-app-1112 @914487a1b7 : ni en prod ni au 34 | M2.chef-train-a (35) |
| 2 | …kubp | P059-1 / P067-6 / P070-02 | P059-1 et P070-02 sont en prod ; le wagon P067-6 @00072bc536 n'est fondu nulle part | M2.chef-train-a (35) |
| 6 | …mslj | PR-off-l-04 boot-wache.js dans KERN | aucun choix (a)/(b)/(c) trouvé (relais …b4c3) ; le KERN de prod n'a pas boot-wache.js | M2 (décision ex-A) |
| 7 | …ly7i | axe L hors fichiers | il manque la décision outbox_idb (PR-off-l-01) ; PR-ma-l-03 @a237a5a4f8 non fondu (ma-f-04 en prod) | M2 (décision) puis M2.chef-train-a |
| 8 | …zz0u | PR-gf-l-04 Stammdaten 3 matrices | OUI sous AUS (…sygn), mais a/u-app3-b @26d529dc2f n'est ni en prod ni au 34 | M2.chef-train-a (35) |
| 10 | …1o5e | PR-off-l-02 chunkImportMap, ma-l-04 | aucune décision chunkImportMap ; ma-l-04 orphelin (fix-profils-off-ma archivée) | M2 (décision) + une fenêtre libre |
| 28 | …png9 | plafond Vorschuss 429110 + S2 client | les 3 questions au propriétaire (base Brutto, « net », « déjà gagné ») sont sans réponse ; S2 client @e1eb2369c5 n'est ni en prod ni au 34 ; Tausch 429840 est au 34 | propriétaire (via M2), puis M2.chef-train-a |
| 96 | …1a47 | fenêtres M1 libres | ba-02/04/15 ont un lot (…qcz0) ; ba-01 est encore « LIBRE » dans etat/M1.md à 13:30Z | M2 (coordinateur) |

## Réglé, mais avec une suite à surveiller
- n° 48 …zvp1 : l'archivage de la semaine 2056 reste à faire après le GO du 34 (passation/A/ETAT.md:56).
- n° 84/85 …4imb/…vhru (GO 34, FAKTEN) : les FAKTEN sont posés (@84733c2b08 dans @ceeee07c92). lesung-portes et kontrollen ①③ attendent la régénération du drehbuch → M2.chef-train-a / t34-a.
- n° 83 …7wzu (ohneSitzungWache) : fondu au 34 (0866771b4e), pas encore en prod.
- n° 4 …k8vx (fraîcheur Team) : le code est en prod sous AUS ; l'EIN est chez M2.chef-profils-2.

## Tableau complet (96)
| n° | id | type | sujet court | verdict | preuve ou porteur |
|---|---|---|---|---|---|
| 1 | 20261111T192008Z…tb8f | BLOQUE | P052-4 : ligne lohnkosten.festsatz (Nachweis) | OUVERT | M2.chef-train-a : fondre m2/fautes-app-1112 @914487a1b7 (P052-4 corrigée sous AUS, …25tp). Absente de la prod et du 34. Ensuite EIN lot D (…aeqz). |
| 2 | 20261111T192019Z…kubp | BLOQUE | Décisions P059-1, P067-6, P070-02 (décision 31) | OUVERT | P059-1 (428900 @e7c81ee263) et P070-02 (@42244db6bc) sont en prod. M2.chef-train-a : le wagon P067-6 @00072bc536 n'est fondu nulle part. |
| 3 | 20261111T192446Z…ptih | BLOQUE | Correctifs a/* qui dorment >4 h : les reprendre ? | RÉGLÉ | Relais …iy2b, puis verdict A …09p1 §1 : OUI, train33 fond. En prod : squash rev-statistik eb2b317348, rev-fahrgemeinschaft 45fd329d21. |
| 4 | 20261111T192448Z…k8vx | BLOQUE | PR-tl-l-02 / tl-l-03 : règle de fraîcheur | RÉGLÉ | Décision A …nn8m (lot fraîcheur, 15 s). frische.js en prod @54dfc95617 sous lesen:frische_15s AUS. L'EIN est chez M2.chef-profils-2. |
| 5 | 20261111T192502Z…r534 | DEMANDE | PRÊTE-AUS : 3 preuves avant EIN | RÉGLÉ | Preuves (a)(b)(c)(d) rendues : …yjm1, …fafk, …rr19. Suites : 428510 au 33, 428600 au 34. buero_korrektur_uhr=an (prod/READ_FROM.md:152). |
| 6 | 20261111T193549Z…mslj | BLOQUE | PR-off-l-04 : boot-wache.js dans KERN contredit R24⑧ | OUVERT | M2 (ex-A) doit choisir (a), (b) ou (c). Relayé …b4c3, aucun verdict trouvé. Le KERN de prod (sw.js:88) n'a pas boot-wache.js. |
| 7 | 20261111T194722Z…ly7i | BLOQUE | Axe L : PR-off-l-01/02, ma-l-03/04/07, off-c, ma-f-04 | OUVERT | Routage fait (…z94g, …xnu7) ; ma-f-04 en prod @83bd423bb3. M2 (ex-A) : décision outbox_idb (PR-off-l-01) ; ma-l-03 @a237a5a4f8 non fondu. |
| 8 | 20261111T194925Z…zz0u | BLOQUE | PR-gf-l-04 : Stammdaten monte 3 matrices d'office | OUVERT | Verdict OUI sous AUS (…sygn). M2.chef-train-a : le wagon a/u-app3-b @26d529dc2f (stamm:rechte_zu) n'est ni en prod ni au 34 (…9cez). |
| 9 | 20261111T200129Z…47jd | BLOQUE | 020-F1 : startAnsicht.js réécrit tout lien en / | RÉGLÉ | Décision du propriétaire relayée …a6t4 (lien ouvert si droit). Correctif f26e57b4f2 (zéro rouge 020-F1) en prod @ed7fbec01e. |
| 10 | 20261111T200156Z…1o5e | BLOQUE | PR-off-l-02 chunkImportMap, ma-l-04, ma-l-07, ma-f-04 | OUVERT | M2 (ex-A) : aucune décision chunkImportMap trouvée. ma-l-04 orphelin (fix-profils-off-ma archivée, …29gg). ma-f-04 réglé @83bd423bb3. |
| 11 | 20261111T201949Z…ncg3 | DEMANDE | Candidat 33 : base 32f, 7 fichiers, dette 428000/430100 | RÉGLÉ (dépassé) | Réponse …ktfi. Train 33 en prod @8ccb1e3112 (HISTORIQUE.md l.10-11, LISTE-POSE-33 15/15). |
| 12 | 20261111T204536Z…hj0i | DEMANDE | FAUTE 32e (select natif + préfixe) ; base 33 | RÉGLÉ (dépassé) | Réponse …yivf. Express m2/express-32e-fautes @cd46ef630c en prod. 33 en prod @8ccb1e3112 sans 428600. |
| 13 | 20261111T205726Z…seef | DEMANDE | Synchro générale + archivage : ACK | RÉGLÉ | ACK M2 …29gg (21:10Z), complété par …wtcr (21:30Z) ; A y répond …09p1. |
| 14 | 20261111T212808Z…28cl | DEMANDE | 33 : + 428800 + 428900 | RÉGLÉ (dépassé) | 428800 et 428900 posées au 33 (HISTORIQUE.md l.11) ; @41516b9583 et @e7c81ee263 dans la prod. Preuves …baae/…1h0s. |
| 15 | 20261111T213140Z…pin7 | DEMANDE | c-material-fix sur le compte M2 : la garder | RÉGLÉ | ACK M2 …6lik : finie et archivée, m1/c-material-fix @0d9396ef1e est au 33. |
| 16 | 20261111T213825Z…hrq4 | BLOQUE | Kraftstoff › Adressen : champ sans droit (42501) | RÉGLÉ | HOTFIX Kraftstoff › Adressen @b4bd916251 (express 32k), dans la prod @ed7fbec01e. |
| 17 | 20261111T214718Z…l3bx | DEMANDE | 33 : + gf-c-12 client + l-zero-3, puis FIGÉ | RÉGLÉ (dépassé) | @bfc89fbe32 et @4d0f26290a dans la prod ; remplacé par …x8dw et la suite ; 33 en prod @8ccb1e3112. |
| 18 | 20261111T215242Z…x8dw | DEMANDE | 33 : base = 32j @ba579f7185 ; 303000 sort | RÉGLÉ (dépassé) | Remplacé par …qu7r et …i8ue. 33 en prod @8ccb1e3112 sans 303000 (HISTORIQUE.md l.11). |
| 19 | 20261111T221149Z…huyb | DEMANDE | Réserve deletedAt antraege : acceptation écrite | RÉGLÉ | Verdict A.chef-train …9add : « réserve acceptée », la voie archiviert part au 34 (relais M2 …cuwa). |
| 20 | 20261111T221314Z…huch | DEMANDE | 33 : manque 32j + l-zero-3 ; + lot-g, q-waechter-3, f-plan-09 | RÉGLÉ (dépassé) | lot-g @8c5e3f901e, q-waechter-3 @2d153d35d4 et f-plan-09 @c0f20ca59f dans la prod ; 33 en prod @8ccb1e3112. |
| 21 | 20261111T221723Z…qu7r | DEMANDE | 33 : base = 32k @cb69b5f7e8 | RÉGLÉ (dépassé) | Remplacé par …i8ue (base 32l). @cb69b5f7e8 dans la prod ; 33 en prod @8ccb1e3112. |
| 22 | 20261111T222507Z…rvik | DEMANDE | 33 : l-zero-3 remplacé par l-refus-5 | RÉGLÉ (dépassé) | l-refus-5 + l-zero-3 passés en express 32m f2390e145f (dans la prod @ed7fbec01e). |
| 23 | 20261111T222744Z…i8ue | DEMANDE | 33 : base = 32l @a8a8357607 | RÉGLÉ (dépassé) | @a8a8357607 dans la prod ; 33 en prod @8ccb1e3112 (HISTORIQUE.md l.10). |
| 24 | 20261111T223514Z…oksn | URGENT | Pointer hors ligne refusé (repository.js:147) | RÉGLÉ | Dans la prod : zeit-offline b611892fbc (fusion 33a 5f453f66a1), BA01-LIB-1 d603bec26d, fichier hors ligne 5e47447889 (L-REFUS-7). |
| 25 | 20261111T223659Z…cn5a | DEMANDE | 33 : derniers wagons, coupure 23:00Z, FIGÉ ≤ 23:15Z | RÉGLÉ (dépassé) | FIGÉ 9da32eaea6 (…lkuc, 23:39Z) ; train 33 en prod @8ccb1e3112 le 12.11 04:20Z (HISTORIQUE.md:10) |
| 26 | 20261111T223951Z…6tqr | URGENT | Ganze Woche bestätigen reste « offen » (M1.ba-10) | RÉGLÉ | m1/ba-10-bestaetigen-woche-1111 @bba7ade3f3 dans la 33a @bcf6e6d236, ancêtre de la prod @ed7fbec01e |
| 27 | 20261111T224813Z…0r0b | DEMANDE | 33 : base = 32n @34e8932e3e ; l-refus-5-33 inutile | RÉGLÉ (dépassé) | 34e8932e3e est ancêtre de la prod 33 @8ccb1e3112 ; FIGÉ 9da32eaea6 (…lkuc) |
| 28 | 20261111T231402Z…png9 | BLOQUE | S2 client + plafond Vorschuss 429110 + Tausch rouge | OUVERT | propriétaire (via M2→A) : les 3 questions du plafond 429110 (base Brutto, « net », « déjà gagné ») sans réponse nulle part. S2 client @e1eb2369c5 (…hnij) et Tausch 429840 (train 34) suivis |
| 29 | 20261111T232455Z…x0lz | DEMANDE | Congés : droit = saisie, reste baisse, banc 3 points | RÉGLÉ | banc m2/banc-conges-1111 @68164ae91c rendu (…u915) ; règle dans DECISIONS.md « Paie et congés » |
| 30 | 20261111T232526Z…vr1w | DEMANDE | Congés : cas exact 24 − 2 genehmigt = 22 | RÉGLÉ | pris …j8to ; RENDU …u915 « cas 24−2=22 OK partout » @68164ae91c |
| 31 | 20261112T001208Z…p0cf | DEMANDE | Congés : 3 FAUTES au 34 derrière AUS urlaub_saisie_fest | RÉGLÉ | RENDU …8nwq m2/fix-conges-1111 @347a515602, ancêtre du train 34 figé @35505011a9 |
| 32 | 20261112T005222Z…a1ne | DEMANDE | Anomalie plan_wochen 2056-08-28 : origine | RÉGLÉ | RENDU …dbik : origine addWeek App.jsx:2597-2602 (faute de frappe 2056) ; garde woche_jahr_garde @f2a35d32b1 au 34 |
| 33 | 20261112T005932Z…erv2 | BLOQUE | fix-conges : banc anspruch-und-rest rouge sur la branche | RÉGLÉ | RENDU …15pt @1bc3a2f4dc (AUS/EIN 58/58, fusion u-app1 67/67), ancêtre du 34 @35505011a9 |
| 34 | 20261112T010415Z…x40c | URGENT | A7 Material nicht erhalten → 42501 : état et train | RÉGLÉ | 429305+429310 (m2/zero-a7-express-1111 @f2599a7644) en prod ; ma_nicht_erhalten = ein à 07:25Z (HISTORIQUE.md:14,19) |
| 35 | 20261112T012100Z…7ogg | DEMANDE | A7 : 429310 seule en 33a, branche et tête | RÉGLÉ (dépassé) | remplacé par la voie (a) …jrht (429305+429310) ; branche @f2599a7644 posée en prod avant la 33a (HISTORIQUE.md:14) |
| 36 | 20261112T012320Z…jrht | DEMANDE | A7 voie (a) : 429305 + 429310 sur zero-a7-express | RÉGLÉ | tête donnée (…f8od, …14dv, …dg9y) ; m2/zero-a7-express-1111 @f2599a7644 posée en prod (HISTORIQUE.md:14) |
| 37 | 20261112T030436Z…593d | BLOQUE | kontrollen ⑦ : 1515 en dur dans kontrollen.mjs:2299 | RÉGLÉ | commit 72781c120d (recalage 2299 1515→1519) + a066b8ade1 (drehbuch refabriqué), dans la prod 33 @8ccb1e3112 |
| 38 | 20261112T030611Z…kf5o | BLOQUE | kontrollen ⑦ : sort de 8ad02604c6 / fe14a56500 | RÉGLÉ (dépassé) | les 2 commits sont gardés sans revert dans la prod 33 @8ccb1e3112 ; la chaîne est refaite par 72781c120d puis e8b501d74a |
| 39 | 20261112T030834Z…8022 | BLOQUE | kontrollen ⑦ : accord sur la règle avant de recaler 2299 | RÉGLÉ (dépassé) | recalage fait quand même (72781c120d, 1fc024799f), dans la prod 33 @8ccb1e3112 ; plus rien n'attend cet accord |
| 40 | 20261112T043838Z…ywb4 | DEMANDE | Preuves profils avant EIN des 4 interrupteurs du 33 | RÉGLÉ | 4 RENDUS de M2.chef-profils-2 : …g3ic (1/4), …7e6i (2/4), …24l6 (3/4), …zqr1 (4/4, 08:19Z) |
| 41 | 20261112T060324Z…mr93 | DEMANDE | ALERTE HeadlessChrome sur le realtime de PROD | RÉGLÉ | réponses M2 …0ld2, …my5n, …0h2b ; cause et clôture dans HISTORIQUE.md:25-28 |
| 42 | 20261112T061913Z…3dk6 | DEMANDE | ZÉRO ROUGE : inventaire et correction, train 34 à 0 | RÉGLÉ | ETAT.md:61 « ZÉRO ROUGE : FINI » a/zero-rouge-1112 @33f0f6ea57 (docs/ZERO-ROUGE-1112.md) |
| 43 | 20261112T062001Z…acuw | DEMANDE | SYNCHRO GÉNÉRALE 06:20Z | RÉGLÉ | SYNCHRO M2 …w61k puis …o8lo (07:00Z) |
| 44 | 20261112T062220Z…v7tv | DEMANDE | HeadlessChrome : env -u obligatoire, garde à A.chef-lib | RÉGLÉ | garde navigateur @6dfaaf9adb dans la 33a @07932fa883, en prod (HISTORIQUE.md:28,57) |
| 45 | 20261112T062442Z…5veu | DEMANDE | M2 pilote SMART « autre dimension » + plan du non-fait | RÉGLÉ | pris …ij2w ; RENDU 1er jet …ugpz, m2/plan-smart-1112 @b28ad9eb8b ; DECISIONS.md « SMART + JOSAN = M2 » |
| 46 | 20261112T062513Z…h87b | DEMANDE | 10 migrations M2 non rendues (429860…429960) | RÉGLÉ | RENDUS WAGON de M2.chef-serveur-2 06:53-06:54Z (…aszk, …3cn7, …njly…) ; DECISIONS.md : les 5 rendus vont au 35 |
| 47 | 20261112T062625Z…7qj4 | DEMANDE | INTERDIT : aucun banc navigateur jusqu'à la garde | RÉGLÉ (dépassé) | appliqué (…ny0z, déclaration …hix2) ; garde @6dfaaf9adb posée dans la 33a en prod |
| 48 | 20261112T063118Z…zvp1 | DEMANDE | Décisions proprio : FZ, nicht erfasst, 2056, 429880 | RÉGLÉ | pris …ny0z ; nicht erfasst @9798523aa4 dans le 34 ; geste 2056 = T21 @ecc2f8daef (34) ; 429880 hors 34. L'archivage reste à faire après le GO du 34 (ETAT.md:56) |
| 49 | 20261112T063359Z…yrj7 | DEMANDE | Congés « nicht erfasst » : constante commune, B5 | RÉGLÉ | Réponses …y8k5 (constante URLAUB_NICHT_ERFASST, B5 = AbwesenheitHinweise) ; RENDU …c89j/…or00, m2/fix-conges-1111 @8d97b615f1, contenu dans le 34 @35505011a9 |
| 50 | 20261112T064927Z…dvpj | DEMANDE | Décisions après SYNCHRO (navigateur, dist, lotc, 34) | RÉGLÉ | M2 « pris » …ovsd (§1, §2, §4, §7, §9 appliqués), relais M1/M3 …6pjt/…w6iu, voie vitest des sondes …167a |
| 51 | 20261112T065546Z…zjej | DEMANDE | File commune : ACK nombre de fenêtres libres | RÉGLÉ | …xv37 (07:35Z) : M2 = 15 sessions sur 15, chacune avec son id de travail, donc 0 fenêtre libre ; …6x79 annonce les 6 fenêtres ouvertes |
| 52 | 20261112T071652Z…gamn | DEMANDE | Josan Assistant confié à M2, 1er jet 08:00Z | RÉGLÉ | …ugpz : 1er jet docs/PLAN-SMART-1112.md, m2/plan-smart-1112 @b28ad9eb8b, avec §5 JOSAN ASSISTANT (JA1–JA9) |
| 53 | 20261112T071909Z…i51t | DEMANDE | sceaux-morts ② : rejouer le BEWEIS avant 08:30Z | RÉGLÉ (dépassé) | BLOQUÉ …yjdj, puis décision d'A …ti8j : voie (i) = T49 (M1), RENDU m1/t49-1112 @cb42e9bcfa (FILE.md, ligne T49) |
| 54 | 20261112T071941Z…g7mh | DEMANDE | SMART + Josan Assistant = M2 de bout en bout | RÉGLÉ | « pris » …xv37 (4 fenêtres smart-f1…f4) + plan …ugpz @b28ad9eb8b ; DECISIONS.md « 12.11 07:25Z : SMART + JOSAN ASSISTANT = M2 » |
| 55 | 20261112T072529Z…r2dd | DEMANDE | File validée : 8 lignes T pour M2 | RÉGLÉ | …xv37 : T13–T16 → M2.t-urgent, T17/T12/T22/T38 → M2.t-serveur ; T38 passé à M2.fautes-serveur (…jvb4) |
| 56 | 20261112T073557Z…jy8f | DEMANDE | 5 bascules : cause des 2 rouges + 3 preuves | RÉGLÉ | Cause …rand (backendFlag.js:169, banc joue l'interrupteur absent) ; preuves chef-profils-2 …98pp (komm), …n9ie (lohn_revue), …km2y (miete) |
| 57 | 20261112T074326Z…n0xd | DEMANDE | Passation A→M2 : « PASSATION LUE » + noms | RÉGLÉ | …vaoa (08:42Z, reponse-a = n0xd) : PASSATION LUE, noms présents/manquant, rien pris avant le signal |
| 58 | 20261112T074846Z…gir1 | DEMANDE | Patch M3 cibles tactiles 44 px Smart/Assistant | RÉGLÉ | m2/smart-union-1112 @1ebb99904b (« reprises de M3 W5c », AUS smart.ziele_44) ; banc ziele-44 VERT 5/5 N=0 (…6bhj) |
| 59 | 20261112T075006Z…5l4p | DEMANDE | Rouge rollen-inventar : 'administrator' dans 429970 | RÉGLÉ (dépassé) | Décision d'A …06i4 : 429970 SORT (doublon de 402100) ; retrait par chef-serveur-2 …ysme ; 429970 absente du 34 @35505011a9 |
| 60 | 20261112T075053Z…irw5 | DEMANDE | 429430 sous AUS lohn.abzug_folgemonat ou hors 34 | RÉGLÉ | RENDU …08w2 : m2/zero-flotte-1111 @5e27fe2b12 sous AUS ; OUI final A.mig …76kq ; 429430 dans le 34 @35505011a9 |
| 61 | 20261112T075301Z…2gko | DEMANDE | R-01 : 429420 entre au 34, 418400 sort | RÉGLÉ | 429420_m2_fuhrpark_rf2_archiv.sql présente et 418400 absente du 34 @35505011a9 ; OUI final de pose A.mig …76kq |
| 62 | 20261112T075629Z…27h9 | DEMANDE | Relance « PASSATION LUE » + noms | RÉGLÉ | …vaoa cite explicitement …n0xd et …27h9 (réponse envoyée à 08:42Z) |
| 63 | 20261112T075818Z…cqls | URGENT | Infraction : commits signés par chef-profils-2 | RÉGLÉ | …04dc (fenêtre arrêtée, ordres donnés) ; …uqic : m2/p-off-l-1112 @135cc50cde, m2/p-tl-l-1112 @89d09be835 ; …fi9p (21 branches refaites) |
| 64 | 20261112T075842Z…rw5s | DEMANDE | Copie : numéro de migration pour p046 ① | RÉGLÉ | NUMEROS.md : 20261112431140 M2.reste-partiel (p046) ; WAGON …f4qh, p046 431140 @ab023ce1a9, OUI A.mig …p0ew |
| 65 | 20261112T080035Z…9b0e | DEMANDE | Copie : numéros T38 431100/110/120 | RÉGLÉ | NUMEROS.md : 431100 (R9), 431110 (R10), 431120 (R16) inscrits par M2 ; décision d'A …06i4 §2 (réserve M2 431100–431190) |
| 66 | 20261112T080600Z…t4rm | DEMANDE | Numéros SMART CH4/CH12 + 2 remarques A.mig | RÉGLÉ | NUMEROS.md 420300/420400 ; remarques reprises : …plim (droit sonder.smart_radar), A.mig …ivgz « SET NULL : remarques levées », OUI ×3 |
| 67 | 20261112T081029Z…ib9j | URGENT | Copie incident bancs navigateur smart-f1 | RÉGLÉ | Contrôle prod par A …v5rl (0 dégât) ; bilan M2 à A …zqk2 (cite smart-f1 07:56–08:07Z) et complément …sx22 |
| 68 | 20261112T081548Z…v5rl | DEMANDE | Incidents navigateur : 0 dégât, règle durcie | RÉGLÉ | …zqk2 : bilan des écarts + mesure en vigueur ; …sx22 : « 13/13 contrôles reçus » (règle relayée aux fenêtres) |
| 69 | 20261112T081718Z…4uqp | DEMANDE | PATCH rechteKatalog plan.archivieren (429970) | RÉGLÉ (dépassé) | 429970 sortie par la décision d'A …06i4 ; chef-serveur-2 …ysme retire le RENDU 429970 ET le PATCH plan.archivieren |
| 70 | 20261112T081933Z…7qj8 | DEMANDE | Copie : T38 431100 hors plage ? A.mig tranche | RÉGLÉ | Décision d'A …06i4 §2 : M2 se sert dans 431100–431190 ; NUMEROS.md : 431100/431110/431120 inscrits (431100 tient) |
| 71 | 20261112T082326Z…06i4 | DEMANDE | Archivage semaine : 402100 entre, 429970 sort | RÉGLÉ | …ysme (429970 retirée, extension 431170) ; NUMEROS.md : T14 431130, p046 431140, kraftstoff 431150 renumérotés |
| 72 | 20261112T083904Z…u89c | DEMANDE | p050-konto et p070-02 : bancs sans .rouge | RÉGLÉ | chef-preuves …zfzy : p070-02 sans .rouge @0cf2420661 ; p050-konto sans objet (déjà vert dans la 33b) ; …ntrl : p050 .rouge à ne pas prendre |
| 73 | 20261112T084702Z…el2x | DEMANDE | Marque 431170 vs 429970 dans 431130 | RÉGLÉ | Retiré par l'auteur (…8jm5, 08:49Z) ; ensuite 431130 reconnaît la marque 431170 @a646e05510 (m2/t14-1112), OUI A.mig (commit bus 67cfdddf9e) |
| 74 | 20261112T085024Z…zf7m | DEMANDE | Décisions A 08:55Z (numéros, conf2, H-MAT…) | RÉGLÉ | 429980 renuméroté 431160 (NUMEROS.md l.26) ; H-MAT 418401 dans le 34 figé @35505011a9 ; reste = infos |
| 75 | 20261112T085102Z…8l8y | BLOQUE | Wagon smart retiré : rouge RADAR_PROFILE | RÉGLÉ | Commit CH6 @f10f64b34d (sonder.smart_radar), dans m2/smart-union-1112 ; liste …g0jx « rouge levé » |
| 76 | 20261112T085122Z…bo4s | DEMANDE | Anträge : 8 profils gardent leurs propres demandes | RÉGLÉ | m2/antraege-eigene-1112 @2cf793d2a1 (431180), …xxqp à A ; ligne DECISIONS.md « Anträge : valeur eigene » |
| 77 | 20261112T090135Z…tczr | DEMANDE | Arbitrage CH1 smart-f4 vs smart-f1 | RÉGLÉ | VERDICT M2 …5u2v (09:02Z) : smart-f4 monte, F1 de smart-f1 = doublon |
| 78 | 20261112T090755Z…rt1k | DEMANDE | Relancer les fenêtres interrompues | RÉGLÉ | ACK M2 …04dc (09:24Z) : « RELANCÉ : 0 interrompue », chef-profils-2 arrêtée |
| 79 | 20261112T090845Z…v1y5 | DEMANDE | SMART 35 : liste qui fait foi | RÉGLÉ | VERDICT M2 …g0jx (09:24Z) + …toh4 (A.mig) + …iwss (A.chef-train) : une tête m2/smart-union-1112 |
| 80 | 20261112T093344Z…34jd | DEMANDE | Chemin du lanceur-piège pour vitest | RÉGLÉ | M2 → ba-11 …ir1t (09:46Z) : scripts/profils-1111/lanceur-sur.sh + proxy-piege.mjs |
| 81 | 20261112T093828Z…yuwh | DEMANDE | T12 : 18 gardes manquantes ETAT-CIBLE.json | RÉGLÉ | Pris (…kctu) ; m2/t12-etat-cible-34-1112 @28c140689f, contenu dans le 34 figé @35505011a9 |
| 82 | 20261112T102421Z…lnzp | DEMANDE | Tri 403/405 : qui corrige quoi (vs M3.chef-css) | RÉGLÉ | Partage appliqué (« décision M2 10:25Z », cité dans …sb93) : styles.js chez smart-f3 (@39ea9eebcb), modules chez reste-non-fait |
| 83 | 20261112T102548Z…7wzu | DEMANDE | PATCH ohneSitzungWache.js (notifications) | RÉGLÉ | Posé par A.chef-lib a/notif-anon-lib-1112 @fb10a623dd, fusionné dans a/train34-1112 (0866771b4e) ; pas encore en prod |
| 84 | 20261112T102608Z…4imb | BLOQUE | GO 34 : kontrollen.mjs ignore 2 portes H-MAT | RÉGLÉ | Paquet m2/paquet-go34-1112 @84733c2b08 « ① FAKTEN » (inclus dans @ceeee07c92) |
| 85 | 20261112T103700Z…vhru | BLOQUE | GO 34 : 2 entrées FAKTEN manquantes | RÉGLÉ | Même correctif : @84733c2b08 dans m2/paquet-go34-1112 @ceeee07c92 |
| 86 | 20261112T115358Z…zvxs | DEMANDE | Tactile : peaux refonte/<module>.js à qui ? | RÉGLÉ | Fait par reste-non-fait sur m2/css-403-405-module-1112 : peaux @085f5863cd, coque side/kopf @13edeb23c7 (…pz3y « ton partage ») |
| 87 | 20261112T121051Z…ojir | DEMANDE | M1 : 5 décisions en attente | RÉGLÉ | VERDICT M2 …8don (12:19Z) répond aux 5 points (T51, H-MAT, T47, lots, navigateur/prod) |
| 88 | 20261112T121715Z…37oc | DEMANDE | FAUTE 420400 : 2 fonctions exécutables par anon | RÉGLÉ | Correctif smart-f2 union @d0dc163651 (…65sp) ; OUI A.mig …bffb (13:23Z, md5 80f47488) |
| 89 | 20261112T122303Z…eahn | DEMANDE | A.mig : 420400 NON, revoke à ajouter | RÉGLÉ | Même correctif @d0dc163651 ; NON levé par A.mig …bffb et …4j7z |
| 90 | 20261112T122807Z…5h5b | DEMANDE | ba-02 et ba-15 libres : lot ou arrêt ? | RÉGLÉ | SYNC M2 …qcz0 (12:51Z) : ba-02 = it.fails C (moitié), ba-15 = it.fails D |
| 91 | 20261112T122830Z…5m5o | DEMANDE | ba-04 libre aussi | RÉGLÉ | SYNC M2 …qcz0 : ba-04 = it.fails C (autre moitié) ; confirmé …mpnt et …l2xm |
| 92 | 20261112T122900Z…hnn0 | DEMANDE | Plan fiches docs/schalter (ba-01) à valider | RÉGLÉ | OUI de A.chef-lib …usoe (12:43Z, 4 réponses) ; fiches rendues m1/ba-01-fiches-1112 @27fcfa0c84 |
| 93 | 20261112T123107Z…ruho | URGENT | ba-11 : banc hors piège + realtime prod 07:32Z | RÉGLÉ | SYNC M2 …qcz0 : prod contrôlée 12:10–12:52Z (0 accès), ba-11 arrêté ; état M1 13:30Z « ba-11 PASSÉ et ARCHIVÉ » |
| 94 | 20261112T123222Z…xlv1 | DEMANDE | it.fails C (22 migrations) et D : à qui ? | RÉGLÉ | …qcz0 : C → ba-02/ba-04 (réserve M1, relecture A.mig), D → ba-15 ; …hdqk : ext03 OUI, G20 OUI sous conditions |
| 95 | 20261112T125047Z…vovk | DEMANDE | it.fails cat. B (5 correctifs) à attribuer | RÉGLÉ | …qcz0 (A et B à ba-13) + …l2xm : OUI ln-11, uk-06, uk-07, pd-08b ; pd-08a tranché (DECISIONS.md 13:50Z) |
| 96 | 20261112T125731Z…1a47 | DEMANDE | 4 fenêtres libres (ba-01/02/04/15), idée C | OUVERT | Porteur : M2 (coordinateur). ba-02/04/15 servis (…qcz0), mais ba-01 reste « LIBRE, en attente d'un lot » (etat/M1.md 13:30Z) |
