# Groupe 4 (Audit/Revue 35–50 + Correctifs lib-sous-dossiers + verwaltung) — relevé 00:18:05 UTC (11.11)
**WAGON PRÊT : a/wagon-4-2-1111 @e927f577 (reçu pour le train 30)** · WAGON 4.1 : PAS ENCORE — preuve git OK (`is-ancestor 1411cd0469` = 0) à la tête @1651bbd95b (components 32a2d7ff0c avec l'audit final 0a12ec82c8, papierkorb 7a4d0919fd, rechte 7e58a53cec, stammdaten fb9cf899e1, smart 4d4edb4564) ; les bancs du wagon TOURNENT encore dans Revue 49 (lu 00:16Z), rapport pas rendu · WAGON 4.3 : poussé @bccf206b43 par Revue 43 = coord de4da92466 + rev-verlauf 3804f57b8e + rev-statistik 548967f091 ; bancs/build en cours, rapport attendu ; à y ajouter ensuite : rev-papierkorb a53999bf60 (PK-8), rev-stammdaten 062fc7e869 (P069-08), puis 36–39, 44
Compte : 12 audits FINIS (35–44, 47, 49) · audits au travail : 45 (@15ecfac1f2), 46 (@23489623c3) · audits à l'arrêt : 48, 50, 38 · revues FINIES : 35 (@a53999bf60), 40, 41, 42 (@062fc7e869), 43 (@548967f091), 48 ; 49 et 43 portent un wagon · revues au travail : 36, 37, 38, 39, 44, 45, 47 (réveillée par un tiers, tête inchangée 3804f57b8e), 50 · revue à l'arrêt sur une question : 46 · PENDING : 0 · 0 échec · correctifs FINIS : 2
Rouges ouverts : 1 — sante-prod/s1-waechter-uhr-ticken (0 h–1 h Berlin), hors groupe, au Lot H
NUMÉRO DEMANDÉ : 1 numéro de migration NEUVE pour le Lot H (session_01UVC4StFBaXN6EPVrfuhGCG) — remplacer `current_date` (UTC) par le jour de Berlin dans la fonction posée par 20261108120000…:60 ; la migration posée n'est pas réécrite
POUR WILFRID : liste complète en bas (12 points ; nouveaux : verwaltung F1 Bestandsschutz (migration) ; `verlauf_seite` côté serveur = cacher à un profil ; lib G1 arrondi des absences payées = règle de paie)
RÉPONSE Wirtschaftsbuch VT2609 (Revue 43, commit 548967f091) : OUI — les 45 055,22 € entre 130 830,00 et 175 885,22 € sont exactement les quatre seaux « ohne Baustelle » de l'écran Kosten & Erlöse (récurrents compris) ; détail chiffré dans docs/REVUE-1111/rev-statistik.md, à relever au rapport
EN ATTENTE : rapport du wagon 4.1 (Revue 49) · rapport du wagon 4.3 (Revue 43) · Revue 46 à l'arrêt sur « la porte Ändern doit-elle refuser une période de Vertrag inversée ? » : je la renvoie d'un seul message (délégation + tête finale) quand l'audit 46 rend
PRÊTES À FONDRE (correctifs, fenêtres FINIES, aucune migration) : a/corr-lib-sous-dossiers-1111 @bea05cc586 (L4, L6a, L6b ; 2496 verts) · a/corr-verwaltung-1111 @d813a56b69 (V1 + 9 fautes des parcours 046/076 ; bancs touchés verts, MAIS les 214 bancs lecteurs non rejoués après la dernière retouche d'une ligne ; incident déclaré : un `git stash` lancé par erreur puis restauré aussitôt, pile vide) → À TOI : les ajouter au wagon 4.3 ? (sans réponse je ne les y mets pas ; corr-lib entrera de toute façon par les revues 37 et 38 qui la fusionnent pour câbler)

## Fenêtres
| fenêtre | état 00:17Z | branche @tête | suite |
|---|---|---|---|
| Revue 35 papierkorb | IDLE FINIE | rev-papierkorb @a53999bf60 | PK-8 CORRIGÉE ; → wagon 4.3 |
| Revue 36 pflichten | RUNNING (démarrée) | — | L6a `passt` + P076-F6b envoyées 00:18 ; puis wagon 4.3 |
| Revue 37 phasec | RUNNING | rev-phasec @f77fc0b1e5 | câblage L4 envoyé 00:15 ; wagon 4.3 à son rapport |
| Revue 38 projekte | RUNNING | rev-projekte @ea328d9c37 | PJ1, PJ2 corrigées ; i18n + L6b + audit dbdd7e9cf9 envoyés |
| Revue 39 pwa | RUNNING (démarrée) | — | fusionne l'audit ; puis wagon 4.3 |
| Revue 40 rechte | IDLE fini | rev-rechte @7e58a53cec | dans wagon 4.1 |
| Revue 41 smart | IDLE fini | rev-smart @4d4edb4564 | dans wagon 4.1 |
| Revue 42 stammdaten | IDLE FINIE | rev-stammdaten @062fc7e869 | fb9cf899e1 dans wagon 4.1 ; rev 3 (P069-08) → wagon 4.3 |
| Revue 43 statistik | IDLE, bancs du wagon en cours | rev-statistik @548967f091 ; wagon-4-3 @bccf206b43 | rapport du wagon attendu |
| Revue 44 todo | RUNNING | rev-todo @5b256937a5 | wagon 4.3 à son rapport |
| Revue 45 tutorial | RUNNING | rev-tutorial @52c1ffe40a | l'audit 45 avance encore (15ecfac1f2) |
| Revue 46 unterkunft | IDLE, question ouverte | rev-unterkunft @9264f14364 | à renvoyer quand l'audit 46 rend |
| Revue 47 verlauf | RUNNING (réveillée par un tiers) | rev-verlauf @3804f57b8e | dans wagon 4.3 ; si la tête bouge, refondre |
| Revue 48 zeitbefund | IDLE fini | rev-zeitbefund @57b0ae46c0 | dans wagon 4.2 |
| Revue 49 components | IDLE, bancs du wagon en cours | rev-components @32a2d7ff0c ; wagon-4-1 @1651bbd95b | rapport du wagon attendu |
| Revue 50 lib | RUNNING | rev-lib @fba68b5b4a (audit 00b80abd40 fusionné) | message groupé 00:10 : P001-5, VL-R1, D1–D6 ; planMerge.js interdit |
| Audit 45 tutorial | RUNNING | mod-tutorial @15ecfac1f2 | rapport final attendu |
| Audit 46 unterkunft | RUNNING | mod-unterkunft @23489623c3 | rapport final attendu |
| Audit 48 zeitbefund | IDLE | mod-zeitbefund @edef9f4f1d | D1–D3 : rien de neuf poussé |
| Audit 50 lib | IDLE (demande D1–D6, G1) | mod-lib @00b80abd40 | D1–D6 confiées à Revue 50 ; G1 POUR WILFRID |
| Audit 38 projekte | IDLE | mod-projekte @dbdd7e9cf9 | Revue 38 doit fusionner cette tête |
| Correctifs lib-sous-dossiers | IDLE FINIE | corr-lib-sous-dossiers @bea05cc586 | câblages envoyés à Revues 37, 38, 06 ; `passt` → Revue 36 en attente de machine |
| Correctifs verwaltung | IDLE FINIE | corr-verwaltung @d813a56b69 | F1 pour Wilfrid ; C7 → Lot C |

## Têtes (git, lecture seule)
| branche a/… | tête | heure UTC |
|---|---|---|
| wagon-4-1-1111 | 1651bbd95b | 01:10 |
| wagon-4-2-1111 | e927f577b6 | 00:54 |
| wagon-4-3-1111 | bccf206b43 | 01:11 |
| rev-papierkorb-1111 | a53999bf60 | 01:13 |
| rev-pflichten-1111 | - |  |
| rev-phasec-1111 | f77fc0b1e5 | 01:11 |
| rev-projekte-1111 | ea328d9c37 | 01:17 |
| rev-pwa-1111 | - |  |
| rev-rechte-1111 | 7e58a53cec | 00:35 |
| rev-smart-1111 | 4d4edb4564 | 00:40 |
| rev-stammdaten-1111 | 062fc7e869 | 01:11 |
| rev-statistik-1111 | 548967f091 | 01:10 |
| rev-todo-1111 | 5b256937a5 | 01:13 |
| rev-tutorial-1111 | 52c1ffe40a | 01:15 |
| rev-unterkunft-1111 | 9264f14364 | 01:10 |
| rev-verlauf-1111 | 3804f57b8e | 00:39 |
| rev-zeitbefund-1111 | 57b0ae46c0 | 00:50 |
| rev-components-1111 | 32a2d7ff0c | 01:10 |
| rev-lib-1111 | fba68b5b4a | 01:08 |
| mod-projekte-1111 | dbdd7e9cf9 | 00:39 |
| mod-tutorial-1111 | 15ecfac1f2 | 01:12 |
| mod-unterkunft-1111 | 23489623c3 | 01:13 |
| mod-zeitbefund-1111 | edef9f4f1d | 00:34 |
| mod-lib-1111 | 00b80abd40 | 01:00 |
| mod-components-1111 | 0a12ec82c8 | 00:43 |
| corr-lib-sous-dossiers-1111 | bea05cc586 | 00:36 |
| corr-verwaltung-1111 | d813a56b69 | 00:46 |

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
| I18N | audit projekte | 4 phrases neuves sans clé dans les 5 langues | Revue 38 projekte (décision coord.) | ENVOYÉE 00:10 |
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
## Tranché (pour information de Wilfrid) — délégation envoyée à 23:20Z, résultats à relever dans les rapports des revues
- papierkorb PK-9, PK-11 (Revue 35) · pflichten D1–D4 (Revue 36) · phasec D1 Échap/pad (Revue 37) · projekte P-15 à P-18 (Revue 38) · pwa D1, D2 (Revue 39) · rechte D2, D3 (Revue 40) · smart D1, D2 (Revue 41) · zeitbefund boîte « Korrektur » (à l'audit 48/components).
- corr-verwaltung V2 (Papierkorb montée seulement sous Verwaltung → Dokumente) : inchangé, navigation non touchée · cloche « Dokument angefordert » : ne nomme aucun type (51cfeddfa3) · corr-lib Q-B1 ⑥ (un second envoi aux mêmes personnes ne remplace pas la pièce partie) : règle posée, inchangée.
## POUR WILFRID (seulement : droit retiré / chose cachée, donnée supprimée, paie, interrupteur ou migration en prod)
- papierkorb PK-7 : la suppression définitive (`papierkorb_leeren`) est un DELETE sans archive ni trace serveur → archiver dans `papierkorb_verfallen` + event_log demande une migration.
- rechte D1 : retirer « Lesen » du choix « Mein Konto » du profil Mitarbeiter (aujourd'hui aller simple : une fois donné, aucun écran ne le reprend).
- stammdaten D1 : exclure les fiches inactives/sorties de la liste « Umhängen » (cache ce qui est visible aujourd'hui).
- verlauf : taux horaires par personne lisibles par le Teamleiter dans le journal global (les masquer = cacher) ; H1/H2/H4 verlauf demandent une migration en prod (verlauf_seite, sante-prod).
- todo D1 : borner « Meine Aufgaben » / « Zuweisen » par Abteilung (cacherait ce qu'un profil Dispo voit).
- zeitbefund : seuil de vraisemblance Ist-Zeit 14 h (provisoire, profils du bureau seulement) — garder ? étendre au Sakra/Mitarbeiter ? ; D1 aligner la porte sur l'écran pour le nom d'équipe sans casse (élargit légèrement une garde de droits) ; D3 empêcher le Sakra d'effacer la qualification de l'Einsatzleitung en reposant « noch offen ».
- statistik (Revue 43 @169bc9cabe) : interrupteur de la cloche « Befund » (audit point 31) ; position non datée du Sammler (audit H1).
- SQL1 : message de `rechte_setzen` qui dit « chefin » au lieu de « Geschäftsführung » (migration).

- verlauf `verlauf_seite` côté serveur (VL-H1..H3) : le serveur ne masque que par action ; la Richtigstellung de Fixgehalt n'est masquée qu'à l'écran → la masquer côté serveur = CACHER à un profil + migration (décision du coordinateur 00:08Z : pour Wilfrid).
- lib G1 (audit lib @00b80abd40) : arrondi des absences payées = règle de paie ; non touché, ni par l'audit ni par la revue.
- verwaltung F1 « Bestandsschutz » (corr-verwaltung, logic.js:159-163 + miroir SQL 20261110111100…:174) : une pièce d'avant le 04.08.2026 dont on change l'échéance redevient « geprüft » d'office, sans nom ; la faire bloquer jusqu'au contrôle change client ET SQL (migration neuve en prod).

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
