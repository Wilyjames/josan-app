# Groupe 4 (Audit/Revue 35–50 + Correctifs lib-sous-dossiers + verwaltung) — relevé 00:57:28 UTC (11.11)
**WAGON PRÊT : a/rev-components-1111 @c1b1312db7** (3871 tests OK ; audit final 0a12ec82c8 fusionné et relu ; preuve `git merge-base --is-ancestor 1411cd0469` = 0 : l'annulation de « rev 15 » ZahlFeld y est) — REMPLACE le wagon groupé 4.1
**WAGON PRÊT : a/rev-verlauf-1111 @2af3435417** (1090 verts ; n° 26 derrière l'interrupteur verlauf:lohnsatz_maske AUS ; SQL H1/H2/`verlauf_seite` en brouillon « NUMÉRO À VENIR » hors migrations ; P020-F12, P070-11, P100-03, P100-05 corrigées ; rouge connu sante-prod/s1 0 h–1 h Berlin = Lot H)
**WAGON PRÊT : a/rev-pflichten-1111 @37d2aec05b** (317 fichiers, 3493 verts, build exit 0 ; contient corr-lib = L6a ; D1 médical livré derrière interrupteur AUS)
**WAGON PRÊT : a/rev-statistik-1111 @b566f39087** (base a/statistik-1011 du train 29 ; 3 235 verts ; Wirtschaftsbuch relu : OUI ; n° 28 sans montant changé)
**WAGON PRÊT : a/rev-projekte-1111 @03801bf5ff** (audit dbdd7e9cf9, 5 commits BONS ; 2911 verts ; contient corr-lib bea05cc586 ; P-20 i18n « impossible tel que demandé » → à lire dans son rapport ; P-19 → Revue 50)
**WAGON PRÊT : a/rev-phasec-1111 @166c5a9c10** (tests et build exit 0 ; contient corr-lib bea05cc586 = câblage L4 ; décisions tranchées dans HORS-PERIMETRE.md ; H1 débordement 360 px → propriétaire de styles.js)
**WAGON PRÊT : a/rev-smart-1111 @8d2b17a694** (F97 corrigée a96dc62aeb ; 1488 verts + build)
**WAGON PRÊT : a/rev-tutorial-1111 @32f2524cc0** (audit fusionné jusqu'à sa tête ; aucune décision restante ; HR1 + H1–H13 hors périmètre à router)
**WAGON PRÊT : a/rev-todo-1111 @25e755ef63** (tests verts, build exit 0)
**WAGON PRÊT : a/rev-pwa-1111 @c5ca6e3ad1** (741 verts, build 133 fichiers)
**WAGON PRÊT : a/rev-papierkorb-1111 @a53999bf60** (bancs verts, PK-8 dedans) · **WAGON PRÊT : a/rev-rechte-1111 @7e58a53cec** (252+155 tests exit 0) · **WAGON PRÊT : a/rev-stammdaten-1111 @062fc7e869** (bancs verts) — délai de 10 min du wagon 4.1 passé
**WAGON PRÊT : a/wagon-4-2-1111 @e927f577** (zeitbefund ; reçu pour le train 30) · **WAGON PRÊT : a/corr-lib-sous-dossiers-1111 @bea05cc586** (2496 verts)
Wagons groupés a/wagon-4-1-1111 @1651bbd95b et a/wagon-4-3-1111 @bccf206b43 : ABANDONNÉS (avenant 12), branches laissées en place
PAS ENCORE : rev-unterkunft (Revue 46 au travail : audit + base fusionnés en local, banc lauf4/liens ⑧ rouge en analyse) · rev-lib (@4a06a6cdc1, au travail sur sa file) · corr-verwaltung (@0c53348739, renvoyée 00:22, rien de neuf poussé depuis 00:31) · rev-tutorial devra refusionner l'audit 45 (mod-tutorial @e590cf3d46, chapitres src/lib/tutorial en cours)
EN ATTENTE DE MACHINE (pour le coordinateur / relanceur) : Revues 35, 40, 42, 48 (messages LIVRÉS 00:27 + rappel 00:43) et Revue 36 (D2, livré 00:48) restent IDLE, rien de poussé depuis : une fenêtre IDLE dont la machine est rendue ne redémarre pas sur message (Revue 46 a mis 15 min et 2 messages). Décisions n° 23, 24/29, 25, 2/27 et pflichten D2 donc PAS encore appliquées ; leurs têtes actuelles restent des wagons valables.
Compte : 15 wagons prêts · revues FINIES : 35–45, 47, 48, 49 (14 sur 16) · au travail : 46, 50 · audits : 14 archivés ; 46 fini (à archiver après fusion par Revue 46) ; 45 au travail (@2066ca3ab7) · correctifs : lib archivée, verwaltung renvoyée · PENDING 0 · 0 échec
Rouges ouverts : 3 — (1) sante-prod/s1-waechter-uhr-ticken (0 h–1 h Berlin), Lot H · (2) lauf4/liens ⑧ et (3) buecher.test.js sur a/mod-unterkunft-1111 @6862ede809 (dits par l'audit 46 dans son rapport) → confiés à Revue 46 à 00:38 (message livré, fenêtre pas encore redémarrée)
NUMÉRO DEMANDÉ : (a) 1 pour le Lot H — sante-prod, `current_date` → jour de Berlin (n° 32) · (b) 1 pour Revue 35 papierkorb — PK-7 archivage `papierkorb_verfallen` + event_log (n° 23) · (c) 1 pour Revue 40 rechte — message « chefin » de rechte_setzen (n° 29) · (d) 3 ou 4 pour Revue 47 verlauf — H1, H2, H4 + `verlauf_seite` (n° 26). En attendant les fenêtres écrivent le SQL sous un nom provisoire « NUMÉRO À VENIR », hors du dossier des migrations. · (e) l'audit unterkunft annonce UNE migration neuve dans a/mod-unterkunft-1111 (numéro et contenu à relever au rapport de Revue 46 ; rien de posé)
POUR WILFRID : seulement des gestes (liste en bas) — poser les migrations neuves ci-dessus quand elles seront dans un train ; interrupteurs livrés AUS
RÉPONSE Wirtschaftsbuch VT2609 (Revue 43, commit 548967f091) : OUI — les 45 055,22 € entre 130 830,00 et 175 885,22 € sont exactement les quatre seaux « ohne Baustelle » de l'écran Kosten & Erlöse (récurrents compris) ; détail chiffré dans docs/REVUE-1111/rev-statistik.md, à relever au rapport
RÉPONSE AU GROUPE (maHeute, F97) : donnée à 00:27 à la revue smart = session_01UVC4SsSFK7RjF8UkXF4jPP (Revue 41 ; LageMitarbeiter.jsx:160)

zeitbefund D2/D3/D1 + seuil 14 h : confiés à Revue 48 (00:27) en commits neufs ; le wagon 4.2 @e927f577 ne bouge pas

## Fenêtres
| fenêtre | état 00:57Z | branche @tête | suite |
|---|---|---|---|
| Revue 35 papierkorb | IDLE, n° 23 envoyé (message livré, non démarrée) | rev-papierkorb @a53999bf60 | PK-7 archivage (numéro demandé) |
| Revue 36 pflichten | IDLE FINIE (D2 livré 00:48, non redémarrée) | rev-pflichten @37d2aec05b | WAGON PRÊT |
| Revue 37 phasec | IDLE FINIE | rev-phasec @166c5a9c10 | WAGON PRÊT |
| Revue 38 projekte | IDLE FINIE | rev-projekte @03801bf5ff | WAGON PRÊT |
| Revue 39 pwa | IDLE FINIE | rev-pwa @c5ca6e3ad1 | WAGON PRÊT |
| Revue 40 rechte | IDLE, n° 24/29 envoyés (message livré, non démarrée) | rev-rechte @7e58a53cec | « chefin » (numéro demandé) |
| Revue 41 smart | IDLE FINIE | rev-smart @8d2b17a694 | WAGON PRÊT ; H9–H10 → Lot C (à router) |
| Revue 42 stammdaten | IDLE, n° 25 envoyé (message livré, non démarrée) | rev-stammdaten @062fc7e869 | D1 selon sa recommandation |
| Revue 43 statistik | IDLE FINIE | rev-statistik @b566f39087 | WAGON PRÊT |
| Revue 44 todo | IDLE FINIE | rev-todo @25e755ef63 | WAGON PRÊT |
| Revue 45 tutorial | IDLE FINIE | rev-tutorial @32f2524cc0 | WAGON PRÊT |
| Revue 46 unterkunft | RUNNING | rev-unterkunft @9264f14364 | vérifie les 2 rouges contre la base |
| Revue 47 verlauf | IDLE FINIE | rev-verlauf @2af3435417 | WAGON PRÊT ; numéros demandés |
| Revue 48 zeitbefund | IDLE, n° 2/27 envoyés (message livré, non démarrée) | rev-zeitbefund @57b0ae46c0 | commits neufs attendus |
| Revue 49 components | IDLE FINIE | rev-components @c1b1312db7 | WAGON PRÊT |
| Revue 50 lib | RUNNING | rev-lib @4a06a6cdc1 | file longue ; P001-5, VL-R1, D1–D6, P-19 dedans |
| Audit 45 tutorial | RUNNING | mod-tutorial @e590cf3d46 | chapitres src/lib/tutorial ; puis Revue 45 refusionne |
| Audit 46 unterkunft | IDLE FINI (2 rouges, 1 migration neuve) | mod-unterkunft @6862ede809 | à archiver quand Revue 46 aura fusionné |
| Audit 48 zeitbefund | ARCHIVÉ 00:23 | mod-zeitbefund @edef9f4f1d (dans wagon 4.2) | — |
| Audit 50 lib | ARCHIVÉ 00:23 | mod-lib @00b80abd40 (dans rev-lib) | D1–D6 chez Revue 50 |
| Audit 38 projekte | ARCHIVÉ 00:23 | mod-projekte @dbdd7e9cf9 (dans rev-projekte) | — |
| Correctifs lib-sous-dossiers | ARCHIVÉE 00:23 | corr-lib-sous-dossiers @bea05cc586 | WAGON PRÊT |
| Correctifs verwaltung | au travail | corr-verwaltung @0c53348739 | rapport attendu |

## Têtes (git, lecture seule)
| branche a/… | tête | heure UTC |
|---|---|---|
| wagon-4-1-1111 | 1651bbd95b | 00:10 |
| wagon-4-2-1111 | e927f577b6 | 23:54 |
| wagon-4-3-1111 | bccf206b43 | 00:11 |
| rev-papierkorb-1111 | a53999bf60 | 00:13 |
| rev-pflichten-1111 | 37d2aec05b | 00:37 |
| rev-phasec-1111 | 166c5a9c10 | 00:33 |
| rev-projekte-1111 | 03801bf5ff | 00:28 |
| rev-pwa-1111 | c5ca6e3ad1 | 00:21 |
| rev-rechte-1111 | 7e58a53cec | 23:35 |
| rev-smart-1111 | 8d2b17a694 | 00:30 |
| rev-stammdaten-1111 | 062fc7e869 | 00:11 |
| rev-statistik-1111 | b566f39087 | 00:21 |
| rev-todo-1111 | 25e755ef63 | 00:25 |
| rev-tutorial-1111 | 32f2524cc0 | 00:29 |
| rev-unterkunft-1111 | 9264f14364 | 00:10 |
| rev-verlauf-1111 | 2af3435417 | 00:41 |
| rev-zeitbefund-1111 | 57b0ae46c0 | 23:50 |
| rev-components-1111 | c1b1312db7 | 00:26 |
| rev-lib-1111 | 4a06a6cdc1 | 00:54 |
| mod-projekte-1111 | dbdd7e9cf9 | 23:39 |
| mod-tutorial-1111 | e590cf3d46 | 00:56 |
| mod-unterkunft-1111 | 6862ede809 | 00:28 |
| mod-zeitbefund-1111 | edef9f4f1d | 23:34 |
| mod-lib-1111 | 00b80abd40 | 00:00 |
| mod-components-1111 | 0a12ec82c8 | 23:43 |
| corr-lib-sous-dossiers-1111 | bea05cc586 | 23:36 |
| corr-verwaltung-1111 | 0c53348739 | 00:30 |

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
| SQL1 | audit rechte | migration 20261028030000 rechte_setzen : message « chefin » | — SQL partagé | POUR COORDINATEUR |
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
| 046-7c | parcours 046 | src/supabase.js:60 ~14 s de reprises hors ligne avant le refus (mineur) | — fichier partagé | POUR COORDINATEUR |
| 046-5b | parcours 046 | ma-profil/ProfilMaquette.jsx:431-439 ne nomme pas la pièce demandée (mineur) | Revue 23 ma-profil (hors groupe, non envoyé) | POUR COORDINATEUR / chef du groupe |
| C4q | corr-lib | lib/audit/quellen.js `tage:[jour,null]` TypeError | Correctifs lib-sous-dossiers | CORRIGÉE bea05cc586 |
| F97 | revue maHeute (groupe voisin) | smart/components/LageMitarbeiter.jsx:160 titre « Vor deiner Schicht » pendant « Läuft » | Revue 41 smart | CORRIGÉE a96dc62aeb |
| PW-H1 | revue pwa | main.jsx (PW1 reg.update hors ligne) + H1 décrits dans le rapport de a/rev-pwa-1111 @c5ca6e3ad1 | — main.jsx sans propriétaire | POUR COORDINATEUR |
| P-19 | revue projekte | hors périmètre, src/lib (décrit au rapport de a/rev-projekte-1111) | Revue 50 lib | ENVOYÉE 00:32 |
| U-R1, U-R2 | audit unterkunft | bancs ROUGES lauf4/liens ⑧ et buecher.test.js sur a/mod-unterkunft-1111 @6862ede809 | Revue 46 | ENVOYÉE 00:38 (non démarrée) |
| TU-H | audit + revue tutorial | src/lib/tutorial/ : étapes H1–H13 qui ne montrent plus rien, H10, H14 ; HR1 (rapport de rev-tutorial @32f2524cc0) | Audit 45 (chapitres confiés) ; HR1 à lire | ENVOYÉE 00:38 |
| PH-H1 | revue phasec | débordement à 360 px, ligne de remplacement fournie (HORS-PERIMETRE.md sur a/rev-phasec-1111 @166c5a9c10) | — styles.js sans propriétaire | POUR COORDINATEUR |
## Tranché (DECISIONS-1111.md du coordinateur, 00:25Z — relayé aux fenêtres à 00:27Z)
- n° 23 papierkorb PK-7 → archivage par migration neuve (Revue 35) ; PK-10 recommandation · n° 24 rechte D1 NON ; n° 29 « chefin » → migration neuve (Revue 40) · n° 25 stammdaten D1 recommandation sans rien supprimer (Revue 42) · n° 26 verlauf taux horaires + `verlauf_seite` → fermés derrière AUS, migrations H1/H2/H4 (Revue 47) · n° 2 seuil 14 h même pour Sakra/Mitarbeiter, n° 27 D3/D1 (Revue 48, + D2 de l'audit) · n° 1 reçu, n° 28 (Revue 43) · n° 21 todo D1 NON (Revue 44) · n° 22 verwaltung F1 inchangé (corr-verwaltung, dit à 00:22) · règle générale relayée à Revues 36, 37, 38, 39 ; Revue 46 l'a reçue à 00:22 ; Revue 41 smart (finie, D1/D2 déjà tranchés) non réveillée ; lib G1 (arrondi des absences payées) : NE CHANGE PAS (règle n° 8 par analogie : la paie actuelle reste), dit à Revue 50.
- Tranchés avant : PK-9, PK-11 · rechte D2, D3 · smart D1, D2 · zeitbefund P002-3, P062, P015-F4 · statistik « Erlös negativ » · corr-verwaltung V2 et cloche inchangés · corr-lib Q-B1 ⑥ inchangée.
## POUR WILFRID (seulement des GESTES : poser en prod, basculer un interrupteur, toucher des données)
- Migrations neuves à poser (staging d'abord) quand elles seront dans un train : papierkorb PK-7 archivage · rechte_setzen « chefin » · verlauf H1/H2/H4 + `verlauf_seite` · sante-prod jour de Berlin (lot H).
- Interrupteurs livrés AUS, à basculer s'il le veut : verlauf (taux horaires cachés au Teamleiter, Richtigstellung masquée côté serveur) · statistik cloche « Befund » · ce que les revues 36–39 livreront AUS (à relever dans leurs rapports).
- Aucune donnée à supprimer ni réécrire dans ce groupe.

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
