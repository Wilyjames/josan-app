# Groupe 4 (Audit/Revue 35–50 + Correctifs lib-sous-dossiers + verwaltung) — relevé 01:15:04 UTC (11.11)
**WAGON PRÊT : a/rev-components-1111 @c1b1312db7** (3871 tests OK ; audit final 0a12ec82c8 fusionné et relu ; preuve `git merge-base --is-ancestor 1411cd0469` = 0 : l'annulation de « rev 15 » ZahlFeld y est) — REMPLACE le wagon groupé 4.1
**WAGON PRÊT : a/rev-verlauf-1111 @2af3435417** (1090 verts ; n° 26 derrière l'interrupteur verlauf:lohnsatz_maske AUS ; SQL H1/H2/`verlauf_seite` en brouillon « NUMÉRO À VENIR » hors migrations ; P020-F12, P070-11, P100-03, P100-05 corrigées ; rouge connu sante-prod/s1 0 h–1 h Berlin = Lot H)
**WAGON PRÊT : a/rev-pflichten-1111 @fb82635cf3** (TÊTE NEUVE 01:13 — 317 fichiers, 3495 verts, build exit 0, 133 assets ; contient corr-lib = L6a ; D1 médical et D2 « Umfang 0 sans pastille » livrés derrière interrupteurs AUS ; aucune migration)
**WAGON PRÊT : a/rev-statistik-1111 @b566f39087** (base a/statistik-1011 du train 29 ; 3 235 verts ; Wirtschaftsbuch relu : OUI ; n° 28 sans montant changé)
**WAGON PRÊT : a/rev-projekte-1111 @03801bf5ff** (audit dbdd7e9cf9, 5 commits BONS ; 2911 verts ; contient corr-lib bea05cc586 ; P-20 i18n « impossible tel que demandé » → à lire dans son rapport ; P-19 → Revue 50)
**WAGON PRÊT : a/rev-phasec-1111 @166c5a9c10** (tests et build exit 0 ; contient corr-lib bea05cc586 = câblage L4 ; décisions tranchées dans HORS-PERIMETRE.md ; H1 débordement 360 px → propriétaire de styles.js)
**WAGON PRÊT : a/rev-smart-1111 @8d2b17a694** (F97 corrigée a96dc62aeb ; 1488 verts + build)
**WAGON PRÊT : a/rev-tutorial-1111 @32f2524cc0** (audit fusionné jusqu'à sa tête ; aucune décision restante ; HR1 + H1–H13 hors périmètre à router)
**WAGON PRÊT : a/rev-todo-1111 @25e755ef63** (tests verts, build exit 0)
**WAGON PRÊT : a/rev-pwa-1111 @c5ca6e3ad1** (741 verts, build 133 fichiers)
**WAGON PRÊT : a/rev-papierkorb-1111 @a53999bf60** (bancs verts, PK-8 dedans ; tête en cours @1b643a6743 = n° 23, migration 20261111302000_papierkorb_endgueltig_archiviert.sql — Revue 35 y travaille encore, 2 tests rouges en cours de correction : NE PAS prendre 1b643a6743 avant son rapport) · **WAGON PRÊT : a/rev-rechte-1111 @ca7709ef22** (TÊTE NEUVE 01:13 — n° 24 NON, n° 29 : migration 20261111303000_rechte_setzen_rollenname.sql, `ausstehend`, create or replace, texte seul ; 12 fichiers 96 tests + 7 fichiers 114 tests exit 0) · **WAGON PRÊT : a/rev-stammdaten-1111 @43246066d8** (TÊTE NEUVE 01:11 — n° 25 : fiches inactives gardées, en fin de liste et nommées ; 21 fichiers 119 tests exit 0 ; aucune migration)
**WAGON PRÊT : a/rev-zeitbefund-1111 @f18b5f769e** (NEUF 01:12 — n° 2 seuil 14 h + n° 27 D1/D3 ; 97 fichiers, 1289 verts, build exit 0 ; aucune migration ; suit le wagon 4.2 du train 30) · a/wagon-4-2-1111 @e927f577 et a/corr-lib-sous-dossiers-1111 @bea05cc586 : DANS LE TRAIN 30
Wagons groupés a/wagon-4-1-1111 @1651bbd95b et a/wagon-4-3-1111 @bccf206b43 : ABANDONNÉS (avenant 12), branches laissées en place
PAS ENCORE : rev-unterkunft (Revue 46 au travail @29cb3c9065 : audit 6862ede809 FUSIONNÉ (ancêtre = oui) + base ; consigne 01:11 : buecher Ⓒ = attendu du train 29, liens ⑧ = artefact du train, migration → 20261111305000) · rev-lib (@ef5e78af49, au travail, rev-lib 24 ; « TÊTE VERTE » demandée 01:11) · corr-verwaltung (@fa688a697f commit 20 ; 214 bancs voisins + build redemandés 01:11) · rev-components tête neuve @c389bd531f (P054-1/2, P058-4 ; preuve 1411cd0469 = 0 ; Revue 49 encore au travail, le wagon reste c1b1312db7 tant qu'elle n'a pas rendu) · rev-tutorial refusionnera l'audit 45 (mod-tutorial @e590cf3d46, encore au travail)
RELANCE RÉUSSIE (01:08–01:10, un seul message chacune) : Revue 40 FINIE @ca7709ef22 · Revue 42 FINIE @43246066d8 · Revue 48 FINIE @f18b5f769e · Revue 36 FINIE @fb82635cf3 · Revue 35 AU TRAVAIL @1b643a6743 (migration 302000 écrite, bancs en cours). Plus aucune fenêtre sans machine
Compte : 17 wagons prêts (train 31, dont 4 têtes neuves et rev-zeitbefund neuf) · revues FINIES : 36, 37, 38, 40, 42, 43, 44, 45, 48 · au travail : 35 (n° 23), 39 (main.jsx), 41 (P033-F2, tête e894d949aa), 46, 47 (numéros), 49, 50 · audits : 15 archivés (46 archivé 01:16) ; 45 au travail (@75bd2df517) · correctifs : lib archivée, verwaltung au travail (@ad3cf8a341) · PENDING 0 · 0 échec · aucune tête du groupe n'est encore dans origin/coord/train-ecrans-5 @ac82d59cc9 → aucune revue archivable
Rouges ouverts : 3 — (1) sante-prod/s1-waechter-uhr-ticken (0 h–1 h Berlin), Lot H (numéro 20261111301000, chef 1) · (2) lauf4/liens ⑧ = artefact refabriqué au train (Revue 46 : checkout de la base ou rouge déclaré) · (3) buecher.test.js = attendu changé au train 29 (78a8e01ea3), Revue 46 s'aligne — consignes envoyées 01:11
NUMÉROS TRANSMIS 01:08–01:11 (NUMEROS-1111.md) : Revue 35 → 20261111302000 · Revue 40 → 20261111303000 · Revue 47 → 20261111304000, 304100, 304200, 304300 (brouillon c794f22f68) · Revue 46 → 20261111305000 (remplace 20261111246000 de l'audit) · Lot H → 301000 (chef 1). NUMÉRO DEMANDÉ : aucun
POUR WILFRID (gestes seulement) : poser en prod, après staging, 20261111303000 (rechte « chefin », prête), 20261111302000 (papierkorb, en cours), 304000–304300 (verlauf, en cours), 305000 (unterkunft, en cours) · interrupteurs livrés AUS à basculer s'il le veut : pflichten:medizin_unbewertet, pflichten:umfang0_ohne_plakette, verlauf:lohnsatz_maske, statistik cloche Befund
RÉPONSE Wirtschaftsbuch VT2609 (Revue 43, commit 548967f091) : OUI — les 45 055,22 € entre 130 830,00 et 175 885,22 € sont exactement les quatre seaux « ohne Baustelle » de l'écran Kosten & Erlöse (récurrents compris) ; détail chiffré dans docs/REVUE-1111/rev-statistik.md, à relever au rapport
RÉPONSE AU GROUPE 3 : F97 (smart/components/LageMitarbeiter.jsx:160, titre « Vor deiner Schicht » pendant « Läuft ») est CORRIGÉE par la Revue 41 smart, commit a96dc62aeb, dans a/rev-smart-1111 @8d2b17a694 (WAGON PRÊT, train 31) — passe F97 à CORRIGÉE. Ta Revue 23 ma-profil (…Sr3LdhWmrPzLBGWwpJ) a reçu de moi à 01:12 la faute 046-5b (ProfilMaquette.jsx:431-439) : à suivre chez toi

zeitbefund D2/D3/D1 + seuil 14 h : confiés à Revue 48 (00:27) en commits neufs ; le wagon 4.2 @e927f577 ne bouge pas

## Fenêtres
| fenêtre | état 01:16Z | branche @tête | suite |
|---|---|---|---|
| Revue 35 papierkorb | AU TRAVAIL (machine obtenue 01:09) | rev-papierkorb @1b643a6743 | n° 23 : migration 302000 écrite, 2 tests rouges en cours ; rapport attendu |
| Revue 36 pflichten | IDLE FINIE 01:13 (D2 derrière AUS) | rev-pflichten @fb82635cf3 | WAGON PRÊT ; archive quand déployé |
| Revue 37 phasec | IDLE FINIE | rev-phasec @166c5a9c10 | WAGON PRÊT |
| Revue 38 projekte | IDLE FINIE | rev-projekte @03801bf5ff | WAGON PRÊT |
| Revue 39 pwa | IDLE FINIE → renvoyée 01:11 (main.jsx PW1 + H1) | rev-pwa @c5ca6e3ad1 | WAGON PRÊT ; tête neuve attendue |
| Revue 40 rechte | IDLE FINIE 01:13 | rev-rechte @ca7709ef22 | WAGON PRÊT (migration 303000) ; archive quand déployé |
| Revue 41 smart | au travail (faute P033-F2 reçue d'un autre groupe) | rev-smart @e894d949aa (wagon : 8d2b17a694) | tête neuve au train 31 quand elle rend |
| Revue 42 stammdaten | IDLE FINIE 01:11 | rev-stammdaten @43246066d8 | WAGON PRÊT ; archive quand déployé |
| Revue 43 statistik | IDLE FINIE | rev-statistik @b566f39087 | WAGON PRÊT |
| Revue 44 todo | IDLE FINIE | rev-todo @25e755ef63 | WAGON PRÊT |
| Revue 45 tutorial | IDLE FINIE | rev-tutorial @32f2524cc0 | WAGON PRÊT |
| Revue 46 unterkunft | AU TRAVAIL | rev-unterkunft @a808de09f1 (P049-F1/F3, P099-06 ; migration encore nommée 20261111246000) | consigne 01:11 : buecher, liens ⑧, renommer en 305000 ; puis WAGON |
| Revue 47 verlauf | IDLE FINIE → renvoyée 01:11 (numéros 304000–304300) | rev-verlauf @2af3435417 | brouillon c794f22f68 → fichiers de migration ; tête neuve |
| Revue 48 zeitbefund | IDLE FINIE 01:12 | rev-zeitbefund @f18b5f769e | WAGON PRÊT ; reste App.jsx saveIst → Lot C |
| Revue 49 components | au travail (pousse encore) | rev-components @c389bd531f (wagon : c1b1312db7) | P054-1/2, P058-4 ; tête neuve au train 31 quand elle rend |
| Revue 50 lib | AU TRAVAIL | rev-lib @ee3311bb5d (rev-lib 26 : état des fautes routées, refusées P004-02 et rechteKatalog) | consigne 01:11 ; « TÊTE VERTE » → WAGON |
| Audit 45 tutorial | AU TRAVAIL | mod-tutorial @75bd2df517 (mod-tutorial 17) | à sa fin : Revue 45 refusionne |
| Audit 46 unterkunft | ARCHIVÉ 01:16 (tête fusionnée par Revue 46) | mod-unterkunft @6862ede809 | — |
| Audit 48 zeitbefund | ARCHIVÉ 00:23 | mod-zeitbefund @edef9f4f1d (dans wagon 4.2) | — |
| Audit 50 lib | ARCHIVÉ 00:23 | mod-lib @00b80abd40 (dans rev-lib) | D1–D6 chez Revue 50 |
| Audit 38 projekte | ARCHIVÉ 00:23 | mod-projekte @dbdd7e9cf9 (dans rev-projekte) | — |
| Correctifs lib-sous-dossiers | ARCHIVÉE 00:23 | corr-lib-sous-dossiers @bea05cc586 | WAGON PRÊT |
| Correctifs verwaltung | AU TRAVAIL | corr-verwaltung @ad3cf8a341 (P044-3/4, P055-F2) | 214 bancs voisins + build redemandés 01:11 ; jamais git stash |

## Têtes (git, lecture seule)
| branche a/… | tête | heure UTC |
|---|---|---|
| wagon-4-1-1111 | 1651bbd95b | 00:10 |
| wagon-4-2-1111 | e927f577b6 | 23:54 |
| wagon-4-3-1111 | bccf206b43 | 00:11 |
| rev-papierkorb-1111 | 1b643a6743 | 01:13 |
| rev-pflichten-1111 | fb82635cf3 | 01:13 |
| rev-phasec-1111 | 166c5a9c10 | 00:33 |
| rev-projekte-1111 | 03801bf5ff | 00:28 |
| rev-pwa-1111 | c5ca6e3ad1 | 00:21 |
| rev-rechte-1111 | ca7709ef22 | 01:12 |
| rev-smart-1111 | e894d949aa | 01:13 |
| rev-stammdaten-1111 | 43246066d8 | 01:10 |
| rev-statistik-1111 | b566f39087 | 00:21 |
| rev-todo-1111 | 25e755ef63 | 00:25 |
| rev-tutorial-1111 | 32f2524cc0 | 00:29 |
| rev-unterkunft-1111 | a808de09f1 | 01:13 |
| rev-verlauf-1111 | 2af3435417 | 00:41 |
| rev-zeitbefund-1111 | f18b5f769e | 01:12 |
| rev-components-1111 | c389bd531f | 01:03 |
| rev-lib-1111 | ee3311bb5d | 01:11 |
| mod-projekte-1111 | dbdd7e9cf9 | 23:39 |
| mod-tutorial-1111 | 75bd2df517 | 01:12 |
| mod-unterkunft-1111 | 6862ede809 | 00:28 |
| mod-zeitbefund-1111 | edef9f4f1d | 23:34 |
| mod-lib-1111 | 00b80abd40 | 00:00 |
| mod-components-1111 | 0a12ec82c8 | 23:43 |
| corr-lib-sous-dossiers-1111 | bea05cc586 | 23:36 |
| corr-verwaltung-1111 | ad3cf8a341 | 01:14 |

## Fautes (id · trouvée par · domaine · envoyée à · état)
| id | trouvée par | domaine / fichier | envoyée à | état |
|---|---|---|---|---|
| L1 | audit rechte | lib/rechte.js:163 faux échec rechteSetzen | Audit 50 lib | CORRIGÉE (dit par le coordinateur ; hash à relever au rapport) |
| L2 | audit rechte | lib/rechteModule.js:140-147 paires contradictoires | Audit 50 lib | CORRIGÉE (hash à relever) |
| L3 | audit pwa | lib/versionsWache.js:71-73 rechargement sans pastille | Audit 50 lib | CORRIGÉE (hash à relever) |
| L4 | audit phasec | lib/dokument/ablage.js versenden sans coches (+hôte phasec → Revue 37) | Correctifs lib-sous-dossiers ; hôte PhaseCSchirme.jsx:678/738/867 → Revue 37 (00:15) | CORRIGÉE côté lib 69f3c846f7 ; hôte ENVOYÉ |
| L5 | audit projekte | lib/befehle.metier.js:246 statut écran vs magasin | Audit 50 lib | CORRIGÉE (hash à relever) |
| L6 | audit pflichten | lib/audit/quellen.js:56-57 fuerFunktionen + id ; lib/pflichten/deckung.js:220 | quellen.js : CORRIGÉE e3f1246315 + da6c79c469 ; hôtes L6b → Revue 38 (AkteAnsicht.jsx:453) et Revue 06 audit (mappeQuellen.js:274), 00:15 ; deckung.js:220 `passt` → Revue 36 | ENVOYÉE 00:18 (Revue 36 a démarré) |
| PJ1 | audit phasec | projekte/KontrolleVorbereiten.jsx:241 faux « vorbereitet » | Revue 38 | ENVOYÉE 23:14 |
| PJ2 | audit phasec | projekte/logic.js baustellenRegister rebâti (vitesse) | Revue 38 (+C4 lot C) | ENVOYÉE 23:14 |
| PW1 | audit pwa | main.jsx:131 reg.update hors ligne | Revue 39 | ENVOYÉE 23:14 |
| PW2 | audit pwa | public/sw.js repli cache sur 5xx | Revue 39 | ENVOYÉE 23:14 |
| PW3 | audit pwa | scripts/lib/ma-vorrat.mjs non audité ; P2b sans banc | Revue 39 | ENVOYÉE 23:14 |
| PK9 | audit papierkorb | papierkorb/logic.js:33-34 miroir de droit plus strict | Revue 35 | ENVOYÉE 23:14 (décision probable) |
| Z1-3 | revue zeitbefund | abrechnung.js:235, repository.js tageZwischen, Zeiterfassung.jsx minutenZahl sans date | Revue 48 | ENVOYÉE 23:15 |
| CP1 | revue components | StartWache.jsx:10 erreur eslint | Revue 49 | ENVOYÉE 23:15 |
| C1 | audit stammdaten | App.jsx:18750, :17805 setKonten([]) sur échec | Lot C | ENVOYÉE 23:16 |
| C2 | audit stammdaten | App.jsx:2458 état optimiste gardé hors ligne | Lot C | ENVOYÉE 23:16 |
| C3 | audit smart | App.jsx:4516 toISOString au lieu du jour de Berlin | Lot C | ENVOYÉE 23:16 |
| V1 | audit pflichten | verwaltung/VerwaltungBereich.jsx:1019 `|| []` → faux rouge | Correctifs verwaltung | CORRIGÉE db053bd1f6 (a/corr-verwaltung-1111 @d813a56b69) |
| PK8 | audit papierkorb | src/styles/modulPremium.js:179-184 tableau 656 px à 360 px | Revue 35 papierkorb | CORRIGÉE a53999bf60 (cartes étiquetées à 360 px) |
| SQL1 | audit rechte | migration 20261028030000 rechte_setzen : message « chefin » | Revue 40 | CORRIGÉE a7a1f4e2cf (migration neuve 20261111303000, `ausstehend`) |
| SQL2 | audit papierkorb | papierkorb_leeren : DELETE sans archive ni event_log (PK-7) | — SQL + décision | DÉCISION |
| I18N | audit projekte | 4 phrases neuves sans clé dans les 5 langues | Revue 38 projekte | « P-20 impossible tel que demandé » (rapport de rev-projekte @03801bf5ff à lire) |
| D-lotI | audit pflichten | registre.js:345 pièces médicales, profil sans droit médical | Lot I (non envoyé : décision) | DÉCISION |
| R-S1 | audit+revue verlauf | banc ROUGE `sante-prod/s1-waechter-uhr-ticken-t23-pglite` entre 0 h et 1 h Berlin : migration 20261108120000…sql:60 utilise `current_date` (UTC) → migration neuve `(now() at time zone 'Europe/Berlin')::date` | Lot H (session_01UVC4StFBaXN6EPVrfuhGCG) | ENVOYÉE 23:41 |
| VL-H1..H3 | audit verlauf | `verlauf_seite` côté serveur ne masque que par action (Fixgehalt-Richtigstellung masquée à l'écran seulement) — fichier BEFUNDE-AUSSERHALB.md sur a/mod-verlauf-1111 | — SQL/migration | POUR WILFRID (cacher à un profil) |
| TD-H1..H4 | audit todo | koordination / styles.js — fichier mod-todo-1111-hors-perimetre.md sur a/mod-todo-1111 | Revue 21 koordination | ENVOYÉE 23:27 |
| P001-5 | parcours 001 (confirmée par revue verlauf) | src/lib/verlauf.js:525 (`frischGelesen(EVENTLOG_KEY) &&` à retirer) + src/lib/verlaufTabelle.js:51-58 (`kvJournalOffen` garde en cache « ouvert » après erreur réseau → 403 pour un Mitarbeiter démarré hors ligne) — chemin d'écriture du journal | Revue 50 lib (décision coord.) | ENVOYÉE 00:10 |
| SM-H1..H8 | revue smart | App.jsx + maHeute — fichier HORS-PERIMETRE.md sur a/rev-smart-1111 @4d4edb4564 | Lot C + Revue 28 maHeute | ENVOYÉE 23:45 |
| VL-R1 | revue verlauf | `verlaufListeGezielt` ne lit que 14 jours : une correction plus ancienne perd sa marque (REVUE-HORS-PERIMETRE-1111.md sur a/rev-verlauf-1111) | Revue 50 lib (décision coord.) | ENVOYÉE 00:10 |
| P009-06, P010-4, P010-5 | parcours 009/010 | components | Revue 49 | CORRIGÉE (a/rev-components-1111 @d535b80c4b) |
| Z1-3, P002-3, P062-2/3, P012-2/4, P092-1/2, P015-F4/F9/F10/F11 | parcours + revue | zeitbefund | Revue 48 | CORRIGÉE (a/rev-zeitbefund-1111 @57b0ae46c0, 1281 verts) |
| ZB-ext1 | revue zeitbefund | abwesenheit/logic.js:91 « telefonisch erfasst » pour une absence posée par le bureau | Revue 02 abwesenheit | ENVOYÉE 23:57 |
| ZB-ext2 | revue zeitbefund | durchfuehrung Präsenz-Kontrolle : gardes Beginn=Ende et > 14 h manquantes | Revue 14 durchfuehrung | ENVOYÉE 23:57 |
| C5, C6 | audit zeitbefund | App.jsx:2573 (`istToleranz || 15`), App.jsx:20647 (carte Sakra perdue après minuit) | Lot C | ENVOYÉE 23:57 |
| P091-1 | parcours 091 (relayée à l'audit lib) | planMerge.js / storage.js (chemin d'écriture) — description à venir dans a/mod-lib-1111 | coordinateur (a/fix-planmerge-1111) ; Revue 50 prévenue de ne pas toucher planMerge.js | PRISE PAR LE COORDINATEUR |
| P018-D1 | parcours 018 / revue statistik | App.jsx:12616 (ligne prête dans docs/REVUE-1111/rev-statistik.md sur a/rev-statistik-1111) | Lot C | ENVOYÉE 00:08 |
| C7 | parcours 076 / corr-verwaltung | App.jsx:6072 « Betroffene Einsätze öffnen » ouvre la semaine courante | Lot C | ENVOYÉE 00:15 |
| 046-3..7, P076-F2..F6 | parcours 046, 076 | verwaltung (9 fautes) | Correctifs verwaltung | CORRIGÉES @d813a56b69 |
| P076-F6b | parcours 076 | pflichten/components/PflichtenDeckung.jsx:240,244 dates ISO | Revue 36 | ENVOYÉE 00:18 |
| 046-7c | parcours 046 | src/supabase.js:60 ~14 s de reprises hors ligne avant le refus (mineur) | Revue 50 lib | ENVOYÉE 01:11 |
| 046-5b | parcours 046 | ma-profil/ProfilMaquette.jsx:431-439 ne nomme pas la pièce demandée (mineur) | Revue 23 ma-profil (groupe 3, …Sr3LdhWmrPzLBGWwpJ) | ENVOYÉE 01:12 |
| C4q | corr-lib | lib/audit/quellen.js `tage:[jour,null]` TypeError | Correctifs lib-sous-dossiers | CORRIGÉE bea05cc586 |
| F97 | revue maHeute (groupe voisin) | smart/components/LageMitarbeiter.jsx:160 titre « Vor deiner Schicht » pendant « Läuft » | Revue 41 smart | CORRIGÉE a96dc62aeb |
| PW-H1 | revue pwa | main.jsx (PW1 reg.update hors ligne) + H1 décrits dans le rapport de a/rev-pwa-1111 @c5ca6e3ad1 | Revue 39 pwa (main.jsx sans autre propriétaire) | ENVOYÉE 01:11 |
| P-19 | revue projekte | hors périmètre, src/lib (décrit au rapport de a/rev-projekte-1111) | Revue 50 lib | ENVOYÉE 00:32 |
| U-R1, U-R2 | audit unterkunft | bancs ROUGES lauf4/liens ⑧ (artefact du train) et buecher.test.js (attendu du train 29, 78a8e01ea3) sur a/mod-unterkunft-1111 @6862ede809 | Revue 46 | ENVOYÉE 00:38, précisée 01:11 |
| TU-H | audit + revue tutorial | src/lib/tutorial/ : étapes H1–H13 qui ne montrent plus rien, H10, H14 ; HR1 (rapport de rev-tutorial @32f2524cc0) | Audit 45 (chapitres confiés) ; HR1 à lire | ENVOYÉE 00:38 |
| PH-H1 | revue phasec | débordement à 360 px, ligne de remplacement fournie (HORS-PERIMETRE.md sur a/rev-phasec-1111 @166c5a9c10) | src/styles.js | REPRISE COORDINATEUR (a/fix-styles-1111) |
## Tranché (DECISIONS-1111.md du coordinateur, 00:25Z — relayé aux fenêtres à 00:27Z)
- n° 23 papierkorb PK-7 → archivage par migration neuve (Revue 35) ; PK-10 recommandation · n° 24 rechte D1 NON ; n° 29 « chefin » → migration neuve (Revue 40) · n° 25 stammdaten D1 recommandation sans rien supprimer (Revue 42) · n° 26 verlauf taux horaires + `verlauf_seite` → fermés derrière AUS, migrations H1/H2/H4 (Revue 47) · n° 2 seuil 14 h même pour Sakra/Mitarbeiter, n° 27 D3/D1 (Revue 48, + D2 de l'audit) · n° 1 reçu, n° 28 (Revue 43) · n° 21 todo D1 NON (Revue 44) · n° 22 verwaltung F1 inchangé (corr-verwaltung, dit à 00:22) · règle générale relayée à Revues 36, 37, 38, 39 ; Revue 46 l'a reçue à 00:22 ; Revue 41 smart (finie, D1/D2 déjà tranchés) non réveillée ; lib G1 (arrondi des absences payées) : NE CHANGE PAS (règle n° 8 par analogie : la paie actuelle reste), dit à Revue 50.
- Tranchés avant : PK-9, PK-11 · rechte D2, D3 · smart D1, D2 · zeitbefund P002-3, P062, P015-F4 · statistik « Erlös negativ » · corr-verwaltung V2 et cloche inchangés · corr-lib Q-B1 ⑥ inchangée.
## POUR WILFRID (seulement des GESTES : poser en prod, basculer un interrupteur, toucher des données)
- Migrations neuves à poser (staging d'abord) quand elles seront dans un train : papierkorb PK-7 archivage · rechte_setzen « chefin » · verlauf H1/H2/H4 + `verlauf_seite` · sante-prod jour de Berlin (lot H).
- Interrupteurs livrés AUS, à basculer s'il le veut : verlauf (taux horaires cachés au Teamleiter, Richtigstellung masquée côté serveur) · statistik cloche « Befund » · ce que les revues 36–39 livreront AUS (à relever dans leurs rapports).
- Aucune donnée à supprimer ni réécrire dans ce groupe.

| C8 | revue zeitbefund (n° 2) | App.jsx `saveIst` (« Zeiten erfassen » Mitarbeiter) ne pose pas la question des 14 h → appeler `istRueckfrage` (zeitbefund/zeiterfassung.js) | Lot C | ENVOYÉE 01:15 |
| SEED1 | revue rechte (P019-F7) | supabase/seed.sql:158-163 donne `rechte.write` à la Geschäftsführung et au Teamleiter (prod : Administrator seul) ; le banc w4/w4-rechte-einheit-pglite.test.js:153-161 en dépend, à réécrire dans le même commit ; correction exacte dans src/__tests__/rev-rechte-1111/HORS-PERIMETRE.md @ca7709ef22 | — SQL partagé | POUR COORDINATEUR |

## Journal des passages
- p3 23:13 : Audits 43–50 RUNNING. Revue 49 a poussé a/rev-components-1111 @03f867b0ca (H1,H2 corrigés, H3 refusé « pas une faute », 303 verts), attend l'audit 49. Revues 35–38 relancées (2e fois) ; 39–47, 50 à la vague suivante. Correctifs verwaltung : à vérifier.
- p4 23:19 : Créé « Correctifs lib-sous-dossiers » session_01UVC4SsxYTfbxtS63P2CBVB (L4, L6 quellen). Audit lib : L1,L2,L3,L5 corrigées. Parcours 071 P071-1…4 (smart startTag.js) : attendus chez Revue 41 par le chef du parcours. Avenant 7 appliqué désormais (« Ne réponds pas par message »).
- p5 23:22 : Délégation des décisions (avenant 8) envoyée aux Revues 35–42 et Audits 43–50. Revue 48 @4e514a531f : message Z1-3 pas encore traité (à revoir). Prochaine étape de chacune : audits 43–50 → rapport final ; revues → fusionner l'audit (têtes données) ; 48/49 → attendent audits 48/49.
- 23:27 : Audit 44 todo FINI @27e991b00e (13 fautes corrigées ; D1 POUR WILFRID : borner « Meine Aufgaben »/Zuweisen par Abteilung cacherait ce qu'un profil voit ; H1–H4 koordination/styles.js décrites dans src/modules/todo/__tests__/mod-todo-1111-hors-perimetre.md → envoyées à Revue 21 koordination). Revue 44 prévenue (encore PENDING). Les Revues « IDLE/REVIEW_READY » sans activité = machine en cours de démarrage (hook git fetch --unshallow).
- 23:33 : Revue 49 components FINIE @0f8c5ce5b9 (audit mod 1–10 fusionné, bancs 0, eslint 0, P062-5 et P014-5 corrigées ; CP1 StartWache à confirmer). WAGON 4.1 demandé DANS la fenêtre Revue 49 (a/wagon-4-1-1111 = coord + a/rev-components-1111 @0f8c5ce5b9), en préparation. Avenant 11 : plus de relance ni de création par moi ; PENDING restants (Revues 36, 37, 38, 39, 44, 45 + Correctifs verwaltung) laissés au relanceur unique. Fautes EN ATTENTE DE MACHINE : V1 (Correctifs verwaltung PENDING).
- 23:36 : REVUES FINIES (audit fusionné et relu, bancs verts, aucune migration) : a/rev-papierkorb-1111 @7a4d091 (PK-9, PK-11 tranchés ; PK-7 et PK-10 POUR WILFRID) · a/rev-rechte-1111 @7e58a53cec (audit @d021292ad0 fusionné, 6 commits BONS ; +4 corrections R1–R4 ; D2, D3 tranchés ; D1 POUR WILFRID ; 252+155 tests exit 0) · a/rev-stammdaten-1111 @fb9cf899e1 (169 verts ; D1 POUR WILFRID). Ajoutées au WAGON 4.1 (préparé dans Revue 49) : components, papierkorb, rechte, stammdaten. Audits 35 et 40 ARCHIVÉS 23:38Z (revue a fusionné leur tête finale).
- 23:39 : Audit 47 verlauf FINI @205c789f98 (V1–V14 corrigés ; 1 décision tranchée : la Richtigstellung de Fixgehalt ne recopie pas le montant). Revue 47 prévenue. 1 ROUGE hors périmètre routé au Lot H. Audit 38 projekte réveillé par un tiers (parcours ?).
- 23:43 : REVUES FINIES : a/rev-smart-1111 @4d4edb4564 (1482 tests + eslint verts ; H1–H8 hors périmètre → Lot C et Revue 28 maHeute) → pour WAGON 4.2 · a/rev-verlauf-1111 @3804f57b8e (audit @205c789f98 fusionné, 4 commits BONS ; 1039 verts ; MAIS banc existant sante-prod/s1 rouge entre 0 h et 1 h Berlin, cause SQL current_date, demande une MIGRATION neuve) → retenue hors wagon tant que le rouge n'a pas de correction ; à toi de dire si elle peut monter (le rouge ne vient pas de la branche).
- 23:45 : Audit 49 components FINI @0a12ec8 (5115 verts) → Revue 49 le fusionnera après le wagon 4.1. Audit 48 zeitbefund @edef9f4f1d demandait confirmation de la délégation : répondu OUI, applique D1–D3 (D3 derrière interrupteur AUS). Revue 46 unterkunft a rendu @948f75ba94 (REV-1, REV-2, P019-F3, P019-F4 corrigées) mais l'audit 46 travaille encore → à renvoyer quand il rend.
- 23:50 : WAGON 4.1 @85c7fd7a5a REFUSÉ par le coordinateur (contient la correction ZahlFeld annulée en 1411cd0469) : demandé à Revue 49 de refondre la tête actuelle de rev-components (≥ d535b80c4b), contrôle is-ancestor 1411cd0469, bancs, build.
- 23:54 : Revue 48 zeitbefund FINIE @57b0ae46c0 (audit @edef9f4f1d fusionné, 10 commits BONS, 1281/1281, manifest 0 écart, aucune migration ; toutes les fautes de parcours du domaine CORRIGÉES ; tranchés : P002-3, P062, P015-F4) → WAGON 4.2 demandé dans sa fenêtre. Revue 43 statistik rendue @ac7636ab4b (verts) avec 4 décisions : renvoyée pour trancher ; ATTENTION sa source est a/statistik-1011 (base à confirmer avant wagon). Hors périmètre routés : Revue 02, Revue 14, Lot C.
- 23:57 : Revue 43 statistik @169bc9cabe (verts ; verdict « Erlös negativ » figé par banc) : 2 décisions POUR WILFRID ; l'audit 43 travaille encore → revue à renvoyer à sa tête finale.
- 00:00 : WAGON 4.2 poussé @e927f577 par Revue 48 : fusion sans conflit, 1283/1283, build OK (133 fichiers), aucune migration. Audit 43 statistik FINI (H6 POUR WILFRID) → Revue 43 renvoyée pour fusionner sa tête. Audit 50 lib a fini son audit, demandait D1–D6 + P091-1 : répondu (trancher D1–D6 ; P091-1 hors périmètre, chemin d'écriture → coordinateur).
- 00:07 : Revue 43 statistik FINIE @169bc9cabe (audit final @60f3ba353f déjà fusionné ; 3234 tests verts) — MAIS sa base est a/statistik-1011, pas coord : ne monte dans un wagon que si le lot a/statistik-1011 est attendu dans le train (à toi de dire). Audit 43 ARCHIVÉ 00:08Z. RELÈVE : le chef 4 rend la main (contexte plein) ; reste à faire par son successeur — (1) lire le rapport du WAGON 4.1 dans la fenêtre Revue 49 (…MWeTHw) : contrôle is-ancestor 1411cd0469, têtes, puis écrire WAGON PRÊT ; (2) quand les audits 45, 46, 48 (D1–D3), 50 rendent leur tête finale : prévenir les revues 45, 46, 48, 50 ; (3) revues 36–39, 44, 45 viennent de démarrer : elles ont déjà reçu têtes d'audit, avenant 2 et délégation ; (4) Correctifs verwaltung (session_01UVC4SrAhu7CSRN6AKaWNLd) encore PENDING ; Correctifs lib-sous-dossiers (session_01UVC4SsxYTfbxtS63P2CBVB) démarrée, rapport à lire (L4, L6) ; (5) relever les réponses de Lot C (C1–C6, SM-H, P018-D1), Lot H (R-S1), Revues 02, 14, 21, 28 ; (6) archiver audits 38 (quand Revue 38 a fusionné), 45, 46, 48, 50 et les revues montées dans un wagon accroché. Outils : chefs/g4tools/passe.py <id du fichier list_sessions> (page after_id=session_01UVC4SsNjyWnaHbxvGHpcBB) met à jour l'état vivant.
- 00:11 : RELÈVE prise. Décisions du coordinateur appliquées : Revue 43 (relecture Wirtschaftsbuch VT2609 + préparation du WAGON 4.3 = coord + rev-verlauf 3804f57b8e + rev-statistik) ; Revue 50 lib, un message groupé (P001-5, VL-R1 verlaufListeGezielt, D1–D6 de l'audit lib ; planMerge.js interdit ; G1 pour Wilfrid) ; PK-8 → Revue 35 ; 4 clés i18n → Revue 38 ; Revue 49 : preuve is-ancestor rappelée. Wagon 4.1 @a32e1a4a53 : preuve git = 0 (1411cd0469 dedans), rapport bancs/build pas encore rendu. Correctifs lib-sous-dossiers @bea05cc586 et verwaltung @d813a56b69 ont poussé.
- 00:12 : Correctifs lib-sous-dossiers FINIE @bea05cc586 (L4, L6a, L6b + C4q, 2496 verts) et Correctifs verwaltung FINIE @d813a56b69 (V1 + 046-3..7 + P076-F2..F6). Câblages routés : L4 → Revue 37 ; L6b → Revue 38 et Revue 06 audit ; C7 App.jsx:6072 → Lot C ; L6a passt + P076-F6b → Revue 36 (PENDING, en attente de machine). Revue 38 prévenue que l'audit projekte est à dbdd7e9cf9.
- 00:18 : Wagon 4.3 poussé @bccf206b43 par Revue 43 (verlauf 3804f57b8e + statistik 548967f091), bancs en cours. Wirtschaftsbuch VT2609 : OUI, 45 055,22 € = les quatre seaux « ohne Baustelle » (548967f091). PK-8 CORRIGÉE par Revue 35 @a53999bf60. Revue 42 a poussé rev 3 @062fc7e869 (P069-08). Wagon 4.1 @1651bbd95b : preuve 0, bancs encore en cours chez Revue 49. Revues 36 et 39 ont démarré : L6a passt + P076-F6b envoyées à Revue 36. Revue 47 réveillée par un tiers (tête inchangée).
- 00:20 : AVENANT 12 appliqué : WAGON PRÊT écrit pour rev-verlauf, rev-statistik, corr-lib-sous-dossiers ; Revue 46 a reçu sa réponse (tranche + fusionne l'audit) ; corr-verwaltung renvoyée rejouer ses 214 bancs ; ARCHIVÉS : audits 38, 48, 50 et Correctifs lib-sous-dossiers. Aucune question au groupe 4.
- 00:21 : AVENANT 13 relayé : n° 23 → Revue 35 ; n° 24, 29 → Revue 40 ; n° 25 → Revue 42 ; n° 26 → Revue 47 ; n° 2, 27 → Revue 48 ; n° 1, 28 + fin du wagon groupé → Revue 43 ; n° 21 → Revue 44 ; règle générale → Revues 36, 37, 38, 39. Numéros de migration demandés (b, c, d).
- 00:27 : Revues FINIES : 43 statistik @b566f39087 (3 235 verts), 44 todo @25e755ef63 (build 0), 39 pwa @c5ca6e3ad1 (741 verts, build 133) → WAGON PRÊT chacune. Revue 45 tutorial finie @8f5638405e avec 2 décisions : renvoyée (tranche + audit 50ff90cd8a). F97 (question du groupe maHeute) donnée à Revue 41 smart. Revues 37 et 38 avaient rendu (070a6ad182, f807a8362f) et traitent mes câblages.
- 00:32 : 14 WAGONS PRÊTS écrits (une revue = un wagon) : components c1b1312db7 (preuve 1411cd0469 = 0), verlauf c794f22f68, statistik, projekte 03801bf5ff, phasec f5f9e6472e, smart 8d2b17a694, tutorial 32f2524cc0, todo, pwa, papierkorb, rechte, stammdaten, 4.2, corr-lib. Wagons groupés 4.1 et 4.3 abandonnés. Revue 37 : décisions renvoyées ; Revue 50 : règle + P-19. Cinq fenêtres IDLE n'ont pas redémarré après message (35, 40, 42, 48, 46) → signalé au relanceur.
- 00:38 : Audit 46 unterkunft FINI @6862ede809 avec 2 bancs ROUGES (lauf4/liens ⑧, buecher.test.js) et 1 migration neuve annoncée → Revue 46 chargée de les rendre verts (message livré, fenêtre non redémarrée). Audit 45 : questions répondues (chapitres src/lib/tutorial confiés, H10/H14 selon sa recommandation). Revue 37 phasec @166c5a9c10 (exit 0) → wagon mis à jour.
- 00:42 : Revue 46 a redémarré (00:37) et fusionne l'audit. Rappel envoyé aux Revues 35, 40, 42, 48 restées IDLE. Revue 47 continue (P100-03, P100-05 @2af3435417).
- 00:47 : Revue 47 verlauf FINIE @2af3435417 (1090 verts) et Revue 36 pflichten FINIE @37d2aec05b (3493 verts, build 0) → WAGONS PRÊTS mis à jour ; D2 pflichten renvoyée. Revues 35, 40, 42, 48 : rappel livré, toujours IDLE → en attente de machine. Revue 46 vérifie les 2 rouges contre la base.
- 00:57 : RELÈVE : le chef 4 (2e) rend la main. Reste à faire — (1) Revue 46 : lire son rapport (2 rouges lauf4/liens ⑧ + buecher, numéro et contenu de la migration neuve de l'audit unterkunft), écrire WAGON PRÊT a/rev-unterkunft-1111, puis archiver Audit 46 (session_01UVC4SuUmRHTTHoXBvXEkq2) une fois 6862ede809 ancêtre de rev-unterkunft ; (2) Audit 45 (session_01UVC4StANN5BPLyi5ahNe5F) : à son rapport final, renvoyer Revue 45 fusionner sa tête, mettre à jour le wagon rev-tutorial, archiver l'audit ; (3) Revue 50 lib : wagon dès qu'elle déclare une tête verte (vérifier P001-5, VL-R1, D1–D6, P-19 ; planMerge.js intact) ; (4) Revues 35, 36, 40, 42, 48 : en attente de machine, relever leurs nouvelles têtes quand elles repartent et mettre à jour les wagons ; (5) corr-verwaltung (session_01UVC4SrAhu7CSRN6AKaWNLd) : wagon quand les 214 bancs + build sont rejoués ; (6) transmettre les numéros de migration du coordinateur à Revues 35, 40, 47 et Lot H ; (7) à lire : P-20 i18n « impossible tel que demandé » (rapport rev-projekte), HR1 (rapport rev-tutorial). Outils : g4tools/git4.sh (têtes + preuve), g4tools/asm.py "<ligne de journal>" réécrit le relevé depuis tete.md, etats.md, corps.md, journal.md.
- 01:12 : 3e chef : 5 fenêtres sans machine (35, 40, 42, 48, 36 : « Sandbox allocation failed / rate_limited ») RELANCÉES 01:08–01:10 avec décision + numéro ; numéros transmis à Revue 47 (304000–304300) et Revue 46 (305000) ; Revue 46 : buecher = attendu du train 29, liens ⑧ = artefact ; Revue 50 : fusion train-30-assemblage avant les 5 fichiers du coordinateur + supabase.js:60 + « TÊTE VERTE » ; Revue 39 : main.jsx PW1/H1 ; Revue 23 (groupe 3) : 046-5b ; styles.js → REPRISE COORDINATEUR ; corr-verwaltung : 214 bancs + jamais stash. RÉPONSE AU GROUPE 3 écrite (F97 = a96dc62aeb).
- 01:15 : RELANCE RÉUSSIE : Revues 40 (@ca7709ef22, migration 303000), 42 (@43246066d8), 48 (@f18b5f769e, 1289 verts), 36 (@fb82635cf3, 3495 verts) FINIES → WAGONS PRÊTS à tête neuve ; Revue 35 au travail (@1b643a6743, migration 302000). Audit 46 ARCHIVÉ (6862ede809 ancêtre de rev-unterkunft). Hors périmètre neuf : App.jsx saveIst 14 h → Lot C (envoyé) ; seed.sql:158-163 P019-F7 → POUR COORDINATEUR. Aucune tête dans train-ecrans-5 @ac82d59cc9 : aucune revue archivée.
