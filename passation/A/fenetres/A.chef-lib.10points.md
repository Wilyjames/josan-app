# A.chef-lib — fiches 10 points (exigence M2 10:18Z) — 12.11 10:24Z
Base de comparaison : origin/coord/train-ecrans-5 @41e9dfc9f7. Train 34 = a/train34-1112 @8b9df83d49. md5 = md5sum du fichier de migration à la tête indiquée.
Légende A.mig : OUI = verdict reçu sur le bus. Posée : aucune de mes migrations n'est posée ni en staging ni en prod à ma connaissance (A pose ; à confirmer par A.mig).
« Fiche docs/schalter ABSENTE » = manque réel, à écrire avant l'allumage (sauf T26 et T43).

## A.chef-lib (moi)
1. A.chef-lib — session_016ocQJb7jWixiJbn1AGmK8s (inchangée).
2. Relectures des RENDUs et patchs src/lib ; pilote de A.zero35.
3. Mes branches :
   - kennzahlen-vorlauf-1112 @76bc1ee8f3 (devant 1 / derrière 2) ;
   - off-l-03-lib-1112 @1bf1659c11 (1/0) ;
   - ba11-e1-1111 @f64f2b9738 (1/6) ;
   - dans le 34 : supabase-ohne-rueckfall-1111 @dcc84728e8, hook-dist-factice-1111 @bc2aee53ee, enveloppe-sondes-1111 @67ef97400f, l-refus-9b-34-1111 @d74bcfc506, lauf4-zero-1111 @841920dc50, zeitbaenke-zero-1111 @2151714c6d, t43-1112 @098ec3dfe8 (via chef-uniques-t43-1112 @613989b35f).
4. En cours (relectures). Bloqué pour T25 : réserve de numéros épuisée, demandée à A (= M2) à 09:46Z.
5. Aucune migration à moi hors fenêtres.
6. Interrupteurs de mes branches :
   - lohn:bestaetigt_ein_richter (ba11, "an", source injectée : M1 doit la brancher ; fiche docs/schalter ABSENTE) ;
   - start_wache_netz_tot (off-l-03, lu par netzTot.js et posé par backendFlag.js de M2 ; fiche ABSENTE chez moi, voir M2.fautes-app) ;
   - lohn:urlaub_ohne_vertrag_unbezahlt (l-refus-9b, dans le 34) ;
   - suche:antraege_recht (t43, fiche docs/schalter/suche-antraege-recht.md, dans le 34) ;
   - kennzahlen : AUCUN (aucun appelant en prod).
7. Bancs :
   - kennzahlen : ja7 rouge sans / vert avec, src/lib/audit 239/239 ;
   - off-l-03 : banc 4/4, 400 lecteurs 3593 verts. RESTE NON REJOUÉ : les ~1756 autres lecteurs de storage.js (le rejeu complet a dépassé le délai) ;
   - ba11 : 6/6.
8. Navigateur depuis 06:55Z : AUCUN.
9. Attentes (date -u 12.11) :
   - A/M2 : réserve de numéros (09:46Z) ; décision sur la purge delete d'edge_drossel (09:45Z) ;
   - M1 : branchement de la source ba-11 (matin) ; RENDUs ba-01 / ba-11 T47 / ba-16 (09:38–09:52Z) ;
   - M2 : union CH8×CH10 (09:25Z).
10. Posés par moi depuis 10:45Z : a/smart-lib-1112 @5d328bddd3 (SMART lib sur l'union M2), a/t51-w3-lib-1112 @c65dc9246e (T51 W3). EXPRESS 34b : a/notif-anon-lib-1112 @fb10a623dd (10:38Z, base 34 @35505011a9). Au 35 : kennzahlen @76bc1ee8f3, off-l-03 @1bf1659c11 (avec la part backendFlag de M2), ba11 @f64f2b9738.

## A.t18 — FINI, ARCHIVÉE
1. A.t18 — session_016ocQJaiuqC3bGdMbgx7qqB (archivée). 2. FILE T18.
3. a/t18-1112 @0606383add (devant 5 / derrière 6).
4. Fini. Bloqué par le PROPRIÉTAIRE : destination de la copie (R2/Hetzner/B2), rétention 30+12, workflow du lanceur d'export.
5. 20261112401800 md5 8cf5fe02b72429ddfa794c1b6a585bb1 ; A.mig : demandé ; posée : non.
6. Aucun interrupteur (cron quotidien) ; clé SICHERUNG_SCHLUESSEL dans les secrets de l'environnement (pas dans le dépôt).
7. t18 6/6 (⑥ rouge avant) ; 12 gardes de migrations, 273 verts. Aucun rouge.
8. Aucun.
9. Propriétaire (depuis 07:30Z) ; A.mig.
10. Train à décider après les choix du propriétaire. Hash @0606383add.

## A.t20 — FINI, ARCHIVÉE
1. A.t20 — session_016ocQJaLsX5aVuRVq5uHNgH. 2. FILE T20.
3. a/t20-1112 @3323a2f4f9 (2/6).
4. Fini.
5. 20261112402120 md5 8a4deee3c85d858218d48635327f3d47 ; A.mig OUI ; posée : non.
6. verlauf:archiv_tabelle = "an" ; fiche docs/schalter ABSENTE ; preuve par profil : lecture app_state_lesbar au banc (oui), geste service_role seul.
7. pglite 5/5 (rouge sans la migration) ; voisins rejoués par moi : 1001 fichiers, 10911 verts (2 expected fail et 3 skipped PRÉEXISTANTS).
8. Aucun (la fenêtre avait lancé puis arrêté à 08:20Z une liste contenant 23 parcours-*, sans *-browser ; déclaré).
9. A : pose, puis copie → auslagern() à blanc → interrupteur → vérification → auslagern(true).
10. Train 35, @3323a2f4f9.

## A.t21 — FINI, ARCHIVÉE
1. A.t21 — session_016ocQJZn6nbztqguyJdCFVs. 2. FILE T21.
3. a/t21-1112 @ecc2f8daef (2/6). ATTENTION : c'est @bb44c47b56, sans la ligne de manifeste, qui est DANS le 34.
4. Fini.
5. 20261112402100 md5 ca2bcf66d0301347caa32055af0d3407 ; A.mig OUI (relue avant le 34) ; posée : non.
6. planung:woche_archivieren = "an" ; fiche docs/schalter ABSENTE ; preuve par profil : sonder.vollzugriff, 42501 sans le droit (banc).
7. pglite 5/5 (4 rouges sans), client 3/3 ; m02 + lecteurs du manifeste 72/72 sur @ecc2f8daef.
8. Aucun.
9. A.chef-train : monter @ecc2f8daef (ou reporter la ligne de manifeste) ; propriétaire du planning : bouton, corbeille teil woche ; extension 431170 (M2) au 35.
10. Train 34 (@bb44c47b56 + ligne de manifeste de @ecc2f8daef) ; archivage de la semaine 2056 par A après la pose.

## A.t23 — FINI, ARCHIVÉE
1. A.t23 — session_016ocQJZBuEwqPyxz9eN4zCk. 2. FILE T23.
3. a/t23-1112 @76272f15cc (3/3).
4. Fini.
5. 20261112402160 md5 a579085fca5f2369286a45476c2c1ec9 ; A.mig : demandé ; posée : non. Le corps recopié de lot L contient une purge delete des compteurs expirés (préexistante, déclarée).
6. Aucun interrupteur (le concept l'autorisait : rien ne change à l'écran).
7. t23 23/23 (15 rouges sans) ; rejoué par moi 52 fichiers, 747/747. 2 actes de registre déclarés (d9:167, l9-l15:51). n463 ⑦ réécrite sur place.
8. Aucun.
9. A.mig.
10. Train 35, @76272f15cc, plus le deploy des fonctions admin-accounts, konfig, backfill et kartenlink par A.

## A.t24 — FINI, ARCHIVÉE
1. A.t24 — session_016ocQJcQPQzpdste4ZLxtSX. 2. FILE T24.
3. a/t24-1112 @c7645b0644 (2/3).
4. Fini.
5. 20261112402170 md5 2f45ca6314e766d975bb05c807071021 ; A.mig : demandé ; posée : non.
6. notify:id_stabil = "ein" ; fiche docs/schalter ABSENTE ; preuve par profil : non (fonction serveur).
7. t24 6/6 (4 rouges sans), pglite 5/5 (5 rouges sans) ; rejoué par moi 30 fichiers, 359/359.
8. Aucun.
9. A.mig ; A : pose + deploy notify.
10. Train 35, @c7645b0644.

## A.t26 — FINI, ARCHIVÉE
1. A.t26 — session_016ocQJZMArP5CopQ8f27mGH. 2. FILE T26.
3. a/t26-1112 @37e43016ae (1/3).
4. Fini.
5. 20261112402190 md5 9d51efe28307b6a14bef9ac16fdb507a ; A.mig : demandé ; posée : non.
6. statistik:regeln_lesen = "ein" (PAS « an ») ; fiche docs/schalter/statistik-regeln-lesen.md ; preuve par profil : oui (MA refusé sous EIN, statistik.select lit).
7. pglite 7/7 (rouge sans) ; rejoué par moi 48 fichiers, 609/609.
8. Aucun.
9. A.mig.
10. Train 35, @37e43016ae.

## A.t37 — FINI, ARCHIVÉE
1. A.t37 — session_016ocQJYDjr2myruHJi9mfzE. 2. FILE T37.
3. a/t37-1112 @146762e693 (4/6). DANS le 34.
4. Fini. Allumage interdit avant T37b.
5. 20261112402110 md5 92330e42308b71687a8a2347e753e72f ; A.mig OUI ; posée : non.
6. planung:arbzg_streng = "an" ; fiche docs/schalter ABSENTE ; preuve par profil : chefin seule à l'exception (remplacée par un droit dans T37b).
7. t37 13/13 (3 rouges sans), serveur 7/7 ; rejoué par moi 195 fichiers, 2245 verts (2 expected fail PRÉEXISTANTS).
8. Aucun.
9. Propriétaire d'App.jsx : écran de l'exception et du refus.
10. Train 34 @146762e693, ÉTEINT.

## A.t37b — FINI, ARCHIVÉE
1. A.t37b — session_016ocQJcNQr9cCZ5oEYpWC82. 2. FILE T37 (suite, décision d'A 08:53Z).
3. a/t37b-1112 @e330f3aa45 (6/0).
4. Fini.
5. 20261112402180 md5 0c4940774d2fe823e20b17bdebce0f88 ; A.mig OUI (chemin des déclencheurs vérifié) ; posée : non.
6. Même interrupteur que T37 ; droit sonder.arbzg_ausnahme (standard chefin) ; fiche docs/schalter ABSENTE ; preuve par profil : oui (TL avec droit, EL sans lecture).
7. server-frei 11/11 (6 rouges dans le monde sans), recht 4/4 (3 rouges sans) ; rejoué par moi 79 fichiers, 935/935.
8. Aucun.
9. —
10. Train 35, @e330f3aa45.

## A.t40 — FINI, ARCHIVÉE
1. A.t40 — session_016ocQJZumu9A1CsoF7U5aqv. 2. FILE T40.
3. a/t40-1112 @57e4800829 (2/6).
4. Fini. Allumage bloqué par A (edge ks-schaetz-waechter + pg_cron) et par le propriétaire de kraftstoff (FAUTE VerbrauchWoche.jsx:236).
5. 20261112402140 md5 d5bd751c9f3f3f5a9263b35aa4bf2a13 ; A.mig OUI ; posée : non.
6. kraftstoff:alarm_server = "an" ; fiche docs/schalter ABSENTE ; preuve par profil : service_role seul.
7. pglite 7/7 (6 rouges sans) ; rejoué par moi 18 fichiers, 196/196.
8. Aucun.
9. A (edge + cron, depuis 08:15Z) ; propriétaire de kraftstoff (FAUTE, depuis 08:15Z).
10. Train 35, @57e4800829.

## A.t41 — FINI, ARCHIVÉE
1. A.t41 — session_016ocQJbT7q8YCnFzzympc8r. 2. FILE T41.
3. a/t41-1112 @c44cbf8dfd (6/6).
4. Fini.
5. 20261112402150 md5 eebc7037414ce19569d65d76933e228b ; A.mig OUI ; posée : non.
6. ln:signatur_konto = "an" ; fiche docs/schalter ABSENTE ; preuve par profil : oui (homonyme refusé, vrai compte passe).
7. client 7/7 (3 rouges sans), pglite 4/4 ; rejoué par moi 104 fichiers, 1273/1273. ROUGE RESTANT sur la branche : c-eventlog-stand ⑤ (77 → 78 déclencheurs, acte de registre pour A.chef-train).
8. Aucun.
9. A.chef-train : acte 77→78.
10. Train 35, @c44cbf8dfd.

## A.t44 — FINI, ARCHIVÉE
1. A.t44 — session_016ocQJcHNyouuBspmCFwc2o. 2. FILE T44.
3. a/t44-1112 @3bf7bc285b (1/6). DANS le 34.
4. Fini.
5. 20261112402130 md5 651e05698e15bf1bcb89f94473e27a92 ; A.mig OUI ; posée : non.
6. notify:auto_taeglich = "an" ; fiche docs/schalter ABSENTE ; preuve par profil : non (cron serveur).
7. pglite 5/5 (5 rouges sans) ; rejoué par moi 7 fichiers, 69/69.
8. Aucun.
9. A : pose + allumage.
10. Train 34, @3bf7bc285b.

## A.zero35 — FINI, ACCEPTÉ, ARCHIVÉE
1. A.zero35 — session_016ocQJYcPrGBpeg4XYejjz4 (lancée 10:04Z).
2. Wagon 35 (rouges de charge) : patch A.u-app3 (r1-nachzug ②, r35 Matrix=Code), perf-double, ZEITBAENKE + r35 + schreibmatrix.
3. a/zero35-1112 @588f958a54 (1 devant / 21 derrière a/train34-1112 @35505011a9, PROPRE).
4. Fini, accepté 11:22Z.
5. Aucune. 6. Aucun.
7. 7 fichiers ensemble : avant 48/49 (r1-nachzug ② timeout), après 56/56 ; ZEITBAENKE 31/31 (7 expected fail préexistants) ; rejoué par moi 49 fichiers, 456/456.
8. Interdit par sa consigne.
9. —
10. Train 35.

## FAUTES et PATCHS reçus, pas encore posés (expéditeur)
- M1.ba-01 : backup.js:279 (state:unterkunft_probleme). OUI donné 08:12Z ; M1 l'écrit sur m1/t03-1112. RENDU pas reçu.
- M1.ba-11 : T47 lnOptimierung.js:38/187 + echtzeitKarte. OUI donné 09:44Z ; M1 l'écrit sur m1/ba-11-t47-1112. RENDU pas reçu.
- M1.ba-16 : echtzeitKarte l.13/l.82 sur ses 2 branches. OUI 10:00Z pour régénérer par l'outil.
- M1 (matin) : branchement de la source ba-11 (bestaetigtEinRichterQuelleSetzen) dans lohn. Pas fait.
- M2.smart-f3 : CH7 v3 + CH8 v2 OUI ; M2 applique dans son wagon.
- M2.smart-f4 : CH10 lib + garde s6 OUI ; CH1 OUI (2 cas « coque » attendent la part App.jsx).
- M2.smart-f2 : CH6 v2 rechteKatalog OUI.
- M2.smart-f3 et M2.smart-f4 : union CH8×CH10 (fin de ketten/repository.js), à faire par M2.
- M2.fautes-app : off-l-03 part 3, POSÉE par moi (@1bf1659c11) ; la part backendFlag.js est chez M2.
- REFUSÉS : M2.josan-f5 JA4 (doublon de T37) ; M2.chef-serveur-2 plan.archivieren (caduc).

## 11:50Z — A.chef-lib, sans fenêtre
1. a/sipo425-lib-1112 @9752122de7 : patch Sipo⇒425 de M2.t-serveur sur planungsAssistent.js, 3 lignes sur place, derrière funktion.sipo_425 ; 56 f. verts ; m2-sipo425 1 rouge sans le patch.
2. a/t37b-inventar-1112 @08b82cb0fb : registre rollen-inventar, ARBZG_AUSNAHME_ROLLEN classée standardliste (31 → 32) ; garde 13/13 ; attend le OUI de M2.
3. Le 34 @35505011a9 est rouge sur rollen-inventar-wache ① (T37 l.30 + l.107), signalé à A.chef-train.
4. Leçon : ma relecture de T37b n'a pas rejoué les gardes globales (rechte/*). À ajouter à revue.sh : src/__tests__/rechte/rollen-inventar-wache.test.js, à rejouer toujours.
