# GROUPE 1 — Lots A…M + Vidéo — passage 34 — 11.11.2026 00:41:46 UTC — chef 1 (relève)

ROUGE DU TRAIN : (R4) src/__tests__/vt-lns/lohn/vt-lns-lohn-klaerung-freigabe.test.js — 2 tests sur 21 rouges (bloc « ③ Freigabe » : « la Freigabe normale… » l.238 et/ou « un Pflichtdokument retiré BLOQUE la Freigabe — décision 13 » l.267 ; noms exacts demandés au lot K 00:40Z). Rouge DÉJÀ sur la base du lot K 62e78ecc7b (a/paie-1011), rejoué par K dans un arbre à part ; fichier IDENTIQUE entre 62e78ecc7b et coord/train-ecrans-5 (diff vide), dernier commit qui le touche : a90a09111f du 04.11 (LN-ABGLEICH). Cause NON instruite par K. À la lecture : horloge figée (useFakeTimers l.63, setSystemTime 2026-10-01 l.239) → PAS un banc daté évident ; piste : ORAKEL_LOHN.freigabe.* (sperre, dokument) ou dokumentSperre. À jouer au banc du train. 
ROUGE DU TRAIN (vu dans a/train-30-assemblage-1111, commit ca9c91d7b4) : lot L @5ef6cf1730 RETIRÉ du train 30 — il pose un 73e déclencheur sur app_state et le banc hygiene-base c-eventlog ⑤ (lot F : attend 72) devient rouge. ATTENTION : la tête du lot L est 5cfd300766 (pas 5ef6cf1730). Fenêtre L idle/finie, non réveillée (économie) : correction = porter le compte du banc à 73 dans la branche qui fond L, ou réveiller L — AU COORDINATEUR.

ÉTAT VU 00:38Z : Lot C RUNNING (25+ fautes poussées) · Lot H IDLE/WORKING (banc complet « après » en cours, 6 tranches, ~45 min) · Lot J IDLE (sur a/wagon-1-1-1111, consigne 00:44Z en file) · Vidéo IDLE, machine déconnectée (consigne 00:44Z en file)

Compte : vivantes 4 (C, H, J, Vidéo) · travaillent 2 (C, H) · en attente de réveil 2 (J, Vidéo) · finies 10 (A, B, D, E, F, G, K, L, M + I fondu) · archivées ce passage 4 (A, B, E, F) · en échec 0

Rouges ouverts : 2 — R4 (Freigabe, base) · lot L retiré du train 30 (73e déclencheur). R3 FERMÉ (train 29). EN ATTENTE DE MACHINE : Vidéo (travail non poussé).

WAGON PRÊT — chaque lot fini sans rouge est son propre wagon (branche = wagon) : (1) a/lot-e-praesenz-1111 @6104db17cd — aucune migration. (2) a/lot-f-lesen-schnell-1111 @b8b6222a83 — 20261111106000_lot_f_dokumente_ma_seit, 106100_lot_f_datei_kopf, 106200_lot_f_datei_kopf_nachziehen, 106300_lot_f_eigen_lesen_viele_eintraege ; son banc hygiene-base attend 72 déclencheurs sur app_state. (3) a/lot-a-miete-zeilen-1111 @947f3ba2b9 — migrations non relevées par moi (lire son rapport). (4) a/lot-j-geld-sicht-1111 @9f751555d3 — 20261111109000_geld_sicht_rechte, 109100_geld_sicht_schalter. (5) a/lot-l-sicherheit-1111 @5cfd300766 (remplace 5ef6cf1730) — 17 migrations 20261111111000, 111100, 111200, 111300, 111400, 111500, 111600, 111700, 111800, 111900, 111910, 111920, 111930, 111940, 111950, 111960 (se pose AVEC 111950), 111970 + edge admin-accounts (1 ligne) ; 12 interrupteurs AUS. (6) a/lot-m-ma-schnell-1111 @e970f0207c — aucune migration. (7) a/lot-k-paie-reste-1111 @9d7684a035 (tête lue dans son résumé de 00:31, 5 fautes d'audit/revue corrigées ; rapport final NON relu par moi : y vérifier les « 2 tests Freigabe rouges déjà sur la base » = R4) — aucune migration connue ; base a/paie-1011. CHEMIN D'ÉCRITURE, chacun SEUL : (8) a/lot-b-tank-antraege-1111 @c8c1a29204 — 20261111102000_lot_b_ma_eigen_schreiben_je_eintrag ; contient le lot 1 (a/sans-collision-1-1011, 4d7acf8ac5), migration 20261110120000 à poser avant. (9) a/lot-d-feld-merge-1111 @ae368f2b0b — 20261111104000_lot_d_feld_merge_kern, 104100_lot_d_feld_merge_regeln, 104200_lot_d_feld_merge_waechter_neutral. (10) a/lot-g-offline-nummern-1111 @eb8976231b — 20261111107000_lot_g_nummer_ziehen, 107100. PAS ENCORE : C (App.jsx, travaille — se fond APRÈS K, G, E, D ; contient déjà les fusions de G, K, D, E, rev-erfahrung, corr-antraege, rev-navigation, mod-ln, mod-ketten), H (travaille). WAGON GROUPÉ 1.1 : ABANDONNÉ (consigne 00:40Z au lot J ; a/wagon-1-1-1111 n'a jamais été poussé). 

LOT C — faute → hash (a/lot-c-sid-1111 @9452756671, 63 corrections ; pour passer vos fautes App.jsx à CORRIGÉE) : F22a (rev-audit) → 9452756671 · P019-F6 → 85af3ffb6f · C6 (zeitbefund H2) → 0d1d59e99f · P095-Q2 → fbc7b9f6bc · P095-F1 → ca80a9bc2a · P010-3 → 532ac8eebb · P002-7 / P002-9 → 89ecded329 · P078-F3 → 0d421d1ae6 · P079-01 / P079-02 → b0569bdd68 · P073-F5/F6/F7 → 5f85edb699 · P016-F2 / X1 → b7dd5a3429 · C7 / P076-F3 → 9844550263 · F29 (rev-bestaetigung H3) → 3afffa7b50 · P095-F4 → d53555c3dc · P095-F3 / P015-F9 → 9965a220de · P031-F6 → 3470d9a9ae · 050-F2 → 20083c8a36 · C5 (zeitbefund H1) → d84a0ce070 · P031-F5 → f050b81c67 · P020-F10 → f05264767b · P081-1 → d63e61ac0c · P077-1 → 083aa148f1 · P061-2 / P091-4 / P031-F2 → b58cf86fc7 · rapport d'avancement faute par faute (docs/LOT-C-1111/RAPPOR → 1047152a89 · épingles reprises aussi strictes après P005-01 et F10a (sign → 3f4366eedc · F10a (rev-erfahrung H1) → a09e98441c · P005-01 → 7620a12836 · F2 (lot K) → 0d40fd1c94 · fusion lot G + lot K → f29135982c · F3 (lot G) → c62d0430d7 · F5 (lot D) → a6e93ad66f · F4 (lot E) → 610fed736c · groupe 3 n°4 → 635987f8ba · groupe 3 n°6 → 7cdbc3deb1 · groupe 3 n°4 (navigation H1) → dcad5b6565 · groupe 3 n°2 (ketten H-3) → c1ddeae3a5 · groupe 3 n°1 (ketten H-2) → 0926737919 · trois bancs qui épinglaient les anciennes lignes (Lage, S37) → d2a4ee2d95 · P007-4 → 7d2d9266b9 · P005-02 → b3190bf470 · groupe 3 n°10 (rectifié) → 5ca065a926 · P008-1 → 8387ae5d5c · C1 (rectifié) → 0492604c1b · P071-3 → 103f4a6a71 · F10d → ae2a592786 · F10c → 019df82165 · F10b → 4ffc49cf3b · F10e → 3cc02a81f6 · F10g → 8fa5aaafa6 · P008-2 → 8e3b613d8a · P008-1 → 01475f8811 · P011-1 → 76939c4b0e · P011-4 → 7877aa4bcc · P011-3 / P071-4 → 5f187e8ae6 · P011-2 / P071-1 → d335c6b8e4 · groupe 3 n°10 → e98709e1e6 · groupe 3 n°7 → 6e6cd803be · groupe 3 n°5 → e2eadb58df · groupe 3 n°8 → 09bc83c8f8 · C3 → 259968a960 · C2 → 876a72e0be · C1 → edb0579412 · F6 → 459c750eb4 · NON FAITE : F1 (lot K, App.jsx:16438 ausgleichFuer) — renvoyée 00:41Z « derrière interrupteur AUS ».

| Titre | Session | Branche | Tête | État | Résumé | Prochaine étape donnée |
|---|---|---|---|---|---|---|
| Lot A Mietmaterial | 01UVC4Ssp3jvhH243uQQpspe | a/lot-a-miete-zeilen-1111 | 947f3ba2b9 | FINI — ARCHIVÉE 00:40Z | dans a/train-30-assemblage-1111 | — |
| Lot B Tank & Anträge | 01UVC4SrbiZBWJkGtMusergV | a/lot-b-tank-antraege-1111 | c8c1a29204 | FINI — ARCHIVÉE 00:40Z | dans a/train-30-assemblage-1111 ; ses 3 fautes MaC2Antrag.jsx refusées → Revue 25 | — |
| Lot C sid (App.jsx) | 01UVC4Sr5mVCrQ5vEbVtLXtJ | a/lot-c-sid-1111 | voir ligne « LOT C » | TRAVAILLE | file de fautes App.jsx ; rapport docs/LOT-C-1111/RAPPORT.md | 00:41Z : F1 derrière AUS, puis « FINI » dans RAPPORT.md |
| Lot D fusion champ | 01UVC4SrDbXjfihiEWKm6hJm | a/lot-d-feld-merge-1111 | ae368f2b0b | FINI sans rouge — WAGON PRÊT (seul) | pas encore dans le train 30 | archive quand fondu |
| Lot E présence | 01UVC4SswB75Qw7rgsjsZc6L | a/lot-e-praesenz-1111 | 6104db17cd | FINI — ARCHIVÉE 00:40Z | dans a/train-30-assemblage-1111 | — |
| Lot F lectures | 01UVC4SuA71YLzASqaLkJJQK | a/lot-f-lesen-schnell-1111 | b8b6222a83 | FINI — ARCHIVÉE 00:40Z | dans a/train-30-assemblage-1111 ; son banc hygiene-base attend 72 déclencheurs (voir rouge lot L) | — |
| Lot G hors ligne | 01UVC4SrcDokLLkZebU7hSeZ | a/lot-g-offline-nummern-1111 | eb8976231b | FINI sans rouge — WAGON PRÊT (seul) | pas encore dans le train 30 | archive quand fondu |
| Lot H banc rapide | 01UVC4StFBaXN6EPVrfuhGCG | a/lot-h-banc-rapide-1111 | 5bf17a5096 | TRAVAILLE | banc complet « après » en cours (6 tranches) ; n°32 relayé | rien à dire |
| Lot I Sperre | 01UVC4SrTk4uvb2Bft1qu7nP | — | — | FINI (déjà fondu) | — | — |
| Lot J montants | 01UVC4SuBeHL1HVjiCSDfHzk | a/lot-j-geld-sicht-1111 | 9f751555d3 | FINI sans rouge du lot — WAGON PRÊT (sa branche) | wagon 1.1 non rendu, abandonné | 00:40Z : R3 déjà corrigé au train 29, ne pas y toucher ; wagon 1.1 abandonné ; revenir sur sa branche |
| Lot K paie restes | 01UVC4SsAjuzAVjShApXkThY | a/lot-k-paie-reste-1111 | 9d7684a035 | FINI — WAGON PRÊT | rapports 00:28/00:31 lus : 6 fautes corrigées (eac53f2357, 88ef852704, 9d7684a035) ; R4 = rouge ancien ; K 4 (heures 85,81 au CSV/DATEV sans interrupteur) : gardé tel quel (aucun montant ne change) ; `tagen`/`dez` locaux à remplacer par l'import après fusion des branches Dokumentation | 00:40Z : dire si R4 est daté (noms, message, cause) |
| Lot L sécurité | 01UVC4SrrjBY8bJbe82maQbc | a/lot-l-sicherheit-1111 | 5cfd300766 | FINI — RETIRÉ du train 30 à la tête 5ef6cf1730 (73e déclencheur) | voir ROUGE DU TRAIN | au coordinateur |
| Lot M MA rapide | 01UVC4Sqxd7YhcvFkNjmfvdg | a/lot-m-ma-schnell-1111 | e970f0207c | FINI sans rouge — WAGON PRÊT | pas encore dans le train 30 | archive quand fondu |
| Vidéo MA | 01UVC4Su7hAByQ8ps3LLzpUU | a/video-ma-1111 (à créer) | — | NON POUSSÉ (ls-remote a/video-ma-1111 : vide) | video-ma/ (9 chapitres, 23,5 Mo) hors git, seulement dans son conteneur | 00:40Z : « crée a/video-ma-1111, pousse tout ton WIP, donne la tête » |

## Fautes (suivies jusqu'à correction)

| id | trouvée par | domaine | faute | envoyée à | état |
|---|---|---|---|---|---|
| R1, R2 | F, J | banc w4 | bancs w4 rouges sur la base | Lot F | CORRIGÉES 74d92fe328, b8b6222a83 |
| R3 | J | banc de la base | hotfix-0611-rpc-woche / -relecture datés | coordinateur | CORRIGÉE au train 29 (7aedd11d5c, 3bd1989c8f) ; lot J prévenu de ne pas y toucher |
| R4 | K | banc de la base | vt-lns-lohn-klaerung-freigabe.test.js, 2 tests | coordinateur (banc du train) + question au lot K 00:40Z | ROUGE DU TRAIN (en tête) |
| F1 | K | App.jsx | l.16438 sous-vue Lohn-Monat : 630 € au lieu de 750 € (ausgleichFuer) | Lot C | REFUSÉE par C (paie) → RENVOYÉE 00:41Z derrière interrupteur AUS |
| F2 | K | App.jsx | DATEV Lohn-Grundlage sans avertissement Personalnummer | Lot C | CORRIGÉE 0d40fd1c94 |
| F3 | G | App.jsx | double saisie de facture | Lot C | CORRIGÉE c62d0430d7 |
| F4 | E | App.jsx | « bearbeitet gerade » sur les fiches | Lot C | CORRIGÉE 610fed736c |
| F5 | D | App.jsx | refus/avis de fusion non affichés | Lot C | CORRIGÉE a6e93ad66f |
| F6 | C, D, G | src/lib/storage.js | eslint l.437 | Lot C | CORRIGÉE 459c750eb4 |
| F7 | J | Mietmaterial | geld_sicht.material | Lot J | CORRIGÉE b41c851b51 |
| F8, F9, F10 | M, Vidéo | Team MA | frappe lente ; plantage ; écran vide | Lot M | CORRIGÉES 674f37418b, e970f0207c, 3c98dc1e0b |
| F11 | L | sécurité serveur | points du rapport L | Lot L | CORRIGÉE / LIVRÉE AUS (tête 5cfd300766) |
| F12 | D | fusion | gardienne Projekte / Planungsfälle | Lot D | CORRIGÉE 3d206470cb |
| F13 | G | numéros | compteurs restés locaux | Lot G | CORRIGÉE eb8976231b |
| F14 | Vidéo | divers | 28 défauts de Defauts-vus-dans-l-app.md | — | ATTEND la branche a/video-ma-1111 |
| F15 | D | porte du plan (SQL partagé) | pas d'avis à l'autre personne quand le plan fusionne un champ | — | REPORTÉE : demande une colonne geaendert_von, migration neuve, pas de propriétaire |
| F16 | M | Team MA | TeamMaB1.jsx:159 dépendance onMitteilungen inutile (eslint) | Revue 30 mateam (01UVC4StXpSrysHEK8yQfyWz, a/rev-mateam-1111) | ENVOYÉE 00:40Z |
| F17 | L (P082-3, n°20) | suche (client) | src/lib/globalSuche.js:209 Anträge d'autrui | DÉJÀ chez la Revue 50 lib (= F95 du groupe 3, ENVOYÉE 00:26Z, fermer derrière AUS) | ENVOYÉE (par le groupe 3) — NON doublée vers la Revue 26 : la Revue 50 a déjà modifié cette ligne 209 (6d12f72082, `.filter(Boolean)`), une 2e correction dans a/rev-suche-1111 se heurterait à la fusion ; pas encore corrigée à a/rev-lib-1111 @67129d720c |
| F18 | R25 H1 | ma-einreichen | MaC2Antrag.jsx:191 message du montant illisible | Revue 25 (01UVC4SrfzGW4A63Cw5RJqkt) | ENVOYÉE 00:40Z (= F85 du groupe 3) |
| F19 | R25 H2 | ma-einreichen | MaC2Antrag.jsx:192 « Thema » étoilé non exigé | Revue 25 | ENVOYÉE 00:40Z (= F86 du groupe 3 ; à trancher selon sa recommandation) |
| F20 | A25 H4 | ma-einreichen | MaC2Antrag.jsx:46-55 | Revue 25 | ENVOYÉE 00:40Z (= F62 du groupe 3) |

## Pour le coordinateur
- AU GROUPE 3 : la Revue 25 (wagon a/rev-ma-einreichen-1111 @d3b25073a1) a reçu 3 fautes MaC2Antrag.jsx → sa tête va bouger ; la Revue 30 a reçu F16.
- a/train-30-assemblage-1111 n'existe qu'en LOCAL (pas sur origin) : l'ascendance des lots a été vérifiée sur la branche locale. Fondus : A, B, E, F. Pas encore : D, G, J, K, L (retiré), M, C.
- Lot K : après fusion des branches Dokumentation, `tagen`/`dez` locaux de buecher/lohn.js et verwaltung.js à remplacer par l'import (doublon sans danger).
- J : journal entscheidung_vorgeschlagen inscrit le Potenzial dans le Verlauf (hors mission J, sans propriétaire).

### POUR WILFRID (gestes seulement)
- Pose en prod des migrations : B (20261111102000, après 20261110120000) · D (104000, 104100, 104200) · F (106000–106300) · G (107000, 107100) · J (109000, 109100) · L (111000 … 111970, 111960 AVEC 111950).
- Bascules en prod : eigen_eintrag (B) · feld_merge.* (D) · datei_kopf, eigen_lesen_viele (F) · nummern_server, schreib_ohne_lesen, offline_sensibel (G) · geld_sicht.material/vorschuss/potenzial/doku (J) · les 12 interrupteurs du lot L · l'interrupteur F1 du lot C quand il sera livré.

