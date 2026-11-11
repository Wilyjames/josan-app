# Groupe 2 — Audits/Revues 01-17 — passage 21, 11.11 00:03 UTC

WAGON PRÊT : a/wagon-2-1-1111 @8aa466e7f0 (base candidate 3bd1989c8f) — branches : a/rev-abschluss-1111 @2b7ff66950 · a/rev-abwesenheit-1111 @22fa743fd8 · a/rev-anforderungen-1111 @346aa9ab4c · a/rev-anschlaege-1111 @4d78de216d · a/rev-assistent-1111 @2732fc0b2d · a/rev-audit-1111 @d40361ba84 — migrations : aucune — aucun conflit, aucune exclue, build 0 (133 fichiers), 5447 verts / 1 ROUGE DÉJÀ SUR LA BASE sans le wagon (dokumentation buecher.test.js Ⓒ, routé F26) + 1 eslint audit connu (F22)
Rouges ouverts : 4 (F02, F21, F22a-b, F26 — eslint/bancs existants ; aucun banc *.rouge de parcours dans le groupe) · fautes ouvertes : 22/26

Compte : 34 fenêtres — travaillent 9 · en file (jamais démarrées) 0 · finies 25 · en échec 0 · arrêtées à voir 0

| NN domaine | Audit (id · tête a/mod-…-1111 · état) | Revue (id · tête a/rev-…-1111 · état) | Résumé | Étape donnée |
|---|---|---|---|---|
| 01 abschluss | r2QBS5uQ · f8300f0099 · FINI | XkqYzSMJ · 2b7ff66950 · FINI | A: 6 fautes / R: FINIE 2e tour 23:31 : décisions 1 et 3 TRANCHÉES (14995fd638), P012-3 corrigée, 2953 verts ; 1 point POUR WILFRID | A: ARCHIVÉE (agent relance, ~23:15Z) / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 02 abwesenheit | LuAbeR8B · f1c755b2a2 · FINI | cLx8RrAP · 22fa743fd8 · TRAVAILLE | A: 4 fautes / R: 1er rendu 22fa743fd8 (dans le wagon 2.1) ; retravaille (fautes de parcours), tête poussée 7f257be113 | A: ARCHIVÉE (agent relance, ~23:15Z) / R: finit ses fautes de parcours → sa nouvelle tête ira au wagon 2.3 |
| 03 anforderungen | ZuwyoxpV · 38c46bcf7a · FINI | 1ABXTGQC · 346aa9ab4c · FINI | A: 7 fautes / R: FINIE 2e tour 23:28 : D1-D4 TRANCHÉS (« Gesehen »), eslint 0, 1260 verts | A: ARCHIVÉE 23:18Z / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 04 anschlaege | 2zVYjRjr · 7c532f244c · FINI | zNdn1VsT · 4d78de216d · FINI | A: 11 fautes / R: FINIE 2e tour 23:27 : D1/D2 TRANCHÉS et corrigés, 422 verts | A: ARCHIVÉE 23:18Z / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 05 assistent | ZQmqjcxA · 8163e29b86 · FINI | dUuC44YK · 2732fc0b2d · FINI | A: 10 fautes / R: FINIE 2e tour 23:25 : D1 corrigé, D2 + 2 décisions TRANCHÉES « tel quel », audit 8163e29b86 fusionné, 1181 verts, eslint 0 | A: ARCHIVÉE 23:24Z / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 06 audit | yNhR62na · 32315e12f7 · FINI | WXTd4ezP · d40361ba84 · FINI | A: 6 fautes / R: FINIE 23:27 : 9 corr. (REV-1 haute), 3 décisions TRANCHÉES, audit 32315e12f7 fusionné, build 0 ; reste 1 eslint (hors périmètre, F22) | A: ARCHIVÉE 23:49Z / R: dans le WAGON 2.1 PRÊT ; à archiver quand le coordinateur l'a accroché |
| 07 bestaetigung | m25PKr4N · 7142ed0a47 · FINI | WnnGTULJ · 3f1630482b (en cours) · TRAVAILLE | A: 3 fautes, D3-D6 restent / R: 14 commits ; dernier 23:59 : note hors périmètre (rouges déjà sur la base : carte temps réel, cloche d'échéance des documents, garde SQL de confirmation) — à router dès son rapport | A: ARCHIVÉE (agent relance, ~23:15Z) / R: rapport final attendu → wagon 2.3 |
| 08 chat | vAQ6fB68 · 3369674d20 · FINI | cLN6zS3q · 49c8580e5f (en cours) · TRAVAILLE | A: 8 fautes / R: D1 Schicht minuit corrigé ; D2 banc KV en cours | A: ARCHIVÉE (agent relance, ~23:15Z) / R: fusionne l'audit + fautes + décisions déléguées (démarrage relancé 23:19-23:24) |
| 09 dateien | tMvaRhLh · 0f7db94ca8 · FINI | nWTNez1z · 81cddd571a (en cours) · TRAVAILLE | A: 5 fautes / R: TOURNE : 8 commits, dernier 00:03 « rapport de la revue + faute hors périmètre lib/storage.js (lecture hors ligne) » | A: ARCHIVÉE (agent relance, ~23:15Z) / R: rapport final attendu → wagon 2.3 ; faute storage.js → coordinateur/Revue 50 |
| 10 datencenter | aP5odNhG · 0a71dd393e · FINI | kW5jiHgc · 064b2218bf (en cours) · TRAVAILLE | A: 7 fautes / R: TOURNE : 14 commits, dernier 00:03 (rev-datencenter 5) | A: ARCHIVÉE (agent relance, ~23:15Z) / R: rapport final attendu |
| 11 diagnose-demo | zURTgXYE · a3aa7c4ad6 · FINI | gtKGDoES · 0ca2090220 · FINI | A: 10 fautes, rapport final 22:54 / R: 1er rendu 0ca2090220 (audit a3aa7c4ad6 fusionné) ; 2e tour (F05 + décisions) PAS commencé : machine déconnectée | A: ARCHIVÉE (agent relance, ~23:15Z) / R: 2e tour en attente de machine (message déjà délivré 23:21) |
| 12 dispoteam | LEAdc3F1 · ece60b744a · FINI | D1eb8EEV · 4e107b400b (en cours) · TRAVAILLE | A: rapport final + parcours 017 (P017-1..4 corrigées) 23:47, 1304 verts, eslint 0 / R: TOURNE : 12 commits ; a fusionné a/mod-dispoteam-1111 @ece60b744a (la bonne tête, vérifié par git) | A: À ARCHIVER PAR L’ARCHIVISTE (revue 12 a fusionné ece60b744a ; mon archive_session est refusé par le classeur de permissions) / R: revue en cours ; F21 à corriger |
| 13 dokumentation | kaQSQiMZ · 2375b95921 · FINI | E1Vbygma · e3a6fde42c (en cours) · TRAVAILLE | A: 13 fautes / R: 25 commits, dernier 23:57 (rev-dokumentation 13, Tankbuch/Lohnabzüge) ; F26 en PRIORITÉ (demandé 23:55), pas encore de commit F26 | A: ARCHIVÉE par l'archiviste (~00:00Z) / R: F26 d'abord, puis rapport final |
| 14 durchfuehrung | tFpwwdNi · ff9e77aabb · FINI | GuFzpsDu · dd41394697 · FINI | A: 9 fautes / R: 1er rendu dd41394697 (R1-R4, audit ff9e77aabb fusionné) ; 2e tour (F04 + décisions) PAS commencé : machine déconnectée | A: ARCHIVÉE 23:25Z / R: 2e tour en attente de machine (message déjà délivré 23:21) |
| 15 einsatzsteuerung | CygKi7by · 9fdcba36f1 · FINI | pSZcLvFm · ccd7c89459 · TRAVAILLE | A: 19 fautes / R: FINIE 2e tour ; F03 vérifiée ; WAGON 2.2 poussé a/wagon-2-2-1111 @37f525fa75 à 23:54 (2 fusions, conflit hotfix réglé côté candidate) — bancs/rapport en cours | A: ARCHIVÉE 23:25Z / R: rapport du wagon 2.2 attendu |
| 16 erfahrung | 7tD8HoWg · d4084b4b3d · FINI | J5Z8MWPw · 18fcd1931e (en cours) · TRAVAILLE | A: 6 fautes / R: TOURNE : 8 commits, dernier 00:02 (rev-erfahrung 2, « Archiv laden » hors ligne) | A: ARCHIVÉE par l'archiviste (~00:00Z) / R: rapport final attendu |
| 17 fahrgemeinschaft | TRMPtZ9r · dacc93f599 · FINI | VLp9Tjm7 · ed3652d85e · FINI | A: 9 fautes / R: FINIE 23:47 : audit dacc93f599 fusionné (1 commit corrigé), F06 corrigée, décisions tranchées, 1361 verts, eslint 0 ; F5 POUR WILFRID | A: ARCHIVÉE 23:49Z / R: prête : wagon 2.2 dès 3 branches (ou seule après 00:18) |

## Wagons

- Wagon 2.1 RENDU 23:50 @8aa466e7f0 : REÇU par le coordinateur, part au train 30 (on n'y touche plus). Revues 01, 03, 04, 05, 06 à archiver quand coord/train-ecrans-5 contient 8aa466e7f0 (00:04 : pas encore, train @de4da92466).
- Wagon 2.2 : a/wagon-2-2-1111 @37f525fa75 POUSSÉ 23:54 par Revue 15 (candidate 40056ecd37 + a/rev-fahrgemeinschaft-1111 @ed3652d85e + a/rev-einsatzsteuerung-1111 @ccd7c89459 ; hotfix-0611-rpc-relecture → version de la CANDIDATE) — PAS ENCORE « PRÊT » : j'attends son rapport (bancs, eslint, build).
- Wagon 2.3 à venir : Revues 07, 09, 10, 16 (rapports imminents), 02 (nouvelle tête), 13 après F26.

## Fautes (suivi jusqu'à correction)

| id | trouvée par | faute | envoyée à | état |
|---|---|---|---|---|
| F01 | audit 07 | bestaetigung D3-D6 (hooks.js:156,175 ; repository.js:480,912) | Revue 07 | ENVOYÉE 23:06 |
| F02 | audit 10 | datencenter R4, R5, R6 (eslint __dirname = ROUGE) | Revue 10 | ENVOYÉE 23:06 |
| F03 | audit+revue 15 | einsatzsteuerung R1-R3, logic.js:5232 | Revue 15 | CORRIGÉE (R1/R2 4498d02182, R3 307c1658fa, logic.js:5232 465a5a3790 ; dans a/rev-einsatzsteuerung-1111 @ccd7c89459) |
| F04 | revue 14 | durchfuehrung logic.js:244 NaN ; champ « 7:00 » | Revue 14 (rouverte) | ENVOYÉE 23:06 |
| F05 | revue+audit 11 | diagnose DiagnoseView.jsx:488, :1474, :786 | Revue 11 (rouverte) | ENVOYÉE 23:06 |
| F06 | audit 17 | fahrgemeinschaft : 2 erreurs eslint dans bancs existants = ROUGE | Revue 17 | CORRIGÉE (a/rev-fahrgemeinschaft-1111 @ed3652d85e, eslint 0) |
| F07 | audit 06 | audit : eslint __dirname (banc m8) + NachfassMarke.jsx:24 = ROUGE | Revue 06 | CORRIGÉE 270f6d5e38 pour __dirname ; reste le ré-export → F22 |
| F08 | audit+revue 03 | chat/maKanaele/todoKarten.js:55 (pas de carte erinnerung/dokument_anfordern) | Revue 08 | ENVOYÉE 23:06 |
| F09 | audit 03 | dispoteam/komm/KommTeam.jsx:1090 (toast sans lire 0) | Audit 12 | CORRIGÉE b94ac97bfe (a/mod-dispoteam-1111) |
| F10a-g | audits 16, 15, 07 ; revue 15 | App.jsx :4490 (HAUTE) :11857 :7424 :7745/10963 :11299 :11676 :7643 | Lot C (…ZXtJ) | ENVOYÉE 23:07 |
| F11a-b | audits 14, 02 | zeitbefund abrechnung.js:383,402 ; repository.js:580 | Revue 48 zeitbefund | ENVOYÉE 23:07 |
| F12a-f | audits 11, 14, 02 ; revue 15 | lib : backup.js:819/1811 (HAUTE), :797, :1652 ; geo.js geocode ; format.js:237 ; export/datev.js:155 | Revue 50 lib | ENVOYÉE 23:07 |
| F13 | audit 10 | fuhrpark/tuevNeu.js:29 (date ISO) | Revue 18 fuhrpark | ENVOYÉE 23:07 |
| F14a-c | audit 13 | dokumentation buecher/lohn.js:156,188 ; verwaltung.js ; repository.js:1482 (« lot paie ») | Lot K paie (…HXtkhY) | ENVOYÉE 23:07 |
| F15 | revue 02 | antraege/repository.js:61 (porte check-in en congé sans effet en prod) | Correctifs antraege (créée) | ENVOYÉE 23:07 |
| F16 | audits 06, 04 | styles.js:21197 .qmu-raeume (360 px) ; .linkbtn/.edp-del < 44 px ; data/repositories/auditMappe.js:146,191 (e-mail dans versionen[].von) | Lot C (styles.js : remplacer, 21440 lignes) ; Revue 50 lib (auditMappe.js) | ENVOYÉE 23:55 |
| F17 | audit 16 | erfahrung lageQuellen.js:111 baustellenDerWoche (préalable de F10a) | Revue 16 | ENVOYÉE 23:06 |
| F18 | audit 13 | dokumentation n°17, 18 (sans banc DOM) | Revue 13 | ENVOYÉE 23:06 |
| F19 | revue 05 | lib/assistent/auftragLauf.js:123-128 (ordre « Offen » pour toujours) | Revue 50 lib | ENVOYÉE 23:24 |
| F20 | audit 12 | chat/teamRechte.js still() (H1 moyenne) ; garde ma-chat-sprache-ui.test.jsx:116 (H2) ; gruppenServer.senden « dringend » (H3) | Revue 08 | ENVOYÉE 23:27 |
| F21 | audit 12 | dispoteam : B2/B5/B8/B13 ancienne fenêtre ; banc dispoteam-modern-browser ① rouge une fois sous charge = ROUGE | Revue 12 | ENVOYÉE 23:26 |
| F22a-b | revue 06 | eslint audit (ROUGE) : import de useNachfassRegarde à déplacer — App.jsx:406 ; kraftstoff/LeitstandAnfragen.jsx:41 | Lot C ; Correctifs G3 (kraftstoff) | ENVOYÉE 23:30 |
| F23 | revue 06 | data/repositories/planung.js:193-196 readWeek rend null pour absente ET panne | Revue 50 lib | ENVOYÉE 23:55 |
| F24 | revue 03 | maTeamB1/TeamFuerDich.jsx:43 (bouton « Gesehen » manquant) | Revue 30 mateam | ENVOYÉE 23:31 |
| F25 | audit 12 / parcours 017 | App.jsx openA : le menu dit « Anträge 2 », le rail Team « 1 » (Tausch non comptés) | Lot C | ENVOYÉE 23:55 |
| F26 | wagon 2.1 | ROUGE sur la candidate 3bd1989c8f : dokumentation/__tests__/buecher.test.js Ⓒ (175 885,22 € ≠ 130 830,00 €) | Revue 13 (PRIORITÉ, rouge du train) | ENVOYÉE 23:53, PRIORITÉ rappelée 23:55 : banc daté ou faute de calcul ? |

Fenêtres hors groupe suivies : lotK IDLE · lotC RUNNING · R50-lib RUNNING · R48-zeitbefund IDLE · R18-fuhrpark PENDING

## Pour le coordinateur

**Reprises / créations** : Correctifs antraege créée 23:07 (session_01UVC4Sr1LKzdJjm99ux8FUL, a/corr-antraege-1111) ; Revues 11, 14, 15 rouvertes 23:06 pour leurs restes (F05, F04, F03) ; 23:18-23:24 : démarrage relancé un à un (cause rate_limited vérifiée par env_manager_log) pour Wagon 2.1, Revues 07-10, 12, 13, 16, 17, 11, 14, 15, Correctifs antraege ; 23:21-23:24 : décisions déléguées (Avenant 8) envoyées aux Revues 01-11, 13-17

**Journal** : 23:33 Avenant 11 appliqué : plus de message de démarrage ni de création de fenêtre ; cadence 3 min ; 23:55 RELÈVE du chef 2 (passage 20) : cadence 5 min, suivi par têtes git + get_session ciblé ; 23:55 wagon 2.2 confié à Revue 15 (17 @ed3652d85e puis 15 @ccd7c89459 ; conflit hotfix-0611-rpc-relecture → côté CANDIDATE) ; F16/F25 → Lot C ; F16 auditMappe/F23 → Revue 50 lib ; F26 priorité → Revue 13 ; 00:04 Revues 09, 10, 12, 16 tournent (branches poussées) ; Revue 12 a fusionné ece60b744a ; audits 13 et 16 archivés par l'archiviste ; 00:05 archive_session REFUSÉ au chef 2 (permissions) : les archives du groupe 2 (Audit 12 maintenant ; Revues 01, 03-06 après le train 30) sont à faire par l’archiviste ou le coordinateur

**Tranché (pour information de Wilfrid)** — délégué aux revues le 10.11 23:21-23:24Z, résultat à lire dans leurs rapports (TRANCHÉ) : abschluss 1-3 · abwesenheit D1-D4 · anforderungen D1-D4 (« Gesehen ») · anschlaege D1/D2 · assistent D1/D2 · audit 10/11 · bestaetigung D1/D7 · chat D1-D4 · dateien D6-D8 · datencenter R1/R2 · diagnose drole/E1-E3 · dokumentation n°19 · durchfuehrung D1-D4/⑤/H3 · einsatzsteuerung D1-D4, compteur « Plan senden » · erfahrung D2 · fahrgemeinschaft D1/F2/F4. Résultats : assistent TRANCHÉ (D1 phrase « nicht speichern » corrigée ; D2, reformulation, Verlauf : laissés tels quels — docs/revue-1111/assistent-tranche.md) ; anschlaege TRANCHÉ (D1 toast « N · Bitte erneut lesen », D2 cibles multiples gardées) ; audit TRANCHÉ (REV-7/8/9) ; anforderungen TRANCHÉ (D1 bouton « Gesehen », D3, D4) ; abwesenheit TRANCHÉ (D1-D4) ; abschluss TRANCHÉ (1, 3) ; fahrgemeinschaft TRANCHÉ (F2 une seule pièce « Abgelehnt », F4).

POUR WILFRID : (seulement : droit/visibilité, données, paie, interrupteur ou migration en prod ; livrés derrière interrupteur AUS) :
- bestaetigung D2 : « Ganze Woche abgelehnt/bestätigt » change des Schichten déjà travaillées (heures de paie).
- datencenter R3 : « Pflicht offen / nicht gedeckt » visible de tout profil — voiler = cacher à un profil.
- fahrgemeinschaft F5 : nettoyer les adresses des refus déjà enregistrés (écriture de données).
- einsatzsteuerung F12 : passage en lecture seule sur la prod pour compter les cellules aux clés parasites sakra/gemeldet/bemerkung.
- abschluss : le dépôt doit-il refuser lui aussi le mois courant comme l'écran (reviendrait sur la décision Q15) ?
- anforderungen D2 : fermeture automatique des demandes Tankbeleg/LN après dépôt (kraftstoff/repository.js:702, ln/repository.js:71) — à livrer derrière interrupteur AUS par kraftstoff et ln.
- chat D3 : si une fonction serveur est écrite (20261111208000-208300), sa pose.

**Fautes hors de tout domaine** : aucune sans propriétaire (F16 et F25 → Lot C ; F16 auditMappe et F23 → Revue 50 lib, confiées par le coordinateur 23:55Z).
**Note** : commits de l'audit chat avec pied collé au titre (pas de force-push).
