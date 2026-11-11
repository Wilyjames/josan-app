# Groupe 6 — Parcours 036 à 070 — passage 16 — 23:59Z (chef de relève)
EN TÊTE : P061-1 BLOQUANT (= P031-F1 = P091-1) — src/lib/planMerge.js:418-444 perd spur/zeile/soll — NON CORRIGÉE. Propriétaire UNIQUE depuis la décision du coordinateur (chef 5, 23:43Z) : Revue 50 lib (session_01UVC4SqjSNKFT3VguybshHB, a/rev-lib-1111 ; à 23:56Z elle est encore dans un long tour « .ics UIDs, bancs splitUhrzeit » : planMerge PAS ENCORE COMMENCÉE, les messages attendent la fin de son tour). Revue 15 a lu l'interdit à 23:44Z (« je n'ai jamais touché planMerge.js »). Banc 061 (spur-soll-fusion.rouge.test.js, 5 rouges) + konfliktOrt l.653-663 donnés à la Revue 50 à 23:47Z.
Compte : 3 travaillent (067, 069, 070) / 5 FINIES avec fautes ouvertes (046, 050, 061, 062, 066) / 0 archivée / 0 en échec / 0 reprise / 27 PENDING (036-045, 047-049, 051-060, 063-065, 068 : EN ATTENTE DE MACHINE, relanceur unique).
Rouges ouverts : 33 fautes (062 : 8 · 061 : 5 · 046 : 7 · 050 : 10 · 066 : 3) — 0 CORRIGÉE confirmée par hash ; toutes ont un propriétaire et ont été ENVOYÉES (2 propriétaires encore PENDING : Revues 36, 21 ; Revue 22 démarre ; « Link kopieren » : décision du 05.11, non rouverte).
WAGON PRÊT : aucun (les parcours ne montent pas en wagon).
POUR WILFRID : rien.
Ids : inchangés. Liste bornée : list_sessions limit 35, after_id session_01UVC4SushZN5Njv9gGvr7mR.

| titre | id | branche @tête | état | résumé | prochaine étape |
|---|---|---|---|---|---|
| Parcours 046 | session_01UVC4SuDUQxQdNnxJgKCir7 | a/parcours-046-1111 @23245546 | FINI | 7 fautes (3 MAJEUR), 4 bancs rouges | archiver quand ses 7 fautes sont CORRIGÉES |
| Parcours 061 | session_01UVC4SuxFedoFn3tvoG9Lpb | a/parcours-061-1111 @0d3dba2c | FINI — rapport final RELU 23:37Z | 5 fautes : P061-1 BLOQUANT, P061-2 MAJEUR, P061-5 mineur (banc ajouté), P061-3 et P061-4 mineurs en décision ; 9 rouges voulus, 1 témoin | archiver quand tout est CORRIGÉ |
| Parcours 062 | session_01UVC4SuCSQeJjCHUxS8mZGa | a/parcours-062-1111 @f0c7479fd6 | FINI — rapport final RELU 23:37Z | 8 fautes (4 MAJEUR) ; NEUF : P062-8 (nom en double, ln) ; banc P062-4 = p062-offline-lesen-ohne-wiederholung.rouge.test.js ; 9 rouges voulus, 5 témoins | archiver quand tout est CORRIGÉ |
| Parcours 050 | session_01UVC4SuNNxCFvvnk3zYFBxt | a/parcours-050-1111 @7296ea80af | FINI 23:49Z — rapport lu | 10 fautes (5 MAJEUR : F1, F2, F3, F4, F4b ; 5 mineures F5-F9), 16 rouges voulus, 14 témoins ; F8, F9 tranchées par recommandation ; rien pour Wilfrid | ROUTÉ 23:53Z (6 fenêtres) ; archiver quand tout est CORRIGÉ |
| Parcours 066 | session_01UVC4StU1W7TQz2Y2R21QCR | a/parcours-066-1111 @65db75da | FINI 23:46Z — rapport lu | 3 fautes (F1 MAJEUR Pflicht « nicht gedeckt » pour des pièces valides, F2, F3 mineures), 6 rouges voulus, 5 témoins ; blicke.js:297 tranché par recommandation | ROUTÉ 23:52Z (Revues 10 et 21) ; archiver quand tout est CORRIGÉ |
| Parcours 067 | session_01UVC4SqYz4Wbo4xLZhHUNf8 | a/parcours-067-1111 | TRAVAILLE | F1 notée ; son build enfant échoue sous vitest, lit l'erreur | consignes données 23:36Z |
| Parcours 069 | session_01UVC4Subn6uya4hAuxiYH3M | a/parcours-069-1111 | TRAVAILLE | joue les saisies de Zahlung ; son résumé dit « fixes committed » → rappel 00:00Z : un parcours n'écrit dans aucun fichier existant (revert par commit normal si besoin, à dire au rapport) | consignes données 23:36Z |
| Parcours 070 | session_01UVC4SrR8pNE5bD3BXEbyQA | a/parcours-070-1111 | TRAVAILLE | fautes : rechargement de /verlauf, « Neu laden » vide le cache, Verlauf « 8+ » ; crée sa branche | consignes données 23:36Z |
| Parcours 036-041 | ids d'origine | — | PENDING | message de démarrage du chef précédent (consignes incluses) en file | relanceur unique ; pas de 2e consigne |
| Parcours 042-045, 047-049, 051-060, 063-065, 068 | ids d'origine | — | PENDING | jamais démarrées | à leur démarrage : consignes WIP + avenants 2 et 8, une fois |

## Fautes
| id | trouvée par | domaine | envoyée à | état |
|---|---|---|---|---|
| **P061-1 BLOQUANT** (= P031-F1 = P091-1) planMerge.js:418-444 + konfliktOrt ; P061-2 part lib (src/lib/schichtVollstaendig.js:67, signalement, pas la paie) | 061 | lib | Revue 50 lib (session_01UVC4SqjSNKFT3VguybshHB, TRAVAILLE) | ENVOYÉE 23:47Z avec les deux bancs (planMerge déjà chez elle depuis 23:38Z par le chef 5) — non corrigée |
| P061-5 (styles.js:15058-15059, une ligne pour une), 07:00-07:00 (à trancher, signalement au champ) | 061 | einsatzsteuerung | Revue 15 (session_01UVC4SqX8w5NcjgpSZcLvFm, a/rev-einsatzsteuerung-1111 @859d6ad052 ; IDLE 23:44Z, attend les bancs d'un wagon) | ENVOYÉE 23:38Z ; rectificatif 23:47Z (ne touche ni planMerge.js ni schichtVollstaendig.js) |
| P062-1 MAJEUR, P062-4 part « bouton en cours », P062-6, P062-7, P062-8 (neuf), 2 points à trancher (Ohne LN 2→3 ; zurücknehmen enlève la croix du plan) | 062 | ln | Revue 22 ln (session_01UVC4SsHrXgsTaJMvCSUUvm) | ENVOYÉE 23:19Z ; la fenêtre DÉMARRE à 23:58Z (machine allouée, conteneur connecté) → noms des bancs (P062-1, P062-4, P062-8 neuf) et points à trancher donnés 00:01Z |
| P062-2 MAJEUR, P062-3 MAJEUR, Ist inversé (à trancher) | 062 | zeitbefund | Revue 48 (session_01UVC4SqTuifQ1pmwJZWaVAB, a/rev-zeitbefund-1111 @4e514a5) | RENVOYÉE 23:39Z avec les bancs → PRISE : elle TRAVAILLE à 23:46Z (« ~15 fautes du domaine, logic.js et repository.js ») |
| P062-5 icône 🗑 (Bestaetigen.jsx:83-84) | 062 | components | Revue 49 (session_01UVC4SqVDM92Bwg1bMWeTHw ; travaille sur le wagon 4.1) | ENVOYÉE 23:19Z — pas de réponse lue |
| P061-2 part App.jsx:10231, P061-3 libellé « (zählend) » App.jsx:6352-6353, 046-2 MAJEUR (App.jsx l.4524-4575) | 061, 046 | App.jsx | Lot C (session_01UVC4Sr5mVCrQ5vEbVtLXtJ, TRAVAILLE : « 8 fautes corrigées et poussées, lit le paquet suivant ») | ENVOYÉE 23:26Z / 23:28Z — à confirmer par hash à son rapport |
| 046-3 MAJEUR, 046-4, 046-6, 046-7 part écran, cloche « Dokument angefordert » (à trancher) | 046 | verwaltung | Correctifs verwaltung (session_01UVC4SrAhu7CSRN6AKaWNLd, a/corr-verwaltung-1111) | ENVOYÉE 23:28Z — fenêtre DÉMARRÉE, TRAVAILLE (banc navigateur 11/12) |
| 046-5 « teilweise gedeckt » à 0/N | 046 | pflichten | Revue 36 (session_01UVC4SuKtdBF5iTen2YXchB) | ENVOYÉE 23:28Z — EN ATTENTE DE MACHINE (PENDING) |
| welt.mjs:99-106 lundis faux après le 25.10 sous TZ Berlin | 061, 062 | scripts/r33 (outil de banc) | Lot H (session_01UVC4StFBaXN6EPVrfuhGCG, TRAVAILLE) | ENVOYÉE 23:26Z |
| 046-1 MAJEUR (src/supabase.js l.288/353/1054-1064 + src/lib/kvEigen.js) | 046 | lib / magasin | Revue 50 lib (session_01UVC4SqjSNKFT3VguybshHB, a/rev-lib-1111, TRAVAILLE) | ENVOYÉE 23:38Z (attribution du coordinateur) |
| P062-4 MAJEUR part lectures (src/supabase.js:229/282/571/905, retry postgrest) + storage.js:870, :1704-1705 (pas d'état d'attente ; aussi 046-7) | 062, 046 | lib / magasin | Revue 50 lib | ENVOYÉE 23:38Z |
| 066-F1 MAJEUR (deckungLage.js:67/173), 066-F2 (deckungLage.js:274), blicke.js:297 (TRANCHÉ : même geste) | 066 | datencenter | Revue 10 (session_01UVC4SucDtxWSoUkW5jiHgc ; IDLE, conteneur vivant) | ENVOYÉE 23:52Z |
| 066-F3 (GfCockpit.jsx:337, carte « nicht planbar » sans nom ; banc à réécrire sur le vrai Cockpit) | 066 | koordination | Revue 21 (session_01UVC4SqZJuesxeP936uLSyg) | ENVOYÉE 23:52Z — EN ATTENTE DE MACHINE (elle était PENDING : le message est en file, ce n'est pas un message de démarrage voulu ; désormais je vérifie l'état avant d'écrire) |
| 050-F1 MAJEUR (App.jsx:17774-17776), 050-F2 MAJEUR (App.jsx:3606), 050-F8 (App.jsx:5603, TRANCHÉ) | 050 | App.jsx | Lot C (TRAVAILLE) | ENVOYÉE 23:52Z |
| 050-F4 MAJEUR (src/lib/verlauf.js:1019/1030), 050-F4b MAJEUR (verlaufNutzung.js:74-91), 050-F5 (format.js:243) | 050 | lib | Revue 50 lib (TRAVAILLE) | ENVOYÉE 23:52Z (après planMerge) |
| 050-F3 MAJEUR (PapierkorbAnsicht.jsx:33-34, :109-110) | 050 | papierkorb | Revue 35 (session_01UVC4Stg7mze3MZCRoMbSum, IDLE) | ENVOYÉE 23:53Z |
| 050-F6 (VerlaufView.jsx:397, CSV) | 050 | verlauf | Revue 47 (session_01UVC4Sso2iRGMRscNSWKfnH, IDLE) | ENVOYÉE 23:53Z |
| 050-F7 (smart/Lage.jsx:235, accord du verbe) | 050 | smart | Revue 41 (session_01UVC4SsSFK7RjF8UkXF4jPP, IDLE) | ENVOYÉE 23:53Z |
| 050-F9 = P062-5 (Bestaetigen.jsx:81-84, 🗑) | 050, 062 | components | Revue 49 (TRAVAILLE, wagon 4.1) | ENVOYÉE 23:53Z (2e banc ; attention : rev-components est dans le wagon 4.1 en préparation → à refondre après correction) |
| P061-4 « Link kopieren » (aussi 046, 062) | 061 | navigation | — | DÉCISION du 05.11, non rouverte |

## Pour le coordinateur
- CHANGEMENT DE PROPRIÉTAIRE : P061-1 et la part lib de P061-2 passent de la Revue 15 à la Revue 50 lib (décision « un seul auteur par fichier src/lib »).
- Hors domaine : plus rien sans propriétaire (046-1 et storage/supabase → Revue 50 lib, 23:38Z).
- Précision du rapport final 062 : la cause de P062-4 est surtout dans src/supabase.js (lectures rejouées 3 fois hors ligne, ~36 s sans signe), pas seulement storage.js — les deux ont été donnés à la Revue 50.
- Tranché (information) : rien de confirmé encore — délégués : Revue 48 (Ist inversé → confirmation), Revue 15 (07:00-07:00 signalé au champ), Correctifs verwaltung (cloche), Revue 22 (2 points ln, quand elle tourne).
- Tranché par les parcours (information) : 066 blicke.js:297 même geste local que F1 ; 050-F8 entrée « Papierkorb » dans la loupe seulement si darfPapierkorbLesen ; 050-F9 « ⚠ / ? » au lieu de 🗑.
- Pour le groupe 4 : la faute P062-5 / 050-F9 touche rev-components, qui est dans le wagon 4.1 en préparation.
- Non joué par 050 et 066 (limites du banc, pas des fautes) : lignes du Papierkorb (le double PgRest refuse `alias:daten->>clé`, 400), vraie coupure réseau sous Playwright, horloge simulée.
- Aucune fenêtre créée, aucune archivée. Un message de faute est parti vers une fenêtre PENDING (Revue 21) par erreur d'ordre des vérifications.
