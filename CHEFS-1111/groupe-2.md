# Groupe 2 — Audits/Revues 01-17 — passage 29, 11.11 00:26 UTC

WAGON PRÊT : a/rev-erfahrung-1111 @a22285d3c6 (Revue 16 seule) — migrations : aucune ; 197 fichiers / 1933 tests à 0, eslint 0, build 0 (133), invariants intacts
WAGON PRÊT : a/rev-bestaetigung-1111 @3f1630482b (Revue 07 seule, Avenant 12) — migrations : aucune ; bancs du domaine 0 (53 fichiers, 449 tests), eslint 0 ; interrupteur AUS livré (bestaetigung:woche_ablehnung_kommend) ; ATTENTION : branche partie d'une candidate plus ancienne, son banc large voyait 7 rouges DE LA BASE (buecher et hotfix-0611 réparés depuis ; w2-datenschicht et s1-waechter-uhr-ticken à vérifier sur la candidate actuelle, F31)
WAGON PRÊT : a/rev-dateien-1111 @81cddd571a (Revue 09 seule, Avenant 12) — migrations : aucune ; 140 fichiers / 2705 tests à 0, eslint 0, invariants intacts
WAGON PRÊT : a/wagon-2-2-1111 @37f525fa75 (base candidate 40056ecd37) — branches : a/rev-fahrgemeinschaft-1111 @ed3652d85e · a/rev-einsatzsteuerung-1111 @ccd7c89459 — migrations : aucune — aucune exclue ; hotfix-0611-rpc-relecture-pglite.test.js = version de la CANDIDATE (identique à la base), les deux bancs hotfix-0611-rpc-* verts ; bancs EXIT=0 (435 fichiers, 5314 tests, AUCUN rouge), eslint 0 erreur, build 0 (133 fichiers), invariants 22520/21440/1901, db-manifest 0 écart ; planMerge.js non touché — rapport rendu 23:59Z — contient déjà Revue 17 (a/rev-fahrgemeinschaft-1111 @ed3652d85e) et Revue 15 (a/rev-einsatzsteuerung-1111 @ccd7c89459, F03 vérifiée) : prendre le wagon 2.2 OU les deux branches seules, pas les deux ; pour la branche 15 seule, hotfix-0611-rpc-relecture-pglite.test.js doit rester celui de la candidate
WAGON PRÊT : a/wagon-2-1-1111 @8aa466e7f0 (base candidate 3bd1989c8f) — branches : a/rev-abschluss-1111 @2b7ff66950 · a/rev-abwesenheit-1111 @22fa743fd8 · a/rev-anforderungen-1111 @346aa9ab4c · a/rev-anschlaege-1111 @4d78de216d · a/rev-assistent-1111 @2732fc0b2d · a/rev-audit-1111 @d40361ba84 — migrations : aucune — aucun conflit, aucune exclue, build 0 (133 fichiers), 5447 verts / 1 ROUGE DÉJÀ SUR LA BASE sans le wagon (dokumentation buecher.test.js Ⓒ, routé F26) + 1 eslint audit connu (F22) — REÇU par le coordinateur, part au train 30
Rouges ouverts : 4 (F02, F21, F22a-b, F31 — eslint/bancs existants ; aucun banc *.rouge de parcours dans le groupe) · fautes ouvertes : 25/32

Compte : 34 fenêtres — travaillent 7 · en file (jamais démarrées) 0 · finies 27 · en échec 0 · arrêtées à voir 0

| NN domaine | Audit (id · tête a/mod-…-1111 · état) | Revue (id · tête a/rev-…-1111 · état) | Résumé | Étape donnée |
|---|---|---|---|---|
| 01 abschluss | r2QBS5uQ · f8300f0099 · FINI | XkqYzSMJ · 2b7ff66950 · FINI | A: 6 fautes / R: FINIE 2e tour 23:31 : décisions 1 et 3 TRANCHÉES (14995fd638), P012-3 corrigée, 2953 verts ; 1 point POUR WILFRID | A: ARCHIVÉE (agent relance, ~23:15Z) / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 02 abwesenheit | LuAbeR8B · f1c755b2a2 · FINI | cLx8RrAP · 3b6e6be0a4 (en cours) · TRAVAILLE | A: 4 fautes / R: 1er rendu 22fa743fd8 (dans le wagon 2.1) ; retravaille (fautes de parcours), tête poussée 7f257be113 | A: ARCHIVÉE (agent relance, ~23:15Z) / R: finit ses fautes de parcours → sa nouvelle tête ira au wagon 2.3 |
| 03 anforderungen | ZuwyoxpV · 38c46bcf7a · FINI | 1ABXTGQC · 346aa9ab4c · FINI | A: 7 fautes / R: FINIE 2e tour 23:28 : D1-D4 TRANCHÉS (« Gesehen »), eslint 0, 1260 verts | A: ARCHIVÉE 23:18Z / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 04 anschlaege | 2zVYjRjr · 7c532f244c · FINI | zNdn1VsT · 4d78de216d · FINI | A: 11 fautes / R: FINIE 2e tour 23:27 : D1/D2 TRANCHÉS et corrigés, 422 verts | A: ARCHIVÉE 23:18Z / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 05 assistent | ZQmqjcxA · 8163e29b86 · FINI | dUuC44YK · 2732fc0b2d · FINI | A: 10 fautes / R: FINIE 2e tour 23:25 : D1 corrigé, D2 + 2 décisions TRANCHÉES « tel quel », audit 8163e29b86 fusionné, 1181 verts, eslint 0 | A: ARCHIVÉE 23:24Z / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 06 audit | yNhR62na · 32315e12f7 · FINI | WXTd4ezP · d40361ba84 · FINI | A: 6 fautes / R: FINIE 23:27 : 9 corr. (REV-1 haute), 3 décisions TRANCHÉES, audit 32315e12f7 fusionné, build 0 ; reste 1 eslint (hors périmètre, F22) | A: ARCHIVÉE 23:49Z / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 07 bestaetigung | m25PKr4N · 7142ed0a47 · FINI | WnnGTULJ · 3f1630482b · FINI | A: 3 fautes, D3-D6 restent / R: FINIE 00:04 : audit 7142ed0a47 fusionné (M1-M3 BONS) ; D3-D6, P002-1, A1, L1 CORRIGÉES ; D1, D7 TRANCHÉS ; D2 livré derrière interrupteur AUS (POUR WILFRID) ; bancs du domaine 0 (449 tests), eslint 0 ; banc large : 7 rouges tous DÉJÀ sur sa base (H4/H5) | A: ARCHIVÉE (agent relance, ~23:15Z) / R: WAGON PRÊT à elle seule ; à archiver quand son train est déployé |
| 08 chat | vAQ6fB68 · 3369674d20 · FINI | cLN6zS3q · 61524bbb84 (en cours) · TRAVAILLE | A: 8 fautes / R: en cours ; décision n° 17 relayée 00:25 (fonction serveur D3 à écrire, staging) | A: ARCHIVÉE (agent relance, ~23:15Z) / R: fusionne l'audit + fautes + décisions déléguées (démarrage relancé 23:19-23:24) |
| 09 dateien | tMvaRhLh · 0f7db94ca8 · FINI | nWTNez1z · 81cddd571a · FINI | A: 5 fautes / R: FINIE 00:03 : audit 0f7db94ca8 fusionné (MOD 1-4 BONS, MOD 5 corrigé) ; REV 1-6 corrigées (REV 4 haute : photo perdue) ; D6-D8 TRANCHÉS ; 140 fichiers / 2705 tests à 0, eslint 0 | A: ARCHIVÉE (agent relance, ~23:15Z) / R: WAGON PRÊT à elle seule ; à archiver quand son train est déployé |
| 10 datencenter | aP5odNhG · 0a71dd393e · FINI | kW5jiHgc · 992228966b (en cours) · TRAVAILLE | A: 7 fautes / R: 19 commits ; R3 tranché n° 13 appliqué (992228966b) ; reste F02 / rapport final | A: ARCHIVÉE (agent relance, ~23:15Z) / R: rapport final attendu |
| 11 diagnose-demo | zURTgXYE · a3aa7c4ad6 · FINI | gtKGDoES · d924d8b165 (en cours) · TRAVAILLE | A: 10 fautes, rapport final 22:54 / R: 2e tour EN COURS depuis 00:22 (tête a bougé) | A: ARCHIVÉE (agent relance, ~23:15Z) / R: F05 + décisions, puis rapport |
| 12 dispoteam | LEAdc3F1 · ece60b744a · FINI | D1eb8EEV · dd8051551c (en cours) · TRAVAILLE | A: rapport final + parcours 017 (P017-1..4 corrigées) 23:47, 1304 verts, eslint 0 / R: TOURNE : 12 commits ; a fusionné a/mod-dispoteam-1111 @ece60b744a (la bonne tête, vérifié par git) | A: À ARCHIVER PAR L’ARCHIVISTE (revue 12 a fusionné ece60b744a ; mon archive_session est refusé par le classeur de permissions) / R: revue en cours ; F21 à corriger |
| 13 dokumentation | kaQSQiMZ · 2375b95921 · FINI | E1Vbygma · ab02a0a9d3 (en cours) · TRAVAILLE | A: 13 fautes / R: 26 commits ; a fusionné la candidate 00:05 (qui porte la réparation de F26) ; fautes hors périmètre décrites pour le lot paie (P018-1 repository.js:1024, audit n°14-16, lohn.js:113 Büro « 7.5 h ») | A: ARCHIVÉE par l'archiviste (~00:00Z) / R: rapport final attendu → wagon 2.3 |
| 14 durchfuehrung | tFpwwdNi · ff9e77aabb · FINI | GuFzpsDu · 0e8f54c015 (en cours) · TRAVAILLE | A: 9 fautes / R: 2e tour EN COURS depuis 00:22 (tête a bougé) | A: ARCHIVÉE 23:25Z / R: F04 + décisions, puis rapport |
| 15 einsatzsteuerung | CygKi7by · 9fdcba36f1 · FINI | pSZcLvFm · ccd7c89459 · FINI | A: 19 fautes / R: FINIE ; F03 CORRIGÉE (R1 8301818920, R2 c5d4f91bd6, R3 d126570d99, logic.js:5232 465a5a3790) ; D1 TRANCHÉ 8bde45057c (heure de Berlin), D2/D3/D4 TRANCHÉS « on ne change rien » ; a rendu les wagons 2.1 et 2.2 | A: ARCHIVÉE 23:25Z / R: dans le WAGON 2.2 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 16 erfahrung | 7tD8HoWg · d4084b4b3d · FINI | J5Z8MWPw · a22285d3c6 · FINI | A: 6 fautes / R: FINIE 00:05 : audit d4084b4b3d fusionné (5 BONS, n°4 corrigé) ; F17 CORRIGÉE 46325c3b04 ; D2 TRANCHÉ 18fcd1931e ; 1933 tests à 0, eslint 0, build 0 | A: ARCHIVÉE par l'archiviste (~00:00Z) / R: WAGON PRÊT à elle seule ; à archiver quand son train est déployé |
| 17 fahrgemeinschaft | TRMPtZ9r · dacc93f599 · FINI | VLp9Tjm7 · ed3652d85e · FINI | A: 9 fautes / R: FINIE 23:47 : audit dacc93f599 fusionné (1 commit corrigé), F06 corrigée, décisions tranchées, 1361 verts, eslint 0 ; F5 POUR WILFRID | A: ARCHIVÉE 23:49Z / R: dans le WAGON 2.2 PRÊT ; à archiver quand le coordinateur l'a accroché |

## Wagons

- Avenant 12 : plus de groupage — chaque revue finie sans rouge est un wagon à elle seule (lignes WAGON PRÊT en tête).
- Wagon 2.1 @8aa466e7f0 : REÇU, part au train 30. Wagon 2.2 @37f525fa75 : PRÊT (Revues 17 + 15).

## Fautes (suivi jusqu'à correction)

| id | trouvée par | faute | envoyée à | état |
|---|---|---|---|---|
| F01 | audit 07 | bestaetigung D3-D6 (hooks.js:156,175 ; repository.js:480,912) | Revue 07 | CORRIGÉE (D4/D6 6fa0b7f6d8, D5 49f3b13fee, D3 1787ee08e7 ; a/rev-bestaetigung-1111 @3f1630482b) |
| F02 | audit 10 | datencenter R4, R5, R6 (eslint __dirname = ROUGE) | Revue 10 | ENVOYÉE 23:06 |
| F03 | audit+revue 15 | einsatzsteuerung R1-R3, logic.js:5232 | Revue 15 | CORRIGÉE (R1 8301818920, R2 c5d4f91bd6, R3 d126570d99, logic.js:5232 465a5a3790 ; dans le wagon 2.2) |
| F04 | revue 14 | durchfuehrung logic.js:244 NaN ; champ « 7:00 » | Revue 14 | ENVOYÉE 23:06, REDEMANDÉE 00:22 (tête inchangée dd41394697) |
| F05 | revue+audit 11 | diagnose DiagnoseView.jsx:488, :1474, :786 | Revue 11 | ENVOYÉE 23:06, REDEMANDÉE 00:22 (tête inchangée 0ca2090220) |
| F06 | audit 17 | fahrgemeinschaft : 2 erreurs eslint dans bancs existants = ROUGE | Revue 17 | CORRIGÉE (a/rev-fahrgemeinschaft-1111 @ed3652d85e, eslint 0) |
| F07 | audit 06 | audit : eslint __dirname (banc m8) + NachfassMarke.jsx:24 = ROUGE | Revue 06 | CORRIGÉE 270f6d5e38 pour __dirname ; reste le ré-export → F22 |
| F08 | audit+revue 03 | chat/maKanaele/todoKarten.js:55 (pas de carte erinnerung/dokument_anfordern) | Revue 08 | ENVOYÉE 23:06 |
| F09 | audit 03 | dispoteam/komm/KommTeam.jsx:1090 (toast sans lire 0) | Audit 12 | CORRIGÉE b94ac97bfe (a/mod-dispoteam-1111) |
| F10a-g | audits 16, 15, 07 ; revue 15 | App.jsx :4490 (HAUTE) :11857 :7424 :7745/10963 :11299 :11676 :7643 | Lot C (…ZXtJ) | ENVOYÉE 23:07 ; F10a (:4491) : correction exacte ligne pour ligne envoyée 00:29 (préalable F17 livré) |
| F11a-b | audits 14, 02 | zeitbefund abrechnung.js:383,402 ; repository.js:580 | Revue 48 zeitbefund | ENVOYÉE 23:07 |
| F12a-f | audits 11, 14, 02 ; revue 15 | lib : backup.js:819/1811 (HAUTE), :797, :1652 ; geo.js geocode ; format.js:237 ; export/datev.js:155 | Revue 50 lib | ENVOYÉE 23:07 |
| F13 | audit 10 | fuhrpark/tuevNeu.js:29 (date ISO) | Revue 18 fuhrpark | ENVOYÉE 23:07 |
| F14a-c | audit 13 | dokumentation buecher/lohn.js:156,188 ; verwaltung.js ; repository.js:1482 (« lot paie ») | Lot K paie (…HXtkhY) | ENVOYÉE 23:07 |
| F15 | revue 02 | antraege/repository.js:61 (porte check-in en congé sans effet en prod) | Correctifs antraege (créée) | ENVOYÉE 23:07 |
| F16 | audits 06, 04 | styles.js:21197 .qmu-raeume (360 px) ; .linkbtn/.edp-del < 44 px ; data/repositories/auditMappe.js:146,191 (e-mail dans versionen[].von) | Lot C (styles.js : remplacer, 21440 lignes) ; Revue 50 lib (auditMappe.js) | ENVOYÉE 23:55 |
| F17 | audit 16 | erfahrung lageQuellen.js:111 baustellenDerWoche (préalable de F10a) | Revue 16 | CORRIGÉE 46325c3b04 (a/rev-erfahrung-1111 @a22285d3c6) |
| F18 | audit 13 | dokumentation n°17, 18 (sans banc DOM) | Revue 13 | ENVOYÉE 23:06 |
| F19 | revue 05 | lib/assistent/auftragLauf.js:123-128 (ordre « Offen » pour toujours) | Revue 50 lib | ENVOYÉE 23:24 |
| F20 | audit 12 | chat/teamRechte.js still() (H1 moyenne) ; garde ma-chat-sprache-ui.test.jsx:116 (H2) ; gruppenServer.senden « dringend » (H3) | Revue 08 | ENVOYÉE 23:27 |
| F21 | audit 12 | dispoteam : B2/B5/B8/B13 ancienne fenêtre ; banc dispoteam-modern-browser ① rouge une fois sous charge = ROUGE | Revue 12 | ENVOYÉE 23:26 |
| F22a-b | revue 06 | eslint audit (ROUGE) : import de useNachfassRegarde à déplacer — App.jsx:406 ; kraftstoff/LeitstandAnfragen.jsx:41 | Lot C ; Correctifs G3 (kraftstoff) | ENVOYÉE 23:30 |
| F23 | revue 06 | data/repositories/planung.js:193-196 readWeek rend null pour absente ET panne | Revue 50 lib | ENVOYÉE 23:55 |
| F24 | revue 03 | maTeamB1/TeamFuerDich.jsx:43 (bouton « Gesehen » manquant) | Revue 30 mateam | ENVOYÉE 23:31 |
| F25 | audit 12 / parcours 017 | App.jsx openA : le menu dit « Anträge 2 », le rail Team « 1 » (Tausch non comptés) | Lot C | ENVOYÉE 23:55 |
| F26 | wagon 2.1 | ROUGE sur la candidate 3bd1989c8f : dokumentation/__tests__/buecher.test.js Ⓒ (175 885,22 € ≠ 130 830,00 €) | Revue 13 / coordinateur | CORRIGÉE sur la candidate par le train 29 (78a8e01ea3 : le Wirtschaftsbuch porte le Kosten de l'écran depuis statistik W6+W7, attendu 175 885,22 €) ; Revue 13 a fusionné la candidate (ab02a0a9d3) |
| F27 | revue 09 | lib/storage.js:487 sGet hors ligne rend null sans le dire (getFile files.js:195) | Revue 50 lib | ENVOYÉE 00:17 |
| F28 | revue 07 (H2) | lib/schichtSpeicher.js : magasins en tableau intacts après effacement (exporter zeileNachLoeschung l.65) | Revue 50 lib | ENVOYÉE 00:17 |
| F29 | revue 07 (H3) | App.jsx:20705 antworte avale l'échec (rendre true/false) | Lot C | ENVOYÉE 00:17 |
| F30 | revue 07 (H1) | serveur : mitarbeiter_umbenennen (migration 20261029110100 l.178) ne renomme pas state:warueck (ni planungsfaelle.name, state:erinner) → nouvelle migration nécessaire | COORDINATEUR (SQL partagé, migration) | À CONFIER |
| F31 | revue 07 (H4/H5) | rouges vus sur sa base (ancienne candidate) : w2-datenschicht (echtzeitKarte.js à régénérer au train), sante-prod/s1-waechter-uhr-ticken (cloche « Dokument läuft ab »), + buecher et hotfix-0611-rpc-relecture (ces deux-là réparés depuis sur la candidate) | COORDINATEUR (bancs du train ; Lot H si daté) | À VÉRIFIER sur la candidate actuelle par le wagon 2.3 |
| F32 | décision n° 15 (revue 03) | fermeture automatique des demandes après dépôt, derrière interrupteur AUS : ln/repository.js:71 ; kraftstoff/repository.js:702 | Revue 22 ln (…SUUvm) ; kraftstoff : propriétaire à désigner | ENVOYÉE 00:26 (ln) / À CONFIER (kraftstoff) |

Fenêtres hors groupe suivies : lotK IDLE · lotC RUNNING · R50-lib RUNNING · R48-zeitbefund IDLE · R18-fuhrpark PENDING

## Pour le coordinateur

**Reprises / créations** : Correctifs antraege créée 23:07 (session_01UVC4Sr1LKzdJjm99ux8FUL, a/corr-antraege-1111) ; Revues 11, 14, 15 rouvertes 23:06 pour leurs restes (F05, F04, F03) ; 23:18-23:24 : démarrage relancé un à un (cause rate_limited vérifiée par env_manager_log) pour Wagon 2.1, Revues 07-10, 12, 13, 16, 17, 11, 14, 15, Correctifs antraege ; 23:21-23:24 : décisions déléguées (Avenant 8) envoyées aux Revues 01-11, 13-17

**Journal** : 00:04 Revues 09, 10, 12, 16 tournent (branches poussées) ; Revue 12 a fusionné ece60b744a ; audits 13 et 16 archivés par l'archiviste ; 00:05 archive_session REFUSÉ au chef 2 (permissions) : les archives du groupe 2 (Audit 12 maintenant ; Revues 01, 03-06 après le train 30) sont à faire par l’archiviste ou le coordinateur ; 00:09 WAGON 2.2 PRÊT @37f525fa75 (sans rouge) ; F26 réparée par le train 29 sur la candidate (78a8e01ea3) ; einsatzsteuerung D2-D4 tranchés « on ne change rien » ; 00:11 têtes en mouvement : chat, datencenter, dispoteam, lib (fba68b5b4a) ; 00:17 Revues 07 et 09 FINIES (rapports lus) ; hors périmètre routé : F27/F28 → Revue 50 lib, F29 → Lot C ; F30 (migration serveur) et F31 (rouges de base) → coordinateur ; 00:22 Avenant 12 appliqué : Revues 07 et 09 = wagons seuls ; Revues 11 et 14 (IDLE, 2e tour jamais fait) : fautes redonnées ; aucune « QUESTION AU GROUPE 2 » dans les relevés ; 00:25 Avenant 13 : décisions n° 11-17 relayées (Revues 08, 10, Revue 22 ln) ; POUR WILFRID réduit aux gestes ; 00:29 Revue 16 FINIE → wagon seul a/rev-erfahrung-1111 @a22285d3c6 ; Revue 14 a repris (36eff07cf9) ; Revue 10 a appliqué la décision n° 13

**Tranché (pour information de Wilfrid)** — délégué aux revues le 10.11 23:21-23:24Z, résultat à lire dans leurs rapports (TRANCHÉ) : abschluss 1-3 · abwesenheit D1-D4 · anforderungen D1-D4 (« Gesehen ») · anschlaege D1/D2 · assistent D1/D2 · audit 10/11 · bestaetigung D1/D7 · chat D1-D4 · dateien D6-D8 · datencenter R1/R2 · diagnose drole/E1-E3 · dokumentation n°19 · durchfuehrung D1-D4/⑤/H3 · einsatzsteuerung D1-D4, compteur « Plan senden » · erfahrung D2 · fahrgemeinschaft D1/F2/F4. Résultats : assistent TRANCHÉ (D1 phrase « nicht speichern » corrigée ; D2, reformulation, Verlauf : laissés tels quels — docs/revue-1111/assistent-tranche.md) ; anschlaege TRANCHÉ (D1 toast « N · Bitte erneut lesen », D2 cibles multiples gardées) ; audit TRANCHÉ (REV-7/8/9) ; anforderungen TRANCHÉ (D1 bouton « Gesehen », D3, D4) ; abwesenheit TRANCHÉ (D1-D4) ; abschluss TRANCHÉ (1, 3) ; fahrgemeinschaft TRANCHÉ (F2 une seule pièce « Abgelehnt », F4) ; einsatzsteuerung TRANCHÉ (D1 heure de Berlin 8bde45057c ; D2 cloche groupée, D3 action « funktion », D4 Luftlinie : rien changé ; « Plan senden » 9c3dce40de).

POUR WILFRID : (Avenant 13 : tout est tranché — ne restent que des GESTES : migration prod, interrupteur prod, données)
- INTERRUPTEUR PROD : `read_from["bestaetigung:woche_ablehnung_kommend"]` (livré AUS, 09b9d7d314, runbook docs/schalter/bestaetigung-woche-ablehnung.md) — décision n° 12 : le geste ne touche que les Schichten à venir ; à allumer.
- INTERRUPTEUR PROD : fermeture automatique Tankbeleg/LN après dépôt (décision n° 15 : OUI, livré AUS) — part ln demandée à Revue 22 ln 00:26 ; part kraftstoff (kraftstoff/repository.js:702) : propriétaire à désigner.
- MIGRATION (staging puis prod) : chat D3, fonction serveur 20261111208000-208300 (décision n° 17 : à écrire — demandé à Revue 08 00:25) ; bestaetigung H1/F30 : nouvelle migration pour `mitarbeiter_umbenennen` (state:warueck) — pas encore de fenêtre.
- LECTURE PROD : einsatzsteuerung F12 (décision n° 16 : REPORTÉ ; la requête en lecture seule s'écrit dans le rapport pour A/Wilfrid ; aucune correction n'en dépend).

**Décisions n° 11-17 relayées (00:25)** : n° 11 abschluss — NON, Q15 reste : rien à changer, Revue 01 finie (non réveillée) ; n° 12 bestaetigung — conforme à ce que Revue 07 a livré (AUS) ; n° 13 datencenter R3 — INCHANGÉ, dit à Revue 10 ; n° 14 fahrgemeinschaft F5 — NON, pas de nettoyage des données, l'avenir seulement (déjà l'état de a/rev-fahrgemeinschaft-1111 @ed3652d85e ; Revue 17 non réveillée) ; n° 15 anforderungen D2 — OUI livré AUS : Revue 22 ln prévenue, kraftstoff à désigner ; n° 16 einsatzsteuerung F12 — reporté ; n° 17 chat D3 — à écrire, dit à Revue 08.
QUESTION AU COORDINATEUR : qui possède src/modules/kraftstoff/repository.js:702 (fermeture auto Tankbeleg, n° 15) et F22b (LeitstandAnfragen.jsx:41) ? Je n'ai pas l'id de la fenêtre kraftstoff.

**Fautes hors de tout domaine** : aucune sans propriétaire (F16 et F25 → Lot C ; F16 auditMappe et F23 → Revue 50 lib, confiées par le coordinateur 23:55Z).
**Note** : commits de l'audit chat avec pied collé au titre (pas de force-push).

**Tranché en plus** : bestaetigung D1 (da4ef61aa8, la clé d'envoi contient la réponse), D7 (1562022a46, le motif reste jusqu'à l'enregistrement) ; dateien D6 (montant négatif refusé), D7 (von et bis exigés), D8 (« hors ligne » distingué de « introuvable »).
**Hors périmètre encore à router** : dokumentation → lot paie (P018-1 repository.js:1024, audit n°14-16, lohn.js:113 Büro « 7.5 h ») dès le rapport de Revue 13.
**Archives** : archive_session m'est refusé (permissions) → à faire par l'archiviste : Audit 12 (session_01UVC4SuoSadTHfhLEAdc3F1) maintenant ; Revues 01, 03, 04, 05, 06 après le train 30 ; Revues 15, 17 après accrochage du wagon 2.2.
