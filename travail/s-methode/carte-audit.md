# CARTE DE L'AUDIT MÉTIER PAR DOMAINE (M2.s-methode, 13.11)

Code lu : a/train36-1112 @ee18deeb2c. Bus lu : coord/bus-1111 (cc/, inbox/, passation/, travail/).

## Comment c'est classé (aucune supposition)
- **Une fiche** = une FAUTE envoyée sur le bus par une fenêtre d'audit, OU une ligne d'un tableau d'audit « exigence → écran → verdict » avec fichier:ligne, dans un rapport d'audit cité par le bus.
- Fenêtres d'audit prises en compte :
  - **M2 vague 1 (11.11)** : M2.audit-{lohn, plan, material, flotte, unterkunft-projekte, verwaltung, komm, serveur, transverse}. Rapports : docs/AUDIT-1111/*.md (branche m2/synthese-audits-1111, 186 fautes).
  - **M1 vague 1 (11.11)** : M1.ba-01 à ba-10. Ordres : m1/ba-ordres-1111:ordres-ba/. Rapports : RAPPORT-m1-ba-XX-*.md sur chaque branche m1/ba-XX-*-1111.
  - **M1 vague 2 (12.11, ~20:40Z)** : m1/audit-ba{01,04,13,14,15,16,17}-1112. Fiches FAUTE-* (DOKU-01, SICHT-01/02/03, ln-01..08, lohn-01..05, MA-01..06, KRAFTSTOFF-02, FAHRZEUGE-01, FZ-01, KS-02, ARBEITSUNFALL-01, BTB-01).
  - **M3 (12.11)** : M3.audit-{admin, buero, dispo, gf, ma} = **audit CSS seulement** (« mesure seule »). Ce n'est PAS un audit métier : il ne compte pas ici.
- Non comptés, car hors bus : les anciens audits des branches audit/business-01..40 (30.10 et 04.11). Les fiches de lots (T27-1, T29-1, T30-1…) ne sont pas des audits.
- **AUDITÉ** : le domaine est dans le périmètre d'une fenêtre d'audit, et il a des fiches.
- **PARTIEL** : des fiches existent, mais le rapport dit lui-même ce qui n'a pas été fait, ou bien le domaine n'est cité qu'en passant (aucune ligne d'audit propre).
- **NON AUDITÉ** : aucune fiche.

## 1. Modules (src/modules/*, 61 dossiers)

| domaine | module(s) | porteur de l'audit | fiches (exemples) | état | ce qui manque |
|---|---|---|---|---|---|
| App MA | maDesign2, ma-design, maHeute, maB3, maTeamB1, ma-profil, ma-einreichen, maTabbar | M1.ba-01 (v1) ; M2.audit-transverse ; M1.ba-16 (v2) | V-14 (maB3), « Heute » FAUX→corrigé, T-02b (ma-profil), MA-01/02 (maB3) | AUDITÉ | — |
| App MA | ma | — | 1 citation dans ba-01, sans ligne d'audit | PARTIEL | aucune ligne d'audit propre |
| App MA | ma-suche | — | 1 citation (M2.audit-transverse) | PARTIEL | la Suche MA n'a pas de ligne dans le tableau ba-01 |
| App MA | maTabbarB2, maTeamB2 | — | 0 | **NON AUDITÉ** | tout |
| Dispo | einsatzsteuerung | M1.ba-02 ; M2.audit-plan | F-BA02-01/02/03, F-PLAN-11 | AUDITÉ | ba-02 : « SchichtDetail NON JOUÉ » |
| Dispo | koordination | M1.ba-02 ; M1.ba-07 | lignes Aufgaben/Ziele/Cockpit ; BA07-F6, VT2609 #26 | AUDITÉ | — |
| Dispo | dispoteam | M2.audit-komm ; M1.ba-02 | D1 (KommTeam.jsx:934) + 11 « non couvert » | AUDITÉ | les 11 chemins « non couvert » du rapport komm |
| Dispo | ketten | M1.ba-02 | 1 ligne OK (ErsatzKette), 0 faute | PARTIEL | une ligne seulement |
| Dispo | gemeinsam | — | ZentraleBand (débordement, CSS) | PARTIEL | aucune ligne métier |
| Dispo | pflichten | — | 0 | **NON AUDITÉ** | tout |
| Temps et paie | lohn | M2.audit-lohn ; M1.ba-03 ; M1.ba-17 (v2) | L01–L30 (29), lohn-01..05 | AUDITÉ | non couvert : lnOptimierung (montants dès le 01.12), lohnMonatAltRechner, gardes serveur de mois clos |
| Temps et paie | zeitbefund | M1.ba-03 ; M1.ba-17 | L25, lohn-01, lohn-05 | AUDITÉ | — |
| Temps et paie | ln | M2.audit-plan ; M1.ba-03 ; M1.ba-13 (v2) | F-PLAN-08, L10, AB-122, ln-01..08 | AUDITÉ | — |
| Temps et paie | abwesenheit | M1.ba-03 ; M1.ba-16 | ba04-8, BA06-B5, AV-06, MA-03, MA-05 | AUDITÉ | — |
| Temps et paie | antraege | M2.audit-komm ; M1.ba-09 (élargi) | A4, A5, S2, E1 Vorschuss | AUDITÉ | — |
| Temps et paie | bestaetigung | M2.audit-verwaltung ; M2.audit-plan ; M1.ba-09 | AV-11, AV-12 | AUDITÉ | — |
| Chantier | projekte | M1.ba-04 (58 exigences) ; M2.audit-unterkunft-projekte | aup-pj-01..06, F7 | AUDITÉ | ba-04 : profils MA, Lohn et QM non faits |
| Chantier | dokumentation | M1.ba-04 ; M2.audit-unterkunft-projekte ; M1.ba-15 (v2) | aup-dk-01..03, DOKU-01 | AUDITÉ | « Senden » (double clic) non joué |
| Chantier | verlauf | M2.audit-transverse ; M1.ba-04 ; M1.ba-14 (v2) | SICHT-02, lohn-03, AB-98 | AUDITÉ | — |
| Chantier | durchfuehrung | M1.ba-04 | 4 lignes ; revue H3 | PARTIEL | ba-04 : « NON fait : gestes complets de Durchführung » |
| Chantier | abschluss | M1.ba-04 | 5 lignes | PARTIEL | ba-04 : « NON fait : gestes complets d'Abschluss » |
| Chantier | anforderungen | M1.ba-04 | 1 citation, 0 faute | PARTIEL | aucune ligne d'audit propre |
| Chantier | erfahrung | M1.ba-04 | 1 citation, 0 faute | PARTIEL | aucune ligne d'audit propre |
| Matériel et flotte | material | M2.audit-material ; M1.ba-05 ; M1.ba-16 | 36 fautes (B1–E3, C1, A7…), MA-01/02/04 | AUDITÉ | — |
| Matériel et flotte | kraftstoff | M2.audit-flotte ; M1.ba-05 ; M1.ba-01 (v2) | K-01, W-01..04, AB-60, KRAFTSTOFF-02, KS-02 | AUDITÉ | non couvert : bancs serveur belegPruefen/belegErgaenzen, 7 portes de retour |
| Matériel et flotte | fuhrpark | M2.audit-flotte ; M1.ba-05 ; M1.ba-01 (v2) | R-01, R-02, FAHRZEUGE-01, FZ-01 | AUDITÉ | non couvert : mois clos, serveur trop large, écritures partielles |
| Matériel et flotte | fahrgemeinschaft | M2.audit-flotte ; M1.ba-05 | G-01..07, AB2-3 | AUDITÉ | — |
| Administration | unterkunft | M2.audit-unterkunft-projekte ; M1.ba-06 | aup-uk-01..07 | AUDITÉ | — |
| Administration | verwaltung | M2.audit-verwaltung ; M1.ba-06 | AV-01..21 | AUDITÉ | — |
| Administration | datencenter | M1.ba-06 | lignes (15) (20) (22) (267), toutes OK | AUDITÉ (0 faute) | — |
| Administration | dateien | M1.ba-06 ; M2.audit-unterkunft-projekte | aup-dt-01 = AB-124 | AUDITÉ | — |
| Administration | papierkorb | M1.ba-06 ; M1.ba-16 | BA06-B3, MA-06 | AUDITÉ | — |
| Direction (GF) | statistik | M1.ba-07 | lignes 1–8, F8 | AUDITÉ | — |
| Direction (GF) | todo | M1.ba-07 | lignes 9–12, F1 | AUDITÉ | — |
| Direction (GF) | smart | M2.audit-transverse (tous les fichiers lus) ; M1.ba-07 | ligne 13 + fautes du rapport transverse | AUDITÉ | 16 fichiers sans banc (annexe G du rapport transverse) |
| Direction (GF) | assistent | M2.audit-transverse ; M1.ba-07 | ligne 14 INCOMPLET | AUDITÉ | — |
| Admin et droits | rechte | M1.ba-08 ; M2.audit-serveur (matrice) | E5, E6 | AUDITÉ | — |
| Admin et droits | stammdaten | M1.ba-08 ; M1.ba-17 (v2) | E5, E6, E12, lohn-03 | AUDITÉ | — |
| Admin et droits | audit | M1.ba-08 ; M2.audit-transverse | E14 | AUDITÉ | — |
| Admin et droits | diagnose | M1.ba-08 ; M2.audit-transverse | E1–E3, AV-21 | AUDITÉ | — |
| Admin et droits | demo | M1.ba-08 ; M2.audit-transverse | E4, E13 (G13) | AUDITÉ | — |
| Communication | chat, notifications, notation, anschlaege | M1.ba-09 ; M2.audit-komm | lignes 1–11, N1 | AUDITÉ | — |
| Communication | mitteilungen | M1.ba-09 | 1 citation, 0 ligne propre | PARTIEL | aucune ligne d'audit propre |
| Transversal | navigation, pwa | M1.ba-10 ; M2.audit-transverse | lignes 417, PWA OK | AUDITÉ | — |
| Transversal | suche (module) | — | 1 citation ; la loupe est dans components et lib (SICHT-01, P090-01) | PARTIEL | src/modules/suche n'a aucune ligne |
| Transversal | tutorial | M1.ba-10 | « cité, non refait » | PARTIEL | renvoyé à une branche de lot |
| Transversal | phasec | (ordre ba-10) | 3 citations dans ba-04 | PARTIEL | aucune ligne d'audit propre |
| Transversal | schale, tutorial-integriert | (ordre ba-10) | 0 | **NON AUDITÉ** | tout |
| Hors de tout ordre | geraet | — | 0 | **NON AUDITÉ** | tout (aucun ordre d'audit ne le cite) |
| Hors de tout ordre | rueckgaengig | — | seulement T29-1 (lot M3.t29) | **NON AUDITÉ** | tout (aucun ordre d'audit ne le cite) |

## 2. Hors src/modules

| domaine | porteur | état | ce qui manque |
|---|---|---|---|
| src/components (66) | M2.audit-transverse (62 lus) ; M1.ba-10 | AUDITÉ | PassendesFeld, PdfSeiten, padEscape sans banc |
| src/hooks | (ordre ba-10) | **NON AUDITÉ** | aucune citation dans aucun rapport |
| src/AuthGate.jsx | M1.ba-08 | AUDITÉ | — |
| src/audit-kosten (7 bancs, aucun écran) | (ordre ba-07) | **NON AUDITÉ** | ba-07 a seulement lancé ses 7 bancs (verts) et écrit « rien vu » |
| src/legacy/App.jsx (coque) | M2.audit-transverse (lecture de la coque) | PARTIEL | 114 lignes d'App.jsx sont citées, en tout. Les écrans propres d'App.jsx ne sont vus que par leur domaine. L'écran « feed » a 0 citation. |
| src/lib (291 entrées) | M2.audit-transverse (15 libs données/formats + dokument) ; domaines pour les libs métier | **PARTIEL** | 99 entrées citées, **192 jamais citées** (liste au §3). Le rapport transverse dit : « les libs métier sont aux 8 audits de domaine ». Mais ces 192 n'ont aucune fiche. |
| SQL : droits (policies, RLS, DEFINER, anon) | M2.audit-serveur : 827 migrations, 608 policies, 1426 fonctions lues, 368 DEFINER mesurées | AUDITÉ | fonctions edge prouvées par lecture seulement ; RPC aux arguments neutres |
| SQL : métier des fonctions | domaines (au cas par cas) | **PARTIEL** | préfixes dont AUCUNE fonction n'est citée dans un rapport : kvs_ (264), uebernahme_ (30), smart_ (21), kvl_ (19), uk_ (10), sd_ (10), arbzg_ (7), rechnung_ (7), zuweisung_ (6), notification_ (6), vorschuss_ (5), josan_ (5), reprise_ (4), fuhrpark_ (4), buero_ (4), todo_ (3), profil_ (3). Comptés sur les « create function » des migrations : certaines ont pu être retirées depuis. |

## 3. src/lib jamais cité dans un rapport d'audit (192), libs MÉTIER en tête
Métier (à auditer en priorité) : arbzg.js, arbzgSchreiben.js, rechte.js, rechteKatalogEinmal.js, rechteLive.js, rechteModulKarte.js, rechteModule.js, rechteSpeicher.js, recht-gedaechtnis.js, kvLeseRecht.js, treffpunktRecht.js, stammdaten.js, stammdatenZeilen.js, sollBesetzung.js, planungsAssistent.js, planungsErklaerung.js, planungsVorschlaege.js, planungsstil.js, planWocheArchiv.js, planMitteilung.js, planAntwortUebernehmen.js, tagDuplizieren.js, duplikationSchreiben.js, duplikationFrisch.js, bereitschaft.js, bedarfsprognose.js, befaehigungen.js, funktionen.js, funktionsliste.js, psa.js, gleissicherung.js, qualisStand.js, eigene-unterweisungen.js, unterweisung-zeilen.js, kunden.js, kundenmodus-gastgeber.js, kundenmodus-sperre.js, entscheidungen.js, konsequenzen.js, bilanzKraftstoff.js, geldSicht.js, margeRechnungSchalter.js, rechnungDoppelt.js, treffpunkt.js, akte.js, akteNummer.js, aufbewahrung.js, archivAbruf.js, baustellenArchiv.js, verlaufTabelle.js, verlaufArchivTabelle.js, verlaufMarke.js, verlaufNutzung.js, dispoImport.js, istStorniert.js, schichtStand.js, offenerKasten.js, kontrolleErfassung.js, sakra-mappe.js, unterwegs-mappe.js, dossiers erfahrung/, ki/, pflichten/, umzug/, reparatur/, zwilling/, fitElba/.
Le reste (infrastructure, lecture, cache, écran) : la liste complète se refait avec la commande ci-dessous.

## 4. En une phrase
**Jamais audités** (aucune fiche) : modules pflichten, schale, tutorial-integriert, geraet, rueckgaengig, maTabbarB2, maTeamB2 ; src/hooks ; src/audit-kosten ; 192 entrées de src/lib (dont tout le cœur des droits : rechte*.js, et arbzg) ; le métier SQL de 17 préfixes.
**Partiels** : ma, ma-suche, ketten, gemeinsam, durchfuehrung, abschluss, anforderungen, erfahrung, mitteilungen, suche, tutorial, phasec, la coque App.jsx (dont l'écran feed), le métier SQL.
Le CSS des 5 profils a été mesuré par M3. Ce n'est pas un audit métier.

## Pour refaire la mesure
Rapports copiés depuis les branches citées : `git show <branche>:<RAPPORT>` ; matrice module × rapport (grep `<module>/<fichier>.js` dans chaque rapport) ; fiches FAUTE du bus (premier message de chaque `FAUTE-<id>`, expéditeur et chemin). Scripts dans le scratchpad de M2.s-methode (carte.mjs, matrice.sh, fiches.mjs). Ils seront joints à l'outil si M2 le veut.
