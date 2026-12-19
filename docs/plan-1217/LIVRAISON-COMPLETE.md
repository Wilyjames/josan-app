# LIVRAISON COMPLÈTE — ordre du Chef 19.12 02:20 : « tout ce qui a été programmé (compte 1 ET compte 2) va en prod ; aucune branche oubliée ; toutes les clés allumées après vérification du CSS »

## A. Branches (≥ 2026-12-17) dont un commit n'est NI en prod (cff1236f3d) NI dans l'essai pose n (f07082ce10) — 157
Chaque ligne doit recevoir UN verdict, écrit ici par son propriétaire :
- **LIVRER** → n° POSE-N (sha à fusionner) ;
- **DÉJÀ DEDANS** (contenu identique, autre sha : prouver par `git diff <essai> <branche> -- <fichiers du lot>` vide) ;
- **REMPLACÉE PAR** <branche/sha> ;
- **DOCS/BANC SEUL** (aucun fichier src/ ni supabase/ : livrer aussi s'il s'agit d'un banc ou d'une fiche utile) ;
- **ABANDONNÉE** (raison).
Compte 1 : ROUGES classe toutes les branches non `c2-`. Compte 2 : classe toutes les `c2-` (REPONSES 02:20).

| branche | sha | date | commits hors essai | verdict | par |
|---|---|---|---|---|---|
| reprise/c24-garde-f-1217 | 9d2b630041 | 2026-12-19 | +87 | **LIVRER** 9d2b630041 — à REBASER par C (merge-tree : 21 conflits) ; → **FAIT #151** (c24-garde-f-essai-1219 eb71a1a907) ; code déjà dans l'essai (migration 20261218100000, K8) sauf altWeg1217.js « ma_zu sans repli » + bancs dokumente-schirm-browser, d2-alt-zuordnung ; reste = états C | ROUGES (essai 88ae62f970) |
| reprise/c2-annexe-profils-1219 | 62cfa0e3a4 | 2026-12-19 | +2 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 16 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/dossier-lot6-bestaetigung-1219 | 663f9fb9b4 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (livrer) 663f9fb9b4 — banc lot6-konvergenz-1218 seul, absent de l'essai | ROUGES (essai 88ae62f970) |
| reprise/raccord-rouges-base-n2-1219 | 17037b8945 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (livrer) 17037b8945 — bancs _patchStand.js + zeit.test.js | ROUGES (essai 88ae62f970) |
| reprise/rollen-a35ter-1219 | 4eba6d959b | 2026-12-19 | +4 | **LIVRER** 4eba6d959b (contient rollen-rueck) — bestand seul ; ⚠ classe audit12 LEITUNG_OBEN en empfaenger : COORD a dit « audit12 attend le compte 2 » → à confirmer | ROUGES (essai 88ae62f970) |
| reprise/c2-essai-n-plus-2-1219 | 5efb4134d7 | 2026-12-19 | +225 | **ABANDONNÉE** : essai c2-essai-n-plus arrêté ; correctifs utiles repris (rouges-essai-2 e13d190143, zugang-c1) | C2-A |
| reprise/c2-garde-cycles-1219 | f6aa71ae57 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 3 banc(s), 2 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-index-besoins-1219 | c1c97f0d2a | 2026-12-19 | +690 | **DOCS/BANC SEUL** (9 commit(s) propres hors n : 17 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/rollen-rueck-1219 | 12efe52691 | 2026-12-19 | +1 | **REMPLACÉE PAR** rollen-a35ter-1219 4eba6d959b (ancêtre) | ROUGES (essai 88ae62f970) |
| reprise/c2-allumage-n-final-1219 | fc1acfec47 | 2026-12-19 | +6 | **DOCS/BANC SEUL** (4 commit(s) propres hors n : 4 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-patchs-langsam-1219 | 2afa5af7ce | 2026-12-19 | +7 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 5 banc(s), 39 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/p-liste-1218 | d7b74cd00e | 2026-12-19 | +3 | **DOCS/BANC SEUL** (livrer) d7b74cd00e — bancs liste-h6-appdaten + liste-h6-chromium ; le câblage H6 est dans l'essai | ROUGES (essai 88ae62f970) |
| reprise/planspiel-vorladen-1219 | a6188109a7 | 2026-12-19 | +2 | **LIVRER** a6188109a7 — perf:planspiel_vorladen_1219 (AUS = rien) ; après mz-schnell-n ; générés à refaire | ROUGES (essai 88ae62f970) |
| reprise/c2-patchs-en-chaine-1219 | d22dca66a7 | 2026-12-19 | +2 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 17 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/terrain-namen-1219 | fcff095a6b | 2026-12-19 | +1 | **DOCS/BANC SEUL** fcff095a6b — rapport + captures APP-REELLE-NAMEN (docs/plan-1217) | ROUGES (essai 88ae62f970) |
| reprise/c2-sicht-ma-pglite-1219 | 77aec727b6 | 2026-12-19 | +2 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 2 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-preuves-registre-n-1219 | 0b50836aed | 2026-12-19 | +160 | **DOCS/BANC SEUL** (3 commit(s) propres hors n : 1 banc(s), 6 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c-fermeture-2-1219 | f8f5873a46 | 2026-12-19 | +1 | **LIVRER** 4c66524113 — fix:v2_fermeture_1219 (AUS) ; après c-fermeture-1219 ; fichenIndex à refaire | ROUGES (essai 88ae62f970) |
| reprise/c2-essai-m-sql-1219 | 07534f63b8 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 7 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-patchs-en-chaine-m-1219 | 3ab7c0b25e | 2026-12-19 | +2 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 5 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-audit12-gf-1219 | 9430a45e28 | 2026-12-19 | +1 | **DÉJÀ DEDANS** : 9430a45e28 est ancêtre de n 436faa2846 | C2-A |
| reprise/vitesse4-1218 | f88185738d | 2026-12-19 | +6 | **DOCS/BANC SEUL** f88185738d — MESURE-VITESSE4 + messen.mjs (banc de mesure) ; le préchargement 1218 est RETIRÉ (814d53a893), remplacé par planspiel-vorladen-1219 | ROUGES (essai 88ae62f970) |
| reprise/raccord-c2-patchs-js-1218 | d106956b1c | 2026-12-19 | +4 | **DOCS/BANC SEUL** d106956b1c — état V2-RACCORD seul | ROUGES (essai 88ae62f970) |
| reprise/planspiel3-visuel-1219 | 5b0091f716 | 2026-12-19 | +1 | **DOCS/BANC SEUL** 5b0091f716 — audit visuel 390 (captures, befunde) + script | ROUGES (essai 88ae62f970) |
| reprise/c2-rouges-poses-pures-1219 | 2d4293adfa | 2026-12-19 | +2 | **LIVRER** 2d4293adfa — useC2Quellen.js sans ligne ajoutée (s'applique sur n, dist identique) ; + patchs rpp-01…04 (INDEX) | C2 I116 |
| reprise/c2-zugang-cle-n-1219 | c269a4e2a3 | 2026-12-19 | +1 | **LIVRER** c269a4e2a3 — correctif seul sur n : cibles 2.75rem derrière concept:v2_zugang_1219 (8 fichiers src v2, 1 absent de n : zugang.js) ; remplace c2-stil-cle 7a572aadc0 | C2 I116 |
| reprise/c2-bancs-uniques-1219 | d6e8e83f61 | 2026-12-19 | +159 | **DOCS/BANC SEUL** (10 commit(s) propres hors n : 5 banc(s), 8 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-sicht-ma-n-1219 | b781c1299d | 2026-12-19 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 1 banc(s), 2 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/planspiel2-wenn-390-1219 | c9992ec3b3 | 2026-12-19 | +1 | **LIVRER** c9992ec3b3 — lesen/wasWaere.js + banc wenn-browser (capture du Chef 390) ; planspiel.gen.js à refaire → **FAIT** : PROD 02:28 (pose-1219-wenn, POSE-N-LISTE ligne PROD 02:28) | ROUGES (essai 88ae62f970) |
| reprise/c2-rouges-essai-2-1219 | e13d190143 | 2026-12-19 | +205 | **LIVRER** e13d190143 seul — ziel/voreinstellung.js (s'applique sur n) ; le reste de la branche = essai arrêté · **contre-vérif C2-B** : e13d190143 = même diff que c2-seul-ziel-haus 51f661bda0 : livrer une seule fois — §0.ter (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-relecture-vague6-1219 | e319c59dc6 | 2026-12-19 | +168 | **DOCS/BANC SEUL** (3 commit(s) propres hors n : 5 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-rueckweg-fiches-1219 | 642784811d | 2026-12-19 | +2 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 16 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c-fermeture-1219 | 9e12f6dad0 | 2026-12-19 | +1 | **LIVRER** 9e12f6dad0 — commentaire seul (ressourcen/kalender.js:11) | ROUGES (essai 88ae62f970) |
| reprise/c2-appelants-a-1219 | 9534a7b60c | 2026-12-19 | +1 | **LIVRER** 9534a7b60c — gedaechtnis/rahmenLeser.js (neuf, s'applique) + patch aa-01 (INDEX) | C2-A |
| reprise/c2-codiert-getestet-1219 | 51d65fb3bb | 2026-12-19 | +5 | **DOCS/BANC SEUL** (5 commit(s) propres hors n : 5 banc(s), 6 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c-fichen-2-1219 | ceb89c8169 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (livrer) ceb89c8169 — 6 fiches docs/schalter (4 absentes, 2 à fusionner à la main) | ROUGES (essai 88ae62f970) |
| reprise/c2-recette-pose-n-1219 | 4985ee2517 | 2026-12-19 | +4 | **DOCS/BANC SEUL** (3 commit(s) propres hors n : 2 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-sens-essai-n-1219 | 16a26fc6fb | 2026-12-19 | +149 | **LIVRER** 8af77792f2 (pilot/plan.js : 4 clés au plan) — conflit sur n, à rebaser ; reste = bases de bancs (DOCS/BANC) + patchs de-1…4 (INDEX) · **contre-vérif C2-B** : aussi 5bfcb903e3 (neuBewertung168.js, p3Messung.js) ; 97cf805a8b désormais dans n — §0.bis (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-corrige-delta-n-1219 | a463b2d3c3 | 2026-12-19 | +142 | **LIVRER** 7db8f52805 + a463b2d3c3 (D-2/D-3 zwilling graph/reel/kontinuitaet, audit12) — 5 fichiers sur 9 absents de n : DÉPEND de c2-integration ; fiche alarm-vorrang = doublon I94 (n°114), ne pas poser rf-02 | C2-A |
| reprise/c2-a-partiels-1219 | 3d62f89aca | 2026-12-19 | +4 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 4 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/rollen-a35bis-1218 | d83bebe6a0 | 2026-12-19 | +1 | **REMPLACÉE PAR** rollen-a35ter-1219 4eba6d959b (même bestand, après correctif GF) | ROUGES (essai 88ae62f970) |
| reprise/mz-schnell-n-1219 | 1629017257 | 2026-12-19 | +2 | **LIVRER** 1629017257 — perf:mz_schnell_1218 (AUS = dist identique) ; générés à refaire | ROUGES (essai 88ae62f970) |
| reprise/c-maquette-zeit-1219 | ab454ab2a9 | 2026-12-19 | +1 | **REMPLACÉE PAR** jsonAlsModul de RACCORD dans _chromium.js (essai, l.66-75) | ROUGES (essai 88ae62f970) |
| reprise/c2-f44-variante-l-1219 | cb26896356 | 2026-12-19 | +6 | **DOCS/BANC SEUL** (3 commit(s) propres hors n : 9 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-recette-n-plus-1219 | 40b1b73db8 | 2026-12-19 | +140 | **ABANDONNÉE** : recette de l'essai essai-n-plus (arrêté) — DOCS seul | C2 I116 |
| reprise/c2-integration-1219 | 16d58517dd | 2026-12-19 | +165 | **LIVRER** 16d58517dd — prérequis dn-00 (POSE-N-DELTA-C2) : porte ~45 lots c2 dont le code manque à n (zwilling/graph.js, inverse/reelWelt.js, kanal/zweiTabs.js, auditreste, pilot/branche.js…) ; ses 3 commits propres = outil final.mjs + INTEGRATION-FINAL.md ; fusion à refaire sur n (merge-tree) | C2-A |
| reprise/c2-a-ids-1219 | e8cab19fcc | 2026-12-19 | +766 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 1 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-403-relance-n2-1219 | 258c99bea4 | 2026-12-19 | +161 | **LIVRER** 258c99bea4 seul — gedaechtnis/voreinstellung.js (s'applique sur n) ; reste = scan 403 (DOCS) | C2-A |
| reprise/c2-patch-bloquant-m-1219 | d1805cee7b | 2026-12-19 | +3 | **DOCS/BANC SEUL** (3 commit(s) propres hors n : 5 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/v2-modell-1218 | 2e0c67c347 | 2026-12-19 | +24 | **DOCS/BANC SEUL** 2e0c67c347 — état V2 seul | ROUGES (essai 88ae62f970) |
| reprise/v2-recette-an-c1-1218 | ccae6f0f9f | 2026-12-19 | +5 | **DOCS/BANC SEUL** ccae6f0f9f — outil de recette scripts/recette-an-c1-1218 (WIP) | ROUGES (essai 88ae62f970) |
| reprise/c2-signalplan-cles-1219 | 1ef4e0853e | 2026-12-19 | +157 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2 I116 |
| reprise/c2-essai-n-plus-1219 | 830bb310fd | 2026-12-19 | +155 | **ABANDONNÉE** : essai c2-essai-n-plus arrêté (C1 ne prend que des branches « correctif seul ») ; ses lots partent par c2-integration + correctifs | C2-A |
| reprise/c2-relecture-delta-n-1219 | 2e03e0c140 | 2026-12-19 | +140 | **ABANDONNÉE** : relecture de l'essai (dn-d1 NE PAS POSER) — DOCS/BANC seul | C2 I116 |
| reprise/c2-zugang-c1-1219 | c6ed9a0a3b | 2026-12-19 | +7 | **LIVRER** c6ed9a0a3b (3 commits c6ed9a0a3b b663d4fc7a 3f90aad9e1 : ZUGANG-C1 sans ligne dans Teile.jsx, ZugangC1Stil.jsx absent de n) — avec la résolution stil-cle/fusion-zugang-c1-resolution.diff ; conflit sur n : à rebaser · **contre-vérif C2-B** : aussi 2d20470384 df2bd606d5 (ZugangC1Stil.jsx absent de n, base de c6ed9a0a3b) — §0.bis (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/mz-schnell-1218 | 0d63f6b580 | 2026-12-19 | +3 | **REMPLACÉE PAR** mz-schnell-n-1219 1629017257 (même lot, sur la pose n) | ROUGES (essai 88ae62f970) |
| reprise/c2-paie-jsx-1219 | 907ad3d40c | 2026-12-19 | +100 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 2 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°31 20c064e1ea 7d58ed45e4 — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-bancs-paie-coupe-1219 | 0124fb722e | 2026-12-19 | +123 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2-A |
| reprise/c2-lots-perdus-1219 | f3a584675a | 2026-12-19 | +688 | **DOCS/BANC SEUL** (5 commit(s) propres hors n : 17 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/terrain-app-reelle-1218 | 9d80f12be3 | 2026-12-19 | +1 | **DOCS/BANC SEUL** 9d80f12be3 — rapport + captures app réelle Verwaltung | ROUGES (essai 88ae62f970) |
| reprise/c2-reprise-profil-double-1219 | e6cbdb62ce | 2026-12-19 | +128 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) · **contre-vérif C2-B** : DÉJÀ DEDANS (e6cbdb62ce, même patch-id dans n) (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-einmal-pur-1219 | fc5adecbc5 | 2026-12-19 | +122 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2-A |
| reprise/c2-reprise-mutation-bancs-1219 | c66cbd69e7 | 2026-12-19 | +129 | **REMPLACÉE PAR** c2-integration-1219 @16d58517dd (c66cbd69e7 = fusion sans fichier de 09c96b00c3, contenue dans integration) | C2 I116 |
| reprise/v2-mz-ba1-garde-1218 | 88ff55f7b8 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (livrer) 88ff55f7b8 — banc mz-ba1-datum-1218 | ROUGES (essai 88ae62f970) |
| reprise/planspiel2-abdeckung-haeuser-1218 | d64fed23ef | 2026-12-19 | +1 | **DOCS/BANC SEUL** d64fed23ef — rapport + script innen-abdeckung | ROUGES (essai 88ae62f970) |
| reprise/c2-garde-hotes-1219 | 86f64c17fd | 2026-12-19 | +121 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2-A |
| reprise/rouges-1218 | 6ecd55ec88 | 2026-12-19 | +21 | **DOCS/BANC SEUL** a2229323c4 — état ROUGES seul | ROUGES (essai 88ae62f970) |
| reprise/c2-prod-l-chaine-1219 | f6f35ce866 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 2 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-preuves-lignes-1219 | 7e1f4c007c | 2026-12-19 | +117 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2 I116 |
| reprise/c2-fiches-pose-n-1219 | b447f18723 | 2026-12-19 | +3 | **DOCS/BANC SEUL** (3 commit(s) propres hors n : 10 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-zwei-tabs-c1-1219 | cf6c788c13 | 2026-12-19 | +2 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 6 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-solveur-reprise-1219 | 5a385863f5 | 2026-12-19 | +126 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) · **contre-vérif C2-B** : cherry-pick lots n°6 b233e7a9f3, n°11 059a6eb9b8, n°18 3e1f7fa80c f305dd718c, n°36 5a385863f5 — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-mutation-bancs-1219 | 09c96b00c3 | 2026-12-19 | +96 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2 I116 |
| reprise/c2-maquette-1219 | e0241b4161 | 2026-12-19 | +1 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2 I116 |
| reprise/c2-ecran-choix-1219 | a12d5ca8f6 | 2026-12-19 | +2 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 3 fichier(s) src | C2-A |
| reprise/c2-rouges-pose-n-1219 | 85864e4dd9 | 2026-12-19 | +12 | **LIVRER** dddd250cef (ressourcen/rueckkehr.js, s'applique) + 882827996b, 85864e4dd9 (bancs) — rc-21 de l'INDEX = doublon · **contre-vérif C2-B** : aussi 293dc7cde2 1b0bcb74f4 (pilot/plan.js) 8642a057a3 73c87d6e8e 1e0ce3c49a ; pas 267d11c030/49f4fda782 — §0.bis (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-rouges-base-1219 | aaa9e835d5 | 2026-12-19 | +84 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) · **contre-vérif C2-B** : cherry-pick lot n°26 sauf 7e1546c436 (→ zugang-cle-n) et 99c5fc88e2 (dans n) ; zyklus.js : garder n — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-raccords-c1-1219 | 9c68d4e0bc | 2026-12-19 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 8 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-stil-cle-1219 | 3c916207e1 | 2026-12-19 | +2 | **REMPLACÉE PAR** c2-zugang-cle-n-1219 c269a4e2a3 (même report de 7e1546c436, refait sur n à 02:54) | C2 I116 |
| reprise/c2-audit-revue-1219 | 3d5b0e770f | 2026-12-19 | +96 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2-A |
| reprise/c2-patchs-sql-1219 | 9e19230f4c | 2026-12-19 | +3 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 10 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-patchs-pose-n-1219 | e038b136e6 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 5 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-r10-503600-1219 | e5598fdc15 | 2026-12-19 | +90 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 2 banc(s)) | C2 I116 |
| reprise/c2-patchs-js-1219 | 9822f93cfb | 2026-12-19 | +5 | **DOCS/BANC SEUL** (5 commit(s) propres hors n : 21 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-banc-croise-1219 | 43cd2fc7c9 | 2026-12-19 | +95 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 6 fichier(s) src | C2-A |
| reprise/c2-allumage-pose-n-1219 | 4131c4860a | 2026-12-19 | +2 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 6 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-controle-pose-n-1219 | ef7fd5e623 | 2026-12-19 | +564 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 2 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-patch-nurselbst-1219 | a69aaedfac | 2026-12-19 | +3 | **DOCS/BANC SEUL** (3 commit(s) propres hors n : 13 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/pose-m-rollen-1218 | c7874cccb6 | 2026-12-19 | +1 | **REMPLACÉE PAR** la classification de la pose n (bestand de l'essai : 7 Stellen restantes, toutes attribuées) ; son code = renommage SICHTEN_* (commentaires) seul | ROUGES (essai 88ae62f970) |
| reprise/c2-relecture-pose-m-final-1219 | f43681aa06 | 2026-12-19 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 2 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-relecture-sql-c2-1219 | c7795625ac | 2026-12-19 | +88 | **LIVRER** via c2-integration-1219 @16d58517dd ; + c7795625ac (rollback 20261219503600 : 3 lignes, s'applique sur n) · **contre-vérif C2-B** : cherry-pick lot n°27 c7795625ac — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-manifeste-v2-1219 | 2cbe0c2900 | 2026-12-19 | +2 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 4 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-langue-patches-1219 | d032535807 | 2026-12-19 | +2 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 6 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/pose-m-rollen-mz-1218 | 45481e7282 | 2026-12-19 | +1 | **REMPLACÉE PAR** la classification de la pose n (bestand de l'essai) | ROUGES (essai 88ae62f970) |
| reprise/c2-langsam-c1-1219 | a585afb311 | 2026-12-19 | +4 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 4 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-zyklus-pur-1219 | 3e786ffbc1 | 2026-12-19 | +60 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 3 fichier(s) src · **contre-vérif C2-B** : integration non fusionnée : cherry-pick lot n°25 3e786ffbc1 seul ; 60c23b18fe déjà résolu dans n (c2-seul-zyklus-couche) — §0.ter (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-403-c2-1219 | 7d1e2cfca2 | 2026-12-19 | +41 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2-A |
| reprise/c2-relecture-c2-ecrans-1219 | cb443739d7 | 2026-12-19 | +52 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 8 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°24 (10 commits ; 388ddb76b5 déjà dans n) — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-relecture-c2-ecrans-ba1-1219 | 80dcd56a6f | 2026-12-19 | +5 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 1 fichier(s) src · **contre-vérif C2-B** : REMPLACÉE PAR #145b c2-seul-audit-10-4 (dans n) — §0.ter (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-audit-10-4-1219 | 4ba33dd918 | 2026-12-19 | +4 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 1 fichier(s) src | C2-A |
| reprise/c2-sicht-ma-c2-1219 | 6360975adf | 2026-12-19 | +39 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2 I116 |
| reprise/c2-relecture-c2-moteurs-1219 | 2714651643 | 2026-12-19 | +45 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 2 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°23 ede8720085 3e122dca24 — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-petits-correctifs-1219 | b7684880d0 | 2026-12-19 | +43 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 3 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-fristen-fragil-1219 | a6f77b358c | 2026-12-19 | +5 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2-A |
| reprise/c2-zwei-tabs-c2-1219 | 3ad87d1cc7 | 2026-12-19 | +33 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 3 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°20 3ad87d1cc7 (+ 2 commits d'intégration) — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-montages-1219 | b64f7bc5ef | 2026-12-19 | +1 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 1 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°4 b64f7bc5ef — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-allumage-ordre-1219 | a1276853ce | 2026-12-19 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 5 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-pilot-p3-1219 | cc7e048099 | 2026-12-18 | +41 | **LIVRER** cc7e048099 — critère P3 (pilot/branche.js, p3Messung.js, PilotBranche.jsx : 3/4 absents de n) : DÉPEND de c2-integration ; 0f8d32e736 = WIP vide | C2 I116 |
| reprise/quellen-null-2-1218 | fcea52f8a2 | 2026-12-18 | +1 | **DOCS/BANC SEUL** fcea52f8a2 — audit null-statt-0 + script | ROUGES (essai 88ae62f970) |
| reprise/c2-relecture-pose-n-1219 | 0697a99276 | 2026-12-18 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 5 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-relecture-migrations-m-1219 | 92e63d7935 | 2026-12-18 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 1 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-abwaegung-rang-1219 | 77bbaba382 | 2026-12-18 | +6 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 7 fichier(s) src | C2-A |
| reprise/c2-bestaetigung-verantwortlich-1219 | ed3e45d052 | 2026-12-18 | +3 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 6 fichier(s) src | C2-A |
| reprise/c2-recette-an-1219 | a256184cca | 2026-12-18 | +39 | **DÉJÀ DEDANS** (code) : V2ZeitBand.jsx, zeit/audit13.js, zeit/genau.js identiques à n 436faa2846 ; restent 6 bancs (zeit.test, banc chromium clés c2 AN) → DOCS/BANC, à livrer avec c2-integration | C2 I116 |
| reprise/c2-relecture-c1-pose-m-1219 | 339e7515dd | 2026-12-18 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 2 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-kontinuitaet-experte-1219 | 552a36ae5a | 2026-12-18 | +3 | **LIVRER** f4e5968ca5 — retour par l'adresse (Kontinuitaet.jsx, kontinuitaet.js absents de n) : DÉPEND de c2-integration ; conflit sur n | C2-A |
| reprise/c2-ziel-haus-1219 | 596e2e2bd6 | 2026-12-18 | +11 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 10 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°19 596e2e2bd6 — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-pilot-validierung-1219 | e70ee156d4 | 2026-12-18 | +4 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 1 doc(s)/patch(s)/outil(s)) · **contre-vérif C2-B** : ABANDONNÉE (interrompu, doublon de B K1 550000) (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-relecture-c1-pose-l-1219 | 5bc46b40ed | 2026-12-18 | +1 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 2 banc(s), 1 doc(s)/patch(s)/outil(s)) | C2 I116 |
| reprise/c2-livraison-1219 | 6d358f42dd | 2026-12-18 | +3 | **DOCS/BANC SEUL** (3 commit(s) propres hors n : 3 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-pilot-branche-1219 | 00d2f3c3b2 | 2026-12-18 | +3 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 3 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°10 00d2f3c3b2 — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-zwilling-graphe-1219 | 982d547d1b | 2026-12-18 | +3 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 6 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°12 982d547d1b (après n°8) — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-inverse-reel-1219 | 221143c4ed | 2026-12-18 | +4 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 8 fichier(s) src | C2-A |
| reprise/c2-besoins-1219 | 6416bc0060 | 2026-12-18 | +2 | **DOCS/BANC SEUL** (2 commit(s) propres hors n : 19 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-audit-reste-1219 | 6fc8265c8a | 2026-12-18 | +1 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 8 fichier(s) src | C2-A |
| reprise/c2-paie-garde-1219 | 855d623a5d | 2026-12-18 | +1 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) | C2 I116 |
| reprise/c2-langue-1219 | 6697356a37 | 2026-12-18 | +1 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 2 fichier(s) src | C2-A |
| reprise/planspiel3-e8-1218 | 57c2dc7242 | 2026-12-18 | +1 | **DOCS/BANC SEUL** (livrer) 57c2dc7242 — 1 ligne de banc (diagnose-register-projektion-lecteurs), à fusionner à la main | ROUGES (essai 88ae62f970) |
| reprise/c2-zwilling-reel-1219 | ba42524cac | 2026-12-18 | +2 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 6 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°8 ba42524cac — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-getestet-1219 | 2bd66f277b | 2026-12-18 | +2 | **DOCS/BANC SEUL** (1 commit(s) propres hors n : 1 doc(s)/patch(s)/outil(s)) | C2-A |
| reprise/c2-solveur-schnell-1219 | 059a6eb9b8 | 2026-12-18 | +3 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 3 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°11 059a6eb9b8 (après n°6) — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-solveur-1219 | fb0329a48d | 2026-12-18 | +6 | **LIVRER** via c2-integration-1219 @16d58517dd (branche ancêtre, contenue) ; 4 fichier(s) src · **contre-vérif C2-B** : cherry-pick lot n°18 3e1f7fa80c f305dd718c — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/c2-perf-1219 | b233e7a9f3 | 2026-12-18 | +1 | **LIVRER** via c2-integration-1219 @16d58517dd — attention : b233e7a9f3 est un WIP (« non livré »), remplacé par c2-solveur-schnell/solveur dans integration · **contre-vérif C2-B** : cherry-pick lot n°6 b233e7a9f3 (base de solveur-schnell) — §0 (compte2/C2-B-CONTRE-VERIF.md) | C2 I116 · relu C2-B |
| reprise/v2-raccord-ma-recette-1218 | 70b925367d | 2026-12-18 | +3 | **DOCS/BANC SEUL** 70b925367d — scripts recette staging MA + banc à sec | ROUGES (essai 88ae62f970) |
| reprise/v2-einstellung-1218 | 1d5cce59b4 | 2026-12-18 | +12 | **DOCS/BANC SEUL** 1d5cce59b4 — EINSTELLUNG-1218 (relevé + SQL proposés, non appliqués) | ROUGES (essai 88ae62f970) |
| reprise/v2-mz-d1-1218 | 04a67f68d9 | 2026-12-18 | +5 | **DOCS/BANC SEUL** 04a67f68d9 — dissection d1 (json) | ROUGES (essai 88ae62f970) |
| reprise/b-garde-paie-k-1218 | a4703a3771 | 2026-12-18 | +1 | **DOCS/BANC SEUL** a4703a3771 — état B seul | ROUGES (essai 88ae62f970) |
| reprise/b-garde-paie-1218 | e27ce30743 | 2026-12-18 | +1 | **REMPLACÉE PAR** 5eab72425d (correctif gardes paie, fusionné pose k 84201a787f) | ROUGES (essai 88ae62f970) |
| reprise/b59-pont-netz-1218 | 78f8a7c2f6 | 2026-12-18 | +12 | **REMPLACÉE PAR** 0a800931b5 (LOT 57-59 rebasés, en prod cff1236f3d) | ROUGES (essai 88ae62f970) |
| reprise/b58-pont-plan-1218 | ef63301812 | 2026-12-18 | +10 | **REMPLACÉE PAR** 0a800931b5 (LOT 57-59 rebasés, en prod) | ROUGES (essai 88ae62f970) |
| reprise/v2-warum-1218 | 16b3b8ec31 | 2026-12-18 | +6 | **LIVRER** 16b3b8ec31 — Lot C « Warum? » (concept:v2_ecran_warum_1218 AUS) : warum/hooks.jsx et sa fiche absents de l'essai ; à REBASER par V2 (merge-tree : 20 conflits) → **TROU** : pas de n° POSE-N (seulement ligne « À REBASER ») | ROUGES (essai 88ae62f970) |
| reprise/planspiel-live-1218 | 5e22ba214a | 2026-12-18 | +9 | **REMPLACÉE PAR** 83edf66206 (essai : « deux idées reprises de l'E2 de la fenêtre V2, 9b5543aced non fusionné ») ; puls.js et sa fiche sont dans l'essai | ROUGES (essai 88ae62f970) |
| reprise/b57-pont-res-1218 | 71a7763f27 | 2026-12-18 | +5 | **REMPLACÉE PAR** 0a800931b5 (LOT 57-59 rebasés, en prod) | ROUGES (essai 88ae62f970) |
| reprise/etude-v2-3-1218 | d52687b809 | 2026-12-18 | +168 | **DOCS/BANC SEUL** d52687b809 — étude (docs/plan-1217/etude-v2) ; ⚠ porte des copies anciennes de PLAN/INVENTAIRE/états : ne prendre que etude-v2/ | ROUGES (essai 88ae62f970) |
| reprise/etude-v2-2-1218 | ea861c1ee8 | 2026-12-18 | +170 | **DOCS/BANC SEUL** ea861c1ee8 — étude ; même réserve (etude-v2/ seul) | ROUGES (essai 88ae62f970) |
| reprise/etude-v2-1-1218 | 71cf612f39 | 2026-12-18 | +168 | **DOCS/BANC SEUL** 71cf612f39 — étude ; même réserve (etude-v2/ seul) | ROUGES (essai 88ae62f970) |
| reprise/c8-k7-trous-1217 | ac83da2c3f | 2026-12-18 | +11 | **DÉJÀ DEDANS** — l'import C8 K8 de netzVorschlaege.js est dans l'essai (l.26, même ligne) ; le reste = états V2 | ROUGES (essai 88ae62f970) |
| reprise/v2-raccord-l7-1218 | b4d6821fb0 | 2026-12-18 | +3 | **REMPLACÉE PAR** e499356938 (LOT 7 rebasé, dans l'essai) | ROUGES (essai 88ae62f970) |
| reprise/v2-raccord-l6-1218 | ee056bbba6 | 2026-12-18 | +1 | **REMPLACÉE PAR** fb1ecd8c34 (LOT 6 rebasé, dans l'essai) | ROUGES (essai 88ae62f970) |
| reprise/b53-auto-max-nachzug-1217 | edbfe25f8d | 2026-12-18 | +1 | **DOCS/BANC SEUL** edbfe25f8d — état B seul | ROUGES (essai 88ae62f970) |
| reprise/c25-hotfix-antraege-css-1217 | e6cc2de1ff | 2026-12-17 | +2 | **DOCS/BANC SEUL** e6cc2de1ff — état C seul | ROUGES (essai 88ae62f970) |
| reprise/c8-k6-signale-katalog-1217 | 788825034c | 2026-12-17 | +5 | **DÉJÀ DEDANS** (K6 = 451553c4ff dans l'essai) ; sa part K5 suit la ligne c8-k5 | ROUGES (essai 88ae62f970) |
| reprise/c8-k5-tb-lohn-1217 | 9bccc1724d | 2026-12-17 | +2 | **ABANDONNÉE** — décision COORD (état V2.md l.21 : « variante Lohn par delta 201700 — NON fusionnée ») ; migration 20261217201700 ni en prod ni dans l'essai ⚠ à reconfirmer vu l'ordre « tout en prod » | ROUGES (essai 88ae62f970) |
| reprise/hotfix-mein-zwilling-1217 | 2a76e1a9ce | 2026-12-17 | +1 | **DÉJÀ DEDANS** — patch présent dans l'essai (git apply -R propre) | ROUGES (essai 88ae62f970) |
| reprise/c9-v2-1217 | d346e47ce4 | 2026-12-17 | +2 | **DOCS/BANC SEUL** (livrer) d346e47ce4 — le correctif est dans l'essai ; restent C8.md + banc kein-freies-identifiant | ROUGES (essai 88ae62f970) |
| reprise/planspiel-korrektur-1216 | de39631b80 | 2026-12-17 | +2 | **LIVRER** 10b1daca95 (A5 planspiel:spiegel_1217, AUS) — absent de l'essai (SESSION-A.md : « A5 attend B4 ») ; à REBASER par PLANSPIEL (merge-tree : 9 conflits) → **TROU** : pas de n° POSE-N (seulement ligne « À REBASER ») | ROUGES (essai 88ae62f970) |
| reprise/recup-historique-1217 | b2c1fb1b57 | 2026-12-17 | +5 | **DOCS/BANC SEUL** b2c1fb1b57 — extraction d'historique (docs) | ROUGES (essai 88ae62f970) |

### A-bis. Croisement §A (ROUGES) × POSE-N-LISTE — 19.12 02:53Z
Verdicts LIVRER / DOCS-BANC (livrer) de ROUGES → n° : c-fermeture #124 · c-fermeture-2 #119 · mz-schnell-n #93 · planspiel-vorladen #134 · planspiel2-wenn-390 FAIT (prod 02:28) · rollen-a35ter #115 · c24-garde-f FAIT #151 · dossier-lot6 #116 · raccord-rouges-base-n2 #118 · p-liste #19/#132 · v2-mz-ba1-garde #66/#125 · c9-v2 #126 · c-fichen-2 #95 · planspiel3-e8 #127.
**TROUS** : v2-warum-1218 16b3b8ec31 (V2, à rebaser) ; planspiel-korrektur-1216 10b1daca95 (PLANSPIEL, à rebaser) — aucun n°.

### A-ter. Branches reprise/* poussées depuis 02:20Z absentes de §A (for-each-ref, essai 5b7489ad20)
| Branche | sha | Dans l'essai ? | Verdict |
|---|---|---|---|
| reprise/c-d5-rouges-1219 | 93edc60ba5 | non (1 commit) | **DOCS SEUL (livrer)** — docs/ablaeufe d5/d5bis + KATALOG/VERNETZUNG régénérés par script ; **TROU** (pas de n°) |
| reprise/v2-visuel-1219 | 44379aae8a | non (2 commits, WIP) | **EN COURS (V2)** — CSS .v2e-chip/.v2e-kopie sous concept:v2_echte_daten_1217 ; banc v2stil-echt 6/6 ; **TROU** (pas de n°, à numéroter quand PRÊT) |
| reprise/planspiel-vorladen-2-1219 | 508a056517 | non (1 commit sur #134 1a8e72b93c) | **LIVRER après #134** — perf:planspiel_vorladen_1219 (AUS), banc 17/17 ; **TROU** (pas de n°) |
| reprise/terrain-a4-exklusiv-1219 | f704c70f91 | non (1 commit, WIP) | **EN COURS (TERRAIN)** — migration delta 20261219510000 + inverse, fix:exklusiv_ressource_1219 AUS, NACH, PGlite 9/9 ; **TROU** (pas de n°) |
| reprise/terrain-am-datum-1219 | ffc01dad39 | non | LIVRER — **#153** |
| reprise/planspiel2-innen-ablauf-titel-1219 | 8067cb0c6d | non | LIVRER — **#138** |
| reprise/pose-1219-hotfix2 | f22cf06dc2 | non | INFRA COORD (prod c9992ec3b3 + #138 + #153) |
| reprise/c24-garde-f-essai-1219 | eb71a1a907 | oui | FAIT #151 |
| reprise/mz-schnell-an-1219 | a5000eea21 | oui | FAIT #150 |
| reprise/c-registre-read-from-1219 | dd4ff9a32e | oui | FAIT #152 |
| reprise/mz-baenke-basis-1219 | 56f43a687a | oui | FAIT #136 |
| reprise/c-quellenband-a61-1219 | 196bffae7b | oui | FAIT #137 |
| reprise/motif-mz-bancs-1219 | 89aec5766a | oui | FAIT #133 |
| reprise/raccord-buero-listen-1219 | a96ee906bb | oui | FAIT #131 |
| reprise/quellen-a61-n-1219, quellen-a15-hosts-1219 | 1eac85cb73, 4af95a1f8d | oui | FAIT #130 |
| reprise/planspiel-v2-1218 | d7ee63beb5 | oui | FAIT #129 |
| reprise/dossier-a63-garde-1219 | df327dbc57 | oui | FAIT #128 |
| reprise/terrain-a59-bestaetigung-1219 | 5e374b0ee9 | oui | FAIT #122 |
| reprise/quellen-a61-1219 | ff1328994c | oui | REMPLACÉE par #130 (contenue) |
| reprise/plan-1217, pose-1218-n-essai | — | — | INFRA (bus / essai) |
| reprise/zeit-audit13-widerspruch-1219 | 575491ec67 | non (base essai 940486de62) | **LIVRER** — banc zeit-audit13 : widerspruchLage.js déclaré importeur nommé, 10/10 UTC+Berlin ; PRÊT 19.12 ~03:27Z, n° à donner |
| reprise/z1-farbe-regler-1219 | c769b68155 | non | **LIVRER** — voir §A-z1, PRÊT 03:22Z, n° à donner |

c2-* (compte 2) sans verdict ni n° (ni compte2/*, ni POSE-N-LISTE) : **c2-langsam-geteilt-1219 724f9fd7c7**, **c2-seul-signal-eintraege-1219 983c63cddf**.


### A-quater. Verdicts COMPTE 2 — c2-* SANS-VERDICT de oublis.sh (PROD=d6362d262f) — 2026-12-19 03:05Z
| Branche | sha | Verdict C2 |
|---|---|---|
| reprise/c2-seul-audit-10-4-1219b | 102cf1cfe6 | **LIVRER (#145)** — prendre **102cf1cfe6** (= 4cf7d4cb31 + 20f47e88bd fichenIndex + 102cf1cfe6 schalterManifest, régénérés par leurs scripts ; --pruefen étaient rouges avec 4cf7d4cb31 seul). Remplace bbe613d570 |
| reprise/c2-seul-reinheit-paie-1219 | f1c4cd3d3d | **REMPLACÉE PAR** c2-seul-reinheit-paie-1219b ff3983e6c1 (#146, même contenu, 1 commit sur la tête) |
| reprise/c2-seul-banc-rang-1219 | 66c782d146 | **DÉJÀ DANS #163** (rang 7b4ab60d2a contient son cherry-pick -x) |
| reprise/c2-seul-ziel-haus-1219 | 51f661bda0 | **LIVRER** (PRÊT 02:xx inscrit) — candidat POSE-N, à numéroter |
| reprise/c2-seul-einmal-1219 | d4a4da78dc | **LIVRER** (PRÊT inscrit) — candidat POSE-N, à numéroter |
| reprise/c2-sicht-ma-delta-1219 | 35f811d2b2 | **DOCS-BANC (livrer)** — preuve 0 fuite MA ; aucun code d'app |
| reprise/c2-seul-preuves-n-1219 | b8e7897129 | **DOCS-BANC (livrer)** — tests-c2 utc/berlin mesurés sur la tête (registre) |
| reprise/c2-patchs-c1-defauts-1219 | 0800c4e915 | **DOCS (patch #166 defauts-c1/01-paie-code-casse)** |
| reprise/c2-besoins-rouges-tete-1219 | 2d2841c7e3 | **DOCS (patchs #166 rouges-tete/01-02)** |
| reprise/c2-rouges-n2-neufs-1219 | 31288db696 | **DOCS (patchs rouges-n2-neufs/01-02 ; 02 = migration 20261219506300, décision C1)** — à numéroter |
| reprise/c2-besoins-audit-final-1219 | 636453fdb2 | **DOCS (patchs audit-final 01-02, #149)** ; 03-04 EN COURS (I120b) |
| reprise/c2-audit-final-reste-1219 | eb48733dba | **DOCS SEUL** (rapport 228 lignes ; ses patchs = #149) |
| reprise/c2-saut-m-vers-n-1219 | 68b2b68a71 | **DOCS (saut-m-n 01-02, #166 → COORD à la pose n en prod)** |
| reprise/c2-union-nach-n-1219 | cbe9a0827d | **DOCS SEUL** (union NACH vide : rien à poser) |
| reprise/c2-essai-n-plus-3-1219 | 5314efe237 | **ABANDONNÉE (essai à 11 fusions, preuve seulement)** — remplacé par les correctifs seuls ; train propre = c2-train-essai-1219 (I129, EN COURS) |
| reprise/c2-langsam-geteilt-1219 | 724f9fd7c7 | **EN COURS (I104b)** |
| reprise/c2-seul-allumage-simulation-1219 | 812a569584 | **DOCS-BANC (livrer)** — outil + banc d'allumage (39/39) ; EN COURS (I133 ajoute le profil MA) |
| reprise/c2-seul-zeitband-1219, a06-6, rang, signal-eintraege, fiches-reste | 940368998b, 502ebd7a4f, 7b4ab60d2a, 983c63cddf, 43dace724e | **LIVRER #162, #161, #163, #164, #165** |

### A-z1. z1/* SANS-VERDICT (40, relevé oublis-1219-0305) — ROUGES, essai 5b7489ad20
> **Précédence (COORD 04:10Z)** : pour z1/c-reste-1213, z1/rouge-t6-1213 et z1/autopilot-1214, le verdict qui vaut est celui de V2-RACCORD, « DOCS/BANC SEUL → LIVRER », POSE-N #172 (reprise/raccord-z1-docs-bancs-1219 @80fd4872af ; l'assertion « Noch keine Stellschraube » de c-reste y est retirée, seul GLIED_PARAMETER 2..7 est gardé, 14/14) ; les lignes ROUGES ci-dessous pour ces trois branches sont remplacées.
Méthode : contenu, pas sha. « x % » = part des lignes de code ajoutées (src/, supabase/, scripts/, ≥ 4 caractères) entre la base commune et la pointe qui sont présentes dans le fichier de même chemin de l'essai ; le reste est vérifié à la main (fichiers réécrits plus tard, renommés, régénérés). Toutes les migrations et tous les inverses ajoutés par ces 40 branches sont dans l'essai. Fichiers de paie : jamais ouverts.

| Branche | sha | cherry | Verdict |
|---|---|---|---|
| z1/fusion-fixes-1213 | d165ea7a2c | 0 | **DÉJÀ DEDANS** (patch identique) |
| z1/zwilling-regler-1213 | d8c913aa18 | 0 | **DÉJÀ DEDANS** (patch identique) |
| z1/farbe-regler-1213 | d57cd0d68d | 1 | **LIVRER** → reprise/z1-farbe-regler-1219 **c769b68155** (PRÊT : farbe-premium 5/5, AUS à l'octet de l'essai ; 47 bancs voisins verts en UTC et Berlin sauf 4 rouges/skip préexistants sur l'essai nu ; build factice rc 0, 167 assets, 0 hôte) (zwilling:farbe_premium_1213 AUS ; seule branche z1 dont le code manque dans l'essai) |
| z1/hotfix-profil-1213 | ec988eae09 | 1 | **DÉJÀ DEDANS** (99 % ; migration 20261213740200 présente) |
| z1/rouge-t4-1213 | 8a3073f603 | 1 | **REMPLACÉE** : le seul commit régénère les empreintes et fixtures du 13.12 ; elles ont été régénérées depuis dans l'essai (bancs verts) |
| z1/670100-skomm-1213 | 140e8825ee | 2 | **REMPLACÉE par 8da42b476e** (N1 : l'inverse de 670100 rend le corps de 423130) ; migration 670100 identique dans l'essai |
| z1/auto-verw-1214 | 7a79dfa53c | 2 | **DÉJÀ DEDANS** : le patch travail/AUTO-VERW/konto-ohne-akte-1214 est appliqué (kontoOhneAkte1214.js, bancs, fiche) ; le reste est une passation |
| z1/d1-premium-zwilling-1213 | 1a9750644d | 2 | **DÉJÀ DEDANS** (85 % ; LeitstandPremium et modell réécrits depuis, fichier épinglé) |
| z1/j3-josan-1213 | 332dbdfa57 | 2 | **DÉJÀ DEDANS** (99 %) |
| z1/porte2-1213 | cf7c52ae07 | 2 | **ABANDONNÉE** : rapport de porte du 13.12 seul, aucun code |
| z1/porte3-1213 | 0680c280b0 | 2 | **DÉJÀ DEDANS** (93 % ; HOTFIX PROD 19:05 présent ; « Josan ne lit plus » est suivi de son revert, effet nul) ; le rapport n'est pas livré |
| z1/rouge-t2-1213 | 3099c31255 | 2 | **DÉJÀ DEDANS** (95 %) |
| z1/auto-ln-1214 | 172712fb05 | 3 | **ABANDONNÉE** : passation seule (travail/), aucun code |
| z1/q10-sombre-1213 | 3dfdb4655d | 3 | **DÉJÀ DEDANS** (98 %) |
| z1/auto-plan-1214 | 3f9c4faae0 | 4 | **ABANDONNÉE** : captures seules, 0 ligne de code |
| z1/porte4-1213 | 433f0ab683 | 4 | **ABANDONNÉE** : rapport seul |
| z1/auto-komm-1214 | 2fb598d7c2 | 5 | **DÉJÀ DEDANS** : lesbarErledigt1215.js (version plus récente) et ses 2 bancs sont dans l'essai ; le reste est passation et captures |
| z1/auto-terrain-1214 | a8ca4d1a9f | 5 | **DÉJÀ DEDANS** : les 5 patches travail/AUTO-TERRAIN (faden-premium, regler-messung, verhalten-rest, wirkung-datum, wirkung-worte) sont appliqués, tous leurs fichiers sont dans l'essai |
| z1/porte-1213 | 8a9e76e097 | 5 | **ABANDONNÉE** : 5 rapports de porte, aucun code |
| z1/rouge-t7-1213 | 0f9a68cd2d | 5 | **DÉJÀ DEDANS** (98 % ; migration 20261213731000) |
| z1/auto-res-1214 | f112004615 | 6 | **ABANDONNÉE** : passation seule |
| z1/hf-texte-1214 | 98ac09877c | 6 | **ABANDONNÉE** : textes de comparaison (travail/HF-TEXTE/cache) et captures, aucun code |
| z1/f2b-leitstand-1213 | 47474d41f8 | 7 | **DÉJÀ DEDANS** (93 % ; migration 20261213700000 ; simulator réécrit par HF3/Q10) |
| z1/f5b-module-1213 | 998e962042 | 7 | **DÉJÀ DEDANS** (98 % du code ; les docs LAUF-4 générées ont été régénérées depuis) |
| z1/n2-ecrans-1213 | 8388635a6d | 13 | **DÉJÀ DEDANS** (99 %) |
| z1/zwilling-fusion-1213 | de9d4201ee | 14 | **DÉJÀ DEDANS** (92 % ; AUTO-GELD 08e54cc163 est un ancêtre de l'essai, la carte a été retravaillée depuis ; hotfixes 120800/120900 et Abdeckung présents) ; le cache HF-TEXTE n'est pas livré |
| z1/rouge-t1-1213 | 9624a01aaa | 18 | **DÉJÀ DEDANS** (89 % ; bancs n1 renommés reseau-n1-* ; ancres et kontrolle régénérées depuis) |
| z1/autopilot-1214 | 222fdc730b | 19 | **DÉJÀ DEDANS** pour le code (migrations 20261214120800/120900/121000/121100 et inverses) ; le reste est **ABANDONNÉ** : banc de capture autopilot-echt et scripts lenteur/1214 de mesure en lecture seule = outillage du 14.12, pas de code de l'app |
| z1/n4-730000-hauptprofil-1213 | 28b545d0c4 | 19 | **DÉJÀ DEDANS** (98 %) |
| z1/n4-modules-1213 | 39f406be68 | 19 | **DÉJÀ DEDANS** (98 %) |
| z1/dok-fix-1214 | 512d848162 | 24 | **DÉJÀ DEDANS** (95 % ; migration 20261214100000 présente) |
| z1/rouge-t3-1213 | 7ab5e05102 | 25 | **DÉJÀ DEDANS** (97 %) |
| z1/n3-circuits-1213 | 2aa179978e | 37 | **DÉJÀ DEDANS** (99 %) |
| z1/hf1-searchpath-1213 | 5913c07b92 | 39 | **DÉJÀ DEDANS** (96 % hors fichiers de paie, non ouverts) |
| z1/hotfix-kette-1213 | 22bb0a23ff | 42 | **DÉJÀ DEDANS** (96 % hors fichiers de paie, non ouverts) |
| z1/lohn-pruefung-155-1213 | 0ba64d75d7 | 42 | **ABANDONNÉE** : paie (INTERDIT CHEF), non ouverte |
| z1/mesure-1213 | fdb377ca99 | 50 | **DÉJÀ DEDANS** (97 %) |
| z1/rouge-t6-1213 | 65687028f7 | 63 | **DÉJÀ DEDANS** (99 %) |
| z1/hotfix-regler-1213 | ae8ecc5887 | 66 | **DÉJÀ DEDANS** (98 %) |
| z1/c-reste-1213 | 7da7a0a6fd | 209 | **REMPLACÉE** : la seule différence de code corrige une assertion R1 de concept-reste-1213-rest, mais le texte attendu (« Noch keine Stellschraube… ») n'existe plus (Glieder rebâtis, F2b) ; le banc de l'essai est vert 14/14 en UTC et Berlin |

### A-z1-raccord · z1/* d'oublis-1219-0305.txt — 2e moitié (≥ 13 commits), verdicts V2-RACCORD (19.12, essai 8069744458)
Méthode : `git merge-tree` de la branche dans l'essai, puis, fichier par fichier, chaque ligne ajoutée par la branche cherchée dans
l'essai (`git show 8069744458:<fichier>`) ; une ligne absente n'est « manquante » que si l'essai n'a pas réécrit l'endroit (historique lu).
Livraison des restes : **reprise/raccord-z1-docs-bancs-1219 @80fd4872af** (docs + bancs seuls, 0 fichier produit ; bancs 14/14 et 16/16 UTC+Berlin).

| branche | sha | verdict | preuve |
|---|---|---|---|
| z1/n2-ecrans-1213 | 8388635a6d | DÉJÀ DEDANS | produit entier dans l'essai (fusion d1de7ae28d via zwilling-fusion) ; restent 7 lignes de 5 bancs épinglés sur d'anciennes bases App (_patchStand, app-kopplung, erfassungs-stand…), réépinglés depuis → remplacées |
| z1/zwilling-fusion-1213 | de9d4201ee | REMPLACÉE PAR 7a52ece985 | seul reste produit : le pont Lexoffice « Vor dem Senden prüfen » (lexofficeVorschau1214, GeldAutopilotKarte), retiré sur ordre de la propriétaire (7a52ece985, banc auto-geld-1214 qui l'interdit) ; le reste = travail/HF-TEXTE (caches), passations |
| z1/rouge-t1-1213 | 9624a01aaa | DÉJÀ DEDANS | bancs n1 présents renommés reseau-n1-* ; ReglerReste réécrit (HF4 0987965c89, cycles) ; « h » → « Std. » (HF-TEXTE) |
| z1/autopilot-1214 | 222fdc730b | DÉJÀ DEDANS + DOCS/BANC SEUL → LIVRER | produit dedans (migration 20261214121000 corrigée ensuite : 0fac45ebcf) ; banc autopilot-echt-1214 (16/16), script lenteur lage-messung, 6 requêtes POSE3 → raccord-z1-docs-bancs-1219 |
| z1/n4-730000-hauptprofil-1213 | 28b545d0c4 | REMPLACÉE | material_klassement_1213 retirée au profit de zwilling:q3_konzept_1213 ; PlanungsPanel/MaterialVerfolgung réécrits depuis |
| z1/n4-modules-1213 | 39f406be68 | REMPLACÉE | idem n4-730000 (mêmes 54 fichiers) |
| z1/dok-fix-1214 | 512d848162 | DÉJÀ DEDANS | ancêtre de dok/projektdoku-1214 0b8693e6a6, squashée dans l'essai (4f8773cc18) : ProjektDokumentation.jsx de l'essai = 0b8693e6a6 à l'octet ; garde TRUNCATE et « Std. » présentes |
| z1/rouge-t3-1213 | 7ab5e05102 | DÉJÀ DEDANS | 2963/14932 lignes « absentes » = Regler réécrit (LeitstandPremium épinglé, quellenText, q2/q6), « h » → « Std. » |
| z1/n3-circuits-1213 | 2aa179978e | DÉJÀ DEDANS | 92/10307 : TempoKarte monté (Leitstand l.343/349), useEngpassMelden déplacé (KetteResteKarte), « h » → « Std. » |
| z1/hf1-searchpath-1213 | 5913c07b92 | REMPLACÉE | manifest-abweichungen régénéré ; punktBuchen retiré exprès (3e96a10fe5) ; CSS déplacé, « Std. » |
| z1/hotfix-kette-1213 | 22bb0a23ff | REMPLACÉE | idem hf1-searchpath (même socle) |
| z1/mesure-1213 | fdb377ca99 | REMPLACÉE | idem (MESURE ligne 124 : une seule source Notation, 3e96a10fe5) |
| z1/rouge-t6-1213 | 65687028f7 | DOCS/BANC SEUL → LIVRER | produit dedans ; q7-securite-1213.md complet (Q7ao/Q7ap ; la version de l'essai y est entière) → raccord-z1-docs-bancs-1219 |
| z1/hotfix-regler-1213 | ae8ecc5887 | DÉJÀ DEDANS | seul écart : fichenIndex.json (généré) |
| z1/c-reste-1213 | 7da7a0a6fd | DOCS/BANC SEUL → LIVRER | 5 rapports Z1 + c-reste-1213.md ; correction R1 du banc concept-reste (assertion « aucun paramètre » fausse → GLIED_PARAMETER 2..7) → raccord-z1-docs-bancs-1219 |
| z1/lohn-pruefung-155-1213 | 0ba64d75d7 | ABANDONNÉE | paie : non ouverte (ordre COORD) |


### A-quinquies. Verdicts COMPTE 2 — c2-* poussées depuis 03:06Z (oublis.sh PROD=d6362d262f) — 2026-12-19 03:23Z
| Branche | sha | Verdict C2 |
|---|---|---|
| reprise/c2-seul-warum-liste-karte-1219 | ae0b1acbc7 | **LIVRER** — contient zugang-cle-n (83371b0b44 = c269a4e2a3) + banc liste-karte ; warum-dossier-aus 4/4 ; POSE-N candidat |
| reprise/c2-seul-epingles-1219 | 63cd7c2ead | **LIVRER** (banc seul) — montages-c2 ④, 41 compléments nommés ; POSE-N candidat (relecture C1) |
| reprise/c2-seul-ma-optionen-maxalter-1219 | ac14b73ca9 | **RETENUE / REMPLACÉE PAR** ma-optionen-1219b + patch besoins/maxalter-band (maxalter-band-1219.test.js est en v2/anschluss = zone interdite) — EN COURS I107 |
| reprise/c2-seul-appelants-a-1219b | e30ef5b986 | **LIVRER** (remplace 9534a7b60c) + besoins/appelants-a/01 ; POSE-N candidat |
| reprise/c2-seul-403-relance-n2-1219b | 5c6445887d | **LIVRER** (remplace 258c99bea4) ; POSE-N candidat |
| reprise/c2-seul-nach-vollstaendig-1219 | 7d164d1d18 | **LIVRER** (banc seul) + besoins/nach-tete/01 ou 01b ; POSE-N candidat |
| reprise/c2-train-essai-1219 | cc32ec37b4 | **DOCS/ESSAI — NE PAS POSER** (train jetable de preuve, I129 EN COURS) |
| reprise/c2-int-maquette-1219 | aba8f1ac7f | **LIVRER** (integration découpée, I138) — verif C2 : 0 interdit, keine-paie seul zweiterStand ; POSE-N candidat |
| reprise/c2-int-paie-garde-1219 | 8933ca7705 | **LIVRER** (integration découpée, I138 ; garde paie, aucun chemin paie ouvert) — verif C2 : 0 interdit ; 1 rouge réel de n (3 bancs C1 importent lib/woche.js) → BESOIN propriétaires ; POSE-N candidat |
| reprise/c2-int-audit-revue-1219 | bc1a56ab21 | **LIVRER** (integration découpée, I138) — verif C2 en cours |
| reprise/c2-int-signalplan-cles-1219 | f56f15ce98 | **LIVRER APRÈS** audit-reste, banc-croise, fristen-fragil, perf, ziel-haus, zugang, zwei-tabs-c2, zwilling-graphe, zwilling-reel (96/116 seul) — EN COURS I136/I138b |
| reprise/c2-int-mutation-bancs-1219 | 19e4b79c04 | **LIVRER APRÈS** c2-int-403-c2 (hunk zwilling-403-c2 non pris) — verif C2 en cours |
| reprise/c2-int-einmal-pur-1219 | d01a9746c8 | **LIVRER** (empilée sur mutation-bancs) — verif C2 en cours |
| reprise/c2-int-bancs-paie-coupe-1219 | ef2659d5cc | **LIVRER** (empilée sur einmal-pur) — verif C2 en cours |
| reprise/c2-int-audit-reste-1219 | bbb7ff732e | **LIVRER** (integration découpée, I136) — verif C2 en cours |
| reprise/c2-int-langue-1219 | 9b2f94d255 | **LIVRER** (integration découpée, I136) — verif C2 en cours |
| reprise/c2-seul-rouges-pose-n-1219b | dfab360023 | **EN COURS (I140)** |
| reprise/c2-rahmen-importeur-1219 | de3b7d3f55 | **REMPLACÉE PAR** c2-seul-rahmen-audit08-1219 438332cb79 |
| reprise/c2-seul-pglite-berlin-1219 | 490972f2b7 | **EN COURS (I131)** — heure d'été PGlite |
| reprise/c2-rouges-tete-2-1219 | 6642f95cc1 | **EN COURS (I128)** |

### A-anciennes · reprise/* 12–16.12 + m3/dok/ultra/coord SANS-VERDICT (oublis-1219-0305) — V2-RACCORD, essai 82b71f3272
Méthode : `git merge-tree` dans l'essai, puis chaque ligne ajoutée cherchée dans l'essai (historique lu pour les absentes).
Livraison des restes (docs et outils, 0 fichier produit) : **reprise/raccord-anciens-docs-1219 @765d260e4b**.

| branche | sha | verdict | preuve |
|---|---|---|---|
| reprise/planspiel-maquette-1215 | b9ff2007fb | REMPLACÉE PAR f147038c51 | les sources dont app-bauen a besoin sont rapatriées (gen identique à l'octet) ; le reste = l'atelier de la maquette (inventaire, réglages einstellungen-1..3, html publié, prod-patches, audits, ~100 000 lignes), non livré, la branche en reste l'archive |
| reprise/l-1215 | c78e47779d | DÉJÀ DEDANS | migrations 121000/121100 dans l'essai ; restent 12 lignes de listes de bancs, mises à jour depuis |
| reprise/tel-premium-t1-1215 · reprise/telefon-premium-t1-1215 | 8033465226 | DÉJÀ DEDANS | 1 ligne (sha) du rapport T1 |
| reprise/tel-premium-t2-1215 · reprise/telefon-premium-t2-1215 | 16c6df195a | DÉJÀ DEDANS | 1 ligne (sha) du rapport T2 |
| reprise/tel-premium-t3-1215 | 857a1ae4bb | REMPLACÉE PAR 7f393936dd | hotfix:lv_huelle_gemessen_1215 refait sur la prod (reprise/hotfix-lv-huelle-1216, bancs lv-huelle-1216) |
| reprise/telefon-premium-lv-1215 | 1f141b8929 | REMPLACÉE PAR 7f393936dd | idem |
| reprise/planspiel-contrat-1215 | b09d041c6e | DOCS SEUL → LIVRER | INTEGRATION, SOURCES, konzept 1–5 → raccord-anciens-docs-1219 |
| reprise/planspiel-o7-fiche-1215 | d0c0d5edb8 | DOCS SEUL → LIVRER | rapport O7 complété (banc H1 6/6) |
| reprise/planspiel-o11-pruefung-1215 | e231256c28 | DOCS SEUL → LIVRER | rapport O11 |
| reprise/fix-vitesse-2-1216 | b1f1d5748e | DOCS SEUL → LIVRER | note d'arrêt du lot (rien fait) |
| reprise/pose-1216-c | 02bb76aa1f | DÉJÀ DEDANS | seuls écarts : fichenIndex/schalterManifest (générés) |
| reprise/hotfix-planspiel-reiter-1216 | 61ed12d12d | DOCS SEUL → LIVRER | fin du RAPPORT design-1216 (la version de l'essai y est entière) |
| reprise/fix-audits-1216 | f95b760a51 | DOCS SEUL → LIVRER | 5 missions FIX-* (docs/fix-1216) |
| reprise/lecture-integrale-1216 | a68592c0bf | DÉJÀ DEDANS | 0 écart |
| reprise/sync-autre-compte | 5cc2fc4817 | DOCS SEUL → LIVRER | docs/sync/SYNC-AUTRE-COMPTE.md |
| m3/ln-alt-entwuerfe-archiv-1212 | 9e5b163b71 | LIVRER (outil de données) | option --auch-mit-vorgeschichte, fusion propre avec la version de l'essai ; banc 11/11 |
| m3/zwilling-konzept-1213 | cbc2c5caef | DOCS SEUL → LIVRER | dossier ZWILLING-1213 (concept, PDF, outils ; noms de variables seulement, aucune valeur) |
| m3/offenbach-baustellen-1211 | 457d00770c | LIVRER (outils de données) | offenbach-projekte-anlegen, kunde-infrago-fusion, ln-mail-test-setup + 7 bancs PGlite 51/51 ; eventlog-direkt-garde 16/16 |
| dok/geld-nie-1215 | 723b51269b | DÉJÀ DEDANS | 0 écart |
| dok/projektdoku-1214 | 0b8693e6a6 | DÉJÀ DEDANS | squash 4f8773cc18 ; 14 lignes d'écart = correctif garde (projekt_doku_garde) et hunk ProjekteBereich non appliqué exprès (message de 4f8773cc18) |
| ultra/uploads-zwilling-1214 | c1fad9f155 | DÉJÀ DEDANS | 20261214200000_zwilling_uploads_verbunden dans l'essai ; 3 lignes de listes de bancs |
| coord/bus-1111 | b6a3902284 | DOCS — RIEN À LIVRER | ancien bus de coordination (histoire séparée, 68 785 commits) ; le bus courant est reprise/plan-1217 |


### A-sexies. Verdicts COMPTE 2 — c2-* poussées depuis 03:22Z (oublis.sh PROD=a6dfc5b801) — 2026-12-19 03:41Z
| Branche | sha | Verdict C2 |
|---|---|---|
| reprise/c2-seul-zeit-hotes-1219 | b9a65e5d69 | **LIVRER** — zeit.test hôte a53 déclaré étroitement ; POSE-N candidat |
| reprise/c2-seul-zugang-c1-1219b | 00dde100b8 | **LIVRER** — zugang-c1 (5 commits portés en 1) + besoins/zugang-rouges/01 ; POSE-N candidat |
| reprise/c2-int-montages-1219 | 7cd71a8bd9 | **LIVRER** (integration, ordre 3) — cherry-pick net de b64f7bc5ef en zone anschluss → relecture QUELLEN |
| reprise/c2-int-solveur-schnell-1219 | 77b7c5352a | **LIVRER** (integration, ordre 4) |
| reprise/c2-int-solveur-1219 | b6513e478f | **LIVRER** (integration, ordre 5, sur solveur-schnell) |
| reprise/c2-int-ecran-choix-1219 | c9a22d4af1 | **LIVRER** (integration, ordre 6, APRÈS c2-int-maquette aba8f1ac7f) — verif C2 en cours |
| reprise/c2-int-zwilling-reel-1219 | 75402d63c0 | **LIVRER** (integration, ordre 7) — verif C2 en cours |
| reprise/c2-int-zwilling-graphe-1219 | bfc356b510 | **LIVRER** (integration, ordre 8, sur reel) — verif C2 en cours |
| reprise/c2-int-403-c2-1219 | f6f2f9ee3b | **LIVRER** (integration, ordre 9, sur graphe) — verif C2 en cours |
| reprise/c2-int-pilot-branche-1219 | b109e9b51e | **EN COURS (I142)** — chaîne pilot |
| reprise/c2-seul-rang-delai-1219 | f1e05aba45 | **LIVRER** après #163 (délai explicite, assertion inchangée) |
| reprise/c2-index-besoins-1219b | a84fbb740d | **DOCS (index des patchs ; chaîne de 30 prouvée sur 18ee6e1b94)** — à appliquer dans l'ordre de l'index |
| reprise/c2-seul-keine-paie-jsx-1219 | d5fd5ad957 | **EN COURS (I135)** |
| reprise/c2-seul-paie-porte-1219 | 842f15494e | **EN COURS (I107, 5 écrans → paie par la porte A61)** |

### A-oublis-0355 · SANS-VERDICT de `PROD=0cf942c777 oublis.sh` (19.12 ~03:45–04:05Z) — V2-RACCORD, essai f15064f31c
Méthode : merge-tree dans l'essai (conflits listés), lignes ajoutées cherchées dans l'essai, historique lu. Bancs des LIVRER : à leurs propriétaires ; zeit 33/33 vérifié sur l'essai.

| branche | sha | verdict | preuve |
|---|---|---|---|
| reprise/c2-int-403-c2-1219 | f6f2f9ee3b | LIVRER → POSE-N 191 (proposé) | conflits : générés seuls (fichenIndex, schalterManifest) |
| reprise/c2-int-zwilling-graphe-1219-tete | b71e1b07a4 | LIVRER → POSE-N 192 (proposé) | sur la tête n ; contient c2-int-zwilling-reel-1219-tete e691ecef34 ; générés seuls |
| reprise/c2-int-solveur-1219 | b6513e478f | LIVRER → POSE-N 193 (proposé) | générés seuls |
| reprise/c2-int-solveur-schnell-1219 | 77b7c5352a | LIVRER → POSE-N 194 (proposé) | À CONFIRMER : porte c28d473a63 « WIP C2-PERF — pour le lot vitesse du compte 1, non livré » (personal/motor.js, suchenSchnell.js, szenario/gesamt.js) ; générés seuls |
| reprise/c2-seul-zugang-c1-1219b | 00dde100b8 | LIVRER → POSE-N 195 (proposé) | générés seuls |
| reprise/c2-int-montages-1219 | 7cd71a8bd9 | LIVRER → POSE-N 196 (proposé) | fusion propre |
| reprise/c2-int-pilot-branche-1219 | b109e9b51e | LIVRER → POSE-N 197 (proposé) | rebase : conflit V2Pilot.jsx (même ligne que la suivante) |
| reprise/c2-seul-keine-paie-jsx-1219 | d5fd5ad957 | LIVRER → POSE-N 198 (proposé) | rebase : conflit V2Pilot.jsx ; à poser avec la précédente |
| reprise/c2-seul-rang-delai-1219 | f1e05aba45 | LIVRER → POSE-N 199 (proposé) | fusion propre (délai 120 s d'un banc) |
| reprise/c2-besoins-nicht-lohn-1219 | 3961227111 | LIVRER → POSE-N 200 (proposé) | fusion propre ; À VÉRIFIER : garde keine-paie, /lohn/i gardé mais 2 chemins exacts exclus (NICHT_LOHN) |
| reprise/v2-tranche-telefon-1219 | dd120b5d5f | LIVRER → POSE-N 201 (proposé) | rebase : conflit TrancheVergleich.jsx |
| reprise/c-fermeture-repin-1219 | e63cbda5bb | LIVRER → POSE-N 202 (proposé) | fusion propre (fermeture-1219 réépinglé sur la prod a6dfc5b801) |
| reprise/c-registre-revision-1219 | a11159605b | LIVRER = POSE-N #186 (déjà inscrit par C) |  |
| reprise/planspiel2-quelle-wort-1219 | 056ae1ff0f | LIVRER = POSE-N #188 (déjà inscrit par PLANSPIEL-2) |  |
| reprise/c2-int-zwilling-graphe-1219 | bfc356b510 | REMPLACÉE PAR c2-int-zwilling-graphe-1219-tete b71e1b07a4 | même lot refait sur la tête n |
| reprise/c2-int-zwilling-reel-1219 | 75402d63c0 | REMPLACÉE PAR c2-int-zwilling-reel-1219-tete e691ecef34 | même lot refait sur la tête n |
| reprise/c2-int-zwilling-reel-1219-tete | e691ecef34 | DÉJÀ DANS #192 | ancêtre de b71e1b07a4 |
| reprise/c2-int-ecran-choix-1219 | c9a22d4af1 | REMPLACÉE PAR aa0c92d489 (#149, à confirmer compte 2) | l'essai porte « choix-tor/01 option 1 » (anfrageTor seule entrée, Choix.jsx/choixWelt.js) : 6 conflits sur les mêmes fichiers |
| reprise/c2-seul-zeit-hotes-1219 | b9a65e5d69 | REMPLACÉE PAR c0b0b26225 | A53-3 : EinZustand.jsx n'importe plus a53/ ; zeit 33/33 sur l'essai f15064f31c sans cette ligne |
| reprise/c2-seul-paie-porte-1219 | 842f15494e | REMPLACÉE PAR #192 | ReelModi par kern/appTor.js dans la version tête ; fristenHost.jsx n'est pas dans l'essai : la porte A61 suit son lot (V2Fristen) ; 160 commits sur base ancienne |
| reprise/c2-index-besoins-1219b | a84fbb740d | DOCS — RIEN À LIVRER DANS L'APP | index des patchs du compte 2 et copies de docs du bus ; leur place est le bus |
| reprise/terrain-verdict-cles-1219 | d0525ba85e | EN COURS (WIP V2-TERRAIN) | commits « WIP » : à annoncer par TERRAIN (SYNC ou PRÊT) |
| reprise/c2-seul-aus-octet-global-1219 | 8d00abc3d1 | DOCS/BANC SEUL → LIVRER, POSE-N 205-bis (proposé) | banc Chromium global AUS = octet + fiche audit ; fusion propre (relance oublis 04:00Z) |
| reprise/c2-int-fristen-fragil-1219 | 8ec54390d1 | LIVRER → POSE-N 206 (proposé) | fichenIndex seul en conflit ; reprend fristenHost par appFaul (complète c2-seul-paie-porte) |
| reprise/c2-int-pilot-plan-1219 | b271e51f76 | LIVRER → POSE-N 207 (proposé) | tête de chaîne ; remplace #197 ; V2Pilot.jsx à rebaser avec #198 |
| reprise/c2-int-sens-essai-n-1219 | b6c797dfe7 | DÉJÀ DANS #207 | ancêtre de b271e51f76 |
| reprise/c2-int-pilot-p3-1219 | 1bc4e599b6 | DÉJÀ DANS #207 | ancêtre de b6c797dfe7 |
| reprise/c2-int-zwei-tabs-c2-1219 | 953e4d347d | LIVRER → POSE-N 211 (proposé) | méthode deux onglets sur les écritures c2 (F44) ; conflits : générés seuls |
| reprise/c2-int-zyklus-pur-1219 | 4de29a5164 | LIVRER → POSE-N 212 (proposé) | events-factures VERT sans relâcher la garde (nom en commentaire, pas d'import) ; fusion propre |
| reprise/c2-int-sicht-ma-c2-1219 | 6621d08f2a | LIVRER → POSE-N 213 (proposé) | banc vue Mitarbeiter sur les ajouts c2, banc seul ; fusion propre |
| reprise/c2-int-garde-hotes-1219 | 522377e158 | LIVRER → POSE-N 214 (proposé) | banc build factice 0 hôte réel ; fusion propre |
| reprise/c2-int-relecture-c2-moteurs-1219 | 88fec797d0 | LIVRER → POSE-N 215 (proposé) | 2 bugs corrigés sous concept:v2_audit_18_20_1219 (naechtePreis en centimes, bilanz) + rapport ; fusion propre |
| reprise/c2-int-relecture-sql-c2-1219 | 59e178f261 | LIVRER → POSE-N 216 (proposé) | relecture adverse du SQL compte 2 + banc (dernière migration de zwilling_ereignis_melden) ; fusion propre |
| reprise/planspiel2-fil-1219 | 481fcbdc76 | EN COURS (WIP PLANSPIEL-2) | pas encore annoncé ; fusion propre (4 fichiers) |
| reprise/c2-seul-pilot-fiches-1219 | 65008aeed5 | LIVRER → POSE-N 217 (proposé, rebase) | fiches §2bis (audit-12, auftrag-ein-fakt, neuberechnen) + pilot/plan.js liste unifiée ; REBASE : conflits plan.js, 3 fiches, REGISTRE (généré) — plan.js aussi touché par #207 (chaîne pilot-plan) : poser après #207 |

### A-septies. Verdicts COMPTE 2 — c2-* SANS-VERDICT de `PROD=3da90656fb oublis.sh` — 2026-12-19 04:00Z
| Branche | sha | Verdict C2 |
|---|---|---|
| reprise/c2-seul-pilot-fiches-1219 | 65008aeed5 | **REMPLACÉE PAR** reprise/c2-int-pilot-plan-1219 b271e51f76 (#207) — I107 ④ arrêté (doublon de la chaîne pilot I142) ; ne pas poser |
| reprise/c2-int-zwei-tabs-c2-1219 | 953e4d347d | **LIVRER** — I143, keine-paie 441/441 ; POSE-N candidat (PRETS I143) |
| reprise/c2-int-zyklus-pur-1219 | 4de29a5164 | **LIVRER** — I138b paquet B, 3 commits ; POSE-N candidat |
| reprise/c2-int-sicht-ma-c2-1219 | 6621d08f2a | **LIVRER** — I138b, 1 commit ; POSE-N candidat |
| reprise/c2-int-garde-hotes-1219 | 522377e158 | **LIVRER** — I138b, 3 commits ; POSE-N candidat |
| reprise/c2-int-relecture-c2-moteurs-1219 | 88fec797d0 | **LIVRER** — I138b, 3 commits ; POSE-N candidat |
| reprise/c2-int-relecture-sql-c2-1219 | 59e178f261 | **LIVRER** — I138b, 2 commits, relecture QUELLEN conseillée (SQL) ; POSE-N candidat |
| reprise/c2-rouges-tete-2-1219 | f413f54134 | **LIVRER après recoupe** avec #149 choix-tor/01 (I145 mesure) — PRETS I128 |
(reprise/planspiel2-fil-1219 481fcbdc76 : pas une branche c2, verdict au compte 1.)
| reprise/c2-int-pilot-plan-1219-f5 | ae5ba1f405 | → #229, FUSIONNÉ dans #220 final (QUELLEN) | chaîne pilot-branche-f5 ⊂ pilot-p3-f5 ⊂ sens-essai-n-f5 ⊂ pilot-plan-f5, rebasée : seul conflit fichenIndex (généré) ; REMPLACE #207 |
| reprise/selbst-vertretung-ende-a56-1219 | bde3c24e5a | LIVRER = POSE-N #219 (inscrit par SELBST) | A56 (a) migration 620000 zwilling_vertretung_bis_lesen (lecture seule) + inverse + NACH ; conflits : liste NACH de vertretung-pglite, état V2-SELBST.md |
| reprise/v2-a8-ergebnis-echt-1219 | 85fa90b5cb | EN COURS (WIP V2 : pas de n° tant que V2 n'annonce pas PRÊT, COORD 04:33Z) | Ergebniskontrolle sur données réelles (concept:v2_ergebnis_echt_1219 AUS) ; seul conflit fichenIndex |
| reprise/c2-int-sens-essai-n-1219-f5 | fb8b7a4244 | DÉJÀ DANS #229 → #220 final | ancêtre de ae5ba1f405 |
| reprise/c2-int-pilot-p3-1219-f5 | 781a050f80 | DÉJÀ DANS #229 → #220 final | ancêtre |
| reprise/c2-int-pilot-branche-1219-f5 | 679c417636 | DÉJÀ DANS #229 → #220 final | ancêtre |
| reprise/c2-int-fristen-fragil-1219-b5 | 36ef889534 | LIVRER → POSE-N #222 | version b5 (fusion propre) ; REMPLACE #206 |
| reprise/c2-int-zwei-tabs-c2-1219-b5 | 3a768c2466 | LIVRER → POSE-N #223 | version b5 ; seul conflit fichenIndex ; REMPLACE #211 |
| reprise/c2-int-ecran-choix-1219-b5 | 08656f3e77 | LIVRER → POSE-N #224 | version b5 : fiches Rückweg faisable/ecran-choix, fusion propre (l'ancienne c2-int-ecran-choix restait REMPLACÉE par #149) |
| reprise/c2-int-audit-reste-1219-b5 | a5ebd876d5 | LIVRER → POSE-N #225 | 9 écarts d'audit corrigés sous concept:v2_audit_reste_1219 AUS ; seul conflit fichenIndex |
| reprise/c2-seul-population-porte-1219 | cc102efa60 | LIVRER → POSE-N #226 | v2SichtbarFuerIch consulte la population ; fusion propre |
| reprise/c2-seul-choixwelt-repli-1219 | 518f694e9f | LIVRER → POSE-N #227 | choixWelt.js au compte de la base (demande C fermeture-1219) ; fusion propre |
| reprise/c2-seul-recette-an-1219 | b1a5d44730 | LIVRER → POSE-N #228 (rebase) | À REBASER : base ancienne (porte d6e8e83f61), ~50 conflits contre l'essai ; le compte 2 doit le refaire sur la tête |
| reprise/mz-a56-bis-1219 | 9778811686 | LIVRER = POSE-N #221 (final 875f5d604c) | après #219 ; fusion propre |
| reprise/c2-int-pilot-liste-1219-f5 | 988456ad9d | = #231, INTÉGRÉ dans #220 final (QUELLEN) | remplace #218-bis et #217 |
| reprise/b-serie-shard-1219 | e36663c9a3 | OUTIL — RIEN À LIVRER DANS L'APP | listes de la série complète c55125635a (shards B / RACCORD) et lanceur s16.sh ; sa place est le bus |

### A-octies. Verdicts COMPTE 2 — c2-* SANS-VERDICT de `PROD=3da90656fb oublis.sh` — 2026-12-19 04:20Z
| Branche | sha | Verdict C2 |
|---|---|---|
| reprise/c2-seul-keine-paie-jsx-492 | 7077bda172 | **LIVRER** — I135 banc keine-paie-jsx resserré (80 + 5 expected fail), 0 entrée QUELLEN ; POSE-N candidat |
| reprise/c2-besoins-keine-paie-jsx-1219 | 9216dfda83 | **ABANDONNÉE** — patch rechteKarte sans objet : la tête 492ef8c0d9 a déjà keine-paie 460/460 |
| reprise/c2-int-preuves-lignes-1219 | 567d5a5245 | **EN COURS** — I138b (paquet B2), PRÊT à venir |
| reprise/c2-int-banc-croise-1219 | 27a623fbb8 | **EN COURS** — I138b (paquet B2), PRÊT à venir |
| reprise/c2-int-rouges-base-a-1219 | 89098e31c3 | **EN COURS** — I138b, rouges-base #26 (plan.js union) |
| reprise/c2-int-rouges-base-b-1219 | 9ef58bdac2 | **EN COURS** — I138b, rouges-base #26 (Tafel 15/15) |
| reprise/c2-seul-rouges-tete-3-1219 | 755c39bcbb | **EN COURS** — I141, à recaler sur la tête ; ne pas poser 755c39bcbb |
| reprise/c2-int-audit-reste-1219-49 | 5ac60c6b1b | **ABANDONNÉE** — périmée, audit-reste déjà dans l'essai (fusion 225) |
| reprise/c2-int-audit-reste-1219-99 | c4de02cbb0 | **ABANDONNÉE** — périmée (fusion 225) |
| reprise/c2-int-zwei-tabs-c2-1219-99 | de15df8d26 | **ABANDONNÉE** — périmée, zwei-tabs-c2 déjà dans l'essai (fusion 223) |
| reprise/c2-int-pilot-branche-1219-99 | ddd7bb0fca | **ABANDONNÉE** — doublon de la chaîne -f5 (I142), déjà dans l'essai |
| reprise/c2-int-pilot-p3-1219-99 | ba9fa3e098 | **ABANDONNÉE** — doublon de la chaîne -f5 (I142) |
| reprise/c2-int-sens-essai-n-1219-99 | 7498401325 | **ABANDONNÉE** — doublon de la chaîne -f5 (I142) |
| reprise/c2-int-pilot-plan-1219-99 | 9d1bb88e56 | **ABANDONNÉE** — doublon de la chaîne -f5 (I142) |
| reprise/c2-int-fristen-fragil-1219b | 30497a3ea6 | **DÉJÀ DEDANS** — 45c5595f86 / 8ec54390d1 / 3ecfe388fe dans 492ef8c0d9 ; fristen 11/11 sur la tête ; patch V2Krise sans objet |
| reprise/c2-rouges-tete-2-1219 | f413f54134 | **REMPLACÉE PAR** #149 choix-tor/01 (d0d755fc59 inutile et en conflit, I145) ; il reste seulement le BESOIN C1 kern (I150) |

### A-nonies. Verdicts COMPTE 2 — c2-* SANS-VERDICT de `PROD=3da90656fb oublis.sh` — 2026-12-19 04:37Z
| Branche | sha | Verdict C2 |
|---|---|---|
| reprise/c2-seul-migrations-aller-retour-1219 | 9511036936 | **LIVRER** — I151b banc PGlite aller-retour (43/43 sur la tête) ; POSE-N candidat. Patch NACH 506300/506301 = BESOIN C1 |
| reprise/c2-int-signalplan-cles-1219-tete | a3ef1e25d1 | **EN COURS** — I145b (faisable 19/19 à finir, rejeu sur 0f3c864504) ; remplace c2-int-signalplan-cles f56f15ce98 |
| reprise/c2-int-ziel-haus-1219-tete | eec009d603 | **LIVRER** — I138b, à poser AVANT banc-croise-b ; ziel-haus 12/12 |
| reprise/c2-int-banc-croise-b-1219-tete | b9b6b945b1 | **LIVRER** — I138b, empilée sur ziel-haus-tete ; banc-croise-an 13/13 |
| reprise/c2-seul-allumage-rejeu-2-1219 | 307a7e10f9 | **EN COURS** — I153 (verdicts §B sur la tête) |
| reprise/c2-int-solveur-reprise-1219-tete | 587b637081 | **LIVRER** — rapport seul ; à rebaser sur #247 (P-14), I148 |
| reprise/c2-int-relecture-c2-ecrans-a-1219 | 3574b35f5f | **LIVRER** — I138b, a → b → c |
| reprise/c2-int-relecture-c2-ecrans-b-1219 | f0742cb453 | **LIVRER** — I138b, empilée sur a |
| reprise/c2-int-relecture-c2-ecrans-c-1219 | 3828a7a653 | **LIVRER** — I138b, empilée sur b (rapport) |

### A-decies. Verdicts COMPTE 2 — c2-* SANS-VERDICT de `PROD=0cfa530676 oublis.sh` — 2026-12-19 04:55Z
| Branche | sha | Verdict C2 |
|---|---|---|
| reprise/c2-seul-rouges-anciens-1219 | e97db33eff | **EN COURS** — I155 (inverse ①, praefixliste verts ; zugang-chromium en cours) |
| reprise/c2-seul-prod-maecht-1219 | ce11361ca6 | **DOCS-BANC** — banc reproducteur ; BESOIN C1 URGENT = hotfix 37181e7807 |
| reprise/c2-seul-recette-an-1219b | 72d1016072 | **LIVRER** — I149 (#228), recette-an 23/23 |
| reprise/c2-seul-assistent-ma-1219 | f083af401d | **LIVRER** — I151c, fuite assistant MA corrigée sous fix:assistent_ma_abwesend_1219 → ALLUMER |
| reprise/c2-besoins-rouges-tete-4-1219 | fb0bca13fe | **LIVRER (patchs C1)** — I150 : kern forme (a), montages, ergebnis, tafel |
| reprise/c2-int-pilot-liste-1219-tete | 6ead50f9bf | **EN COURS** — I149 (rebase #217 + phases), remplace pilot-liste-f5 988456ad9d |
| reprise/c2-seul-aus-octet-global-1219-essai | a72ac32d28 | **LIVRER** — I132 #205-bis, 10/10 sur l'essai, 21 écarts nommés, 0 écart c2 |
| reprise/c2-int-solveur-reprise-1219-tete2 | f6c803fcf1 | **LIVRER** — P-14, remplace 587b637081 |
| reprise/c2-seul-paie-porte-1219b | 2fcbeb26f3 | **LIVRER** — I149, remplace 842f15494e |
| reprise/c2-seul-ma-optionen-1219b | 0c15e1e4ba | **LIVRER** — I149, remplace ac14b73ca9 |
| reprise/c2-seul-warum-liste-karte-1219-tete | d0101de91a | **EN COURS** — I148 (liste-karte sans toucher à la feuille ZUGANG) |
| reprise/c2-seul-epingles-1219 | 63cd7c2ead | **REMPLACÉE PAR** besoins/I150/03 (montages 10/10 sur la tête) — conflit, ne pas poser |

## A-undecies. Verdicts c2 — ronde 05:12Z (oublis.sh PROD=0cfa530676)

| Branche | sha | Verdict |
|---|---|---|
| reprise/c2-seul-ma-nur-id-1219 | e9a847e3d3 | ABANDONNÉE (décision C1 05:18Z : une seule clé ma:sicht_nur_ich_1219 ; périmètre fondu par I156 dans reprise/c2-seul-sicht-ma-nur-ich-tete-1219) |
| reprise/c2-seul-epingles-1219-tete | cb60fced42 | LIVRER (générateur _montagesFremd ; remplace 63cd7c2ead) |
| reprise/c2-seul-sur-tete-1219b | 1eb6792378 | DOCS-BANC (tableau I148 / I148b, chaîne V2Ausfuehrung → paie levée) |
| reprise/c2-seul-sicht-ma-hors-v2-1219 | 4bfd589bbc | EN COURS (I156 : banc Chromium hors V2, preuve indépendante de e9a847e3d3) |
| reprise/c2-seul-sicht-ma-hors-v2-korrektur-1219 | a274156f9e | DÉJÀ DEDANS (essai : fusion 276 e683b1a197, tête 39748265ab). Décision C2 rectifiée à 05:22Z : la clé ma:sicht_nur_ich_1219 reste (bande raccord7, quellen.js, Dein Stand) ; correctif fiche + LECTEUR par I156 |

Hors c2 (compte 1, pour mémoire, sans verdict c2) : selbst-d4-eigene-1219, v2-banc-kopie-1219, selbst-d1-recht-1219, quellen-t4-lage-1219.

## A-duodecies. Verdicts c2 — ronde 05:40Z (oublis.sh PROD=0cfa530676)

| Branche | sha | Verdict |
|---|---|---|
| reprise/c2-seul-ma-nur-id-1219-tete | 7fc159a50d | ABANDONNÉE (C1 05:18Z ; auteur « Claude » en plus) |
| reprise/c2-seul-ma-nur-id-1219-prod2 | ab65da685c | ABANDONNÉE (C1 05:18Z) |
| reprise/c2-seul-ma-nur-id-1219-prod | d676a51701 | ABANDONNÉE (périmée, puis C1 05:18Z) |
| reprise/c2-seul-403-relance-n2-1219c | eb8d6dcf96 | LIVRER (remplace A13 735326ab77 ; clé concept:v2_lektion_revision_1219 AUS) |
| reprise/c2-seul-403-relance-n2-1219c-39 | 63ff77d453 | EN COURS (I155 : variante sur 39748265ab, à confirmer en PRÊT) |
| reprise/c2-seul-fichen-auteur-sur268-1219 | 69dd20ad12 | LIVRER (4 fiches -1216, au-dessus de #268) |
| reprise/c2-seul-fichen-auteur-1219 | 684c565bac | REMPLACÉE PAR 69dd20ad12 (même commit, base 229fb3c467 ; à garder pour un cherry-pick) |
| reprise/c2-bilan-getestet-1219 | 615b5769ad | DOCS-BANC (bilan getestet ; mise à jour I154b en cours) |
| reprise/c2-seul-sans-kopie-1219 | 9512b89275 | EN COURS (I159 : fix:v2_sans_kopie_1219 + 4 patchs C1) |
| reprise/c2-seul-regles-ecran-1219 | 09873ecc77 | EN COURS (I158 : règles écran R1-R7, anzeigeDatum) |
| reprise/c2-besoins-rouges-tete-3-1219 | e7dbbd552c | EN COURS (I141 : bisection Chromium de 4 rouges, docs) |

## A-terdecies. Verdicts c2 — ronde 05:50Z (oublis.sh PROD=0cfa530676)

| Branche | sha | Verdict |
|---|---|---|
| reprise/c2-seul-zugang-echt-1219-tete | 3faefb5845 | LIVRER (banc zugang sur echte_daten + contre-épreuve ; sur 813997e1de) |
| reprise/c2-seul-population-fiche-1219 | 68a2765af1 | LIVRER (une seule ligne Profil ; registre-recette 8/8) |
| reprise/c2-seul-rouges-anciens-3-1219 | 68a2765af1 | REMPLACÉE PAR reprise/c2-seul-population-fiche-1219 (même commit) |
| reprise/c2-besoins-i141b-1219 | 6b87cb2392 | DOCS-BANC (patchs C1 01 speicher-r6, 02 liste-karte, 03 zulaessigkeit) |
| reprise/c2-recette-n-tete-1219 | 8fa6f000ce | DOCS-BANC (recette-n 55/55 ; patch C1 n1-stand) |
| reprise/c2-seul-tafel-stand-1219 | 437e30c4c5 | REMPLACÉE PAR reprise/c2-seul-regles-ecran-1219 5ca67e91b8 (même ligne V2Tafel:55) |
| reprise/c2-seul-rouges-anciens-1219-tete | 80720db4fd | DÉJÀ DEDANS (813997e1de : zweiTabs même blob) |
| reprise/c2-seul-ma-optionen-1219b-tete | ee3c5031f0 | DÉJÀ DEDANS (813997e1de : même blob) |
| reprise/c2-int-banc-croise-b-1219-tete2 | 4675f9a9c0 | DÉJÀ DEDANS (813997e1de : a8e50ef16a, même union reelWelt.js) |
| reprise/c2-seul-ma-nur-id-quellen-1219 | 79810f27f9 | REMPLACÉE PAR la branche fondue reprise/c2-seul-sicht-ma-nur-ich-tete-1219 (I157c) |

## A-quattuordecies. Verdicts c2 — ronde 06:00Z (oublis.sh PROD=0cfa530676)

| Branche | sha | Verdict |
|---|---|---|
| reprise/c2-seul-bancs-froids-1219 | c480842cd4 | ABANDONNÉE (C1 06:04Z a posé 826b06371e ; la fiche/liste viennent d'I163) — ancien texte : LIVRER à la place de 826b06371e (P-49) : la suite retire l'ajout ma-sicht-nur-ich de la liste et de la fiche (propriétaires I157c / I163) ; c2-cles-2bis 137/138 = même rouge que la tête nue |
| reprise/c2-seul-echt-13-19-1219 | cca9e0d3b4 | LIVRER (bancs + rapport seuls ; §13.1 14.3 16.3 16.6 17.1 19.1 19.3 GETESTET-PRÊT ; BESOIN C1 §13.4 §19.2) |
| reprise/c2-seul-i150e-1219 | 7bde9f88ac | DOCS-BANC (patchs C1 besoins/I150e : assistant bureau sous fix:assistent_ma_abwesend_1219 ; Plan.jsx « Std. » sous fix:ma_plan_std_1219) |
| reprise/c2-seul-5-fiches-1219 | 83688946a1 | DÉJÀ DEDANS (tête 50d9ecb7db, 87f8ecc1ac) — ancien : LIVRER (5 fiches c2 + 62 clés ; remplace c2-seul-fichen-auteur-sur268-1219 69dd20ad12) |
| reprise/c2-seul-referenzen20-cause-1219 | 9cc2db3e06 | LIVRER (sur 9cceb27ef3 ; remplace la partie referenzen de 5007ac108d P-52) |
| reprise/c2-seul-liste-karte-1219 | cd916448cb | LIVRER (banc liste-karte 11/11 ; écarts AUS = 2 lignes C1 nommées ; sur b3be886821) |
| reprise/c2-int-banc-croise-b-1219-tete2 | 4675f9a9c0 | DÉJÀ DEDANS (contenu dans la tête 9cceb27ef3, P-39 clos) |
| reprise/c2-int-banc-croise-b-1219-tete3 | 4b1c880a52 | ABANDONNÉE (fusion = arbre de la tête ; 2e commit doublon divergent d'I163 83688946a1) |
| reprise/c2-seul-echt-r-serie-1219 | c5cf7d84c2 | LIVRER (R25 complète, paiements réels, sur 3eec42a3da) (R25 ajouté, clé AUS concept:v2_rechnungen_echt_1219) (bancs + rapport ; 16 GETESTET-PRÊT ; patch C1 I161/01 R23) |
| reprise/c2-prod-18-1219 | 352919c37f | DOCS-BANC (PROD-18.md, 17 exigences vertes hors prod, chemin d'allumage) |
| reprise/c2-besoins-i154f-1219 | 486d1bc59a | DOCS-BANC (patch C1 garde de paie fichenIndex : plus aucune fiche lohn lue) |
| reprise/c2-seul-faux-vert-a61-1219 | 154bed343d | EN COURS (patch C1 n1-stand 02 avec clé livré ; audit A61 13/97) |
| reprise/c2-seul-regles-ecran-app-1219 | ead9b54180 | LIVRER (banc + rapport ; patch C1 I162 2 clés AUS) |
| reprise/c2-seul-wochen-ordnung-1219 | 281ec5546c | LIVRER (clé AUS concept:v2_wochen_ordnung_1219 ; manifeste par script patché I154h) |
| reprise/c2-besoins-i154h-1219 | c3e6bf1711 | DOCS-BANC (patch C1 garde de paie schalter-manifest) |
| reprise/c2-seul-sicht-1218-1219b | 725526cc66 | LIVRER (P-61 sous clé AUS fix:sicht_reel_leser_1219) |
| reprise/c2-seul-sicht-1218 | 6a4fac93ea | REMPLACÉE PAR reprise/c2-seul-sicht-1218-1219b |
| reprise/c2-seul-rouges-8-1219 | 736f1d94b5 | LIVRER (bancs + rapport ; patch C1 I158e/01 ergebnis-1218) |
| reprise/c2-seul-sicht-ma-nur-ich-tete-1219 | c289c74294 | DÉJÀ DEDANS (dbafd239ef, garde c2-cles-2bis rétablie par C1) — ancien : LIVRER EN TÊTE (homonyme, clé unique ma:sicht_nur_ich_1219 ; contient P-44) |
| reprise/c2-seul-sicht-ma-nur-ich-prod-1219b | 93fc1e247c | LIVRER EN PROD (variante sur HOTFIX7 4827b151a4) |
| reprise/c2-seul-sicht-ma-nur-ich-prod-1219 | cd0879dc71 | REMPLACÉE PAR -prod-1219b (base 0cfa530676 dépassée) |
| reprise/c2-index-besoins-1219e | f05c2425d3 (REMPLACÉE par -1219f 94a7872c7b) | DOCS-BANC (index + chaîne des besoins, 1 commit sur la tête) |
| reprise/c2-seul-echt-2-7-hotfix7-1219 | eeb9ef0d40 | LIVRER (P-55 aligné HOTFIX7, à poser par-dessus 7beeed01b9) |
| reprise/c2-aus-octet-global-1219-tete2 | 4be5efdd35 | LIVRER (P-57 refait sur 361449359e, 0 conflit ; remplace bbbcc89a33) |
| reprise/c2-seul-i163b-1219 | df8bed01f6 | DOCS-BANC (patchs C1 ausfuehrung-datum + Stunden Std.) |
| reprise/c2-seul-i161b-1219 | 5bf30f9f5b | LIVRER (clé AUS fix:v2_bestaetigt_ungelesen_1219 + patch C1 I161b/01 : faux 100 % bestätigt) |
| reprise/c2-b21-1219 | a323c31add | DOCS-BANC (B-21.md : 18 ALLUMER, 2 BLEIBEN AUS ; test recette-an = fondue) |
| reprise/c2-seul-allumage-rejeu-2-1219 | ef2978dfca | DOCS-BANC (rejeu allumage A/B sur 813997e1de, verdicts-B.tsv) |
| reprise/c2-seul-datenwahl-repli-1219b | 3dbc90b3c7 | LIVRER (V2Tafel sans plantage sur datenWahl null ; patch C1 datenwahl-ohne-leser) |
| reprise/c2-besoins-i154j-1219 | c2c9011168 | DOCS-BANC (inventaire paie des scripts + patchs C1 a/b) |
| reprise/c2-seul-constats-repli-1219 | 9469863761 | EN COURS (fusion de la tête ; puis LIVRER : clé AUS fix:v2_constats_repli_1219 + 6 patchs C1) |
| reprise/c2-seul-sicht-ma-tete-stadt-1219 | 8cff3aea24 | LIVRER (banc sicht-ma-tete aligné HOTFIX7, 1 fichier) |
| reprise/c2-seul-pglite-berlin-1219b | 2da6304da7 | LIVRER (banc Berlin + patchs C1 506320 / pglite-modell) |
| reprise/c2-seul-pglite-berlin-1219 | 2145dcf2dc | REMPLACÉE PAR -1219b (commits signés Claude) |
| reprise/c2-seul-i161d-1219 | 41958d205f | LIVRER (R46 R47 R57 GETESTET-PRÊT ; clé AUS concept:v2_tausch_echt_1219) |
| reprise/c2-index-besoins-1219d | ceebba0284 | REMPLACÉE PAR reprise/c2-index-besoins-1219e (710 commits) |
| reprise/c2-seul-ma-nur-id-quellen-1219 | 79810f27f9 | DÉJÀ DEDANS (fusionné dans c289c74294) |

## B. Clés lues par le code de PROD (cff1236f3d) et encore AUS en prod — 127 (relevé 02:20)
Règle : chaque clé est allumée en STAGING puis en PROD par COORD **après** une vérification CSS/rendu de son écran
(360/390/414/1280 × clair/sombre, profils chefin/master/teamleiter/einsatzleiter/verwaltung + un MA : 0 débordement horizontal,
0 texte tronqué, 0 chevauchement, contraste ≥ 4,5, cibles ≥ 2,75rem, 0 erreur de page, aucun montant de paie, aucun motif d'absence,
aucune ville pour un MA) — script de PLANSPIEL-3 `scripts/planspiel-1219/visuel-390.mjs` étendu à la clé.
JAMAIS allumées (ordre du Chef / règles) : autopilot:lohn_1214, autopilot:paie_1214, autopilot:geld_1214 (à confirmer : argent), autopilot_terrain_1214:meldung_gf (« non pour l'instant »), toute clé de paie ou de Projekte, clés de banc (innen:quatsch, innen:gibtsnicht, v2:s1, v2fall:1, perf:tout_neuf…).
Vérification CSS : V2 (écrans concept:v2_*), PLANSPIEL-3 (planspiel:*, innen:*), C (fix:/perf:/tagesbericht/netz/zwilling : effet moteur, pas d'écran → bancs AUS/AN).

Note V2-RACCORD 19.12 : 35 entrées retirées du relevé, ce ne sont pas des clés (aucune lecture dans read_from ; noms de stockage de l'appareil, d'événement, de délai ou données de banc — détail dans einstellung/VERDICTS-CLES-RACCORD.md) : netz:erinnerung, netz:vertretung, netz:leitung, netz:gf, netz:0, netz:1, netz:a1, netz:x, netz:z, netz:unbekannt, tagesbericht:heute, tagesbericht:irgendwas, tagesbericht:p1, tagesbericht:p2, tagesbericht:ansicht, tagesbericht:schrift, tagesbericht:schriftgroesse, v2:befund_glocke_ohne_betrag, v2:boot_auto_neu_laden, v2:ma_schlank, v2:outbox_idb, v2:read_from, v2:read_from_lokal, v2:write_to, v2:schalter_gemerkt, v2:schreib_quittung, v2:s1, v2fall:1, zwilling:netz_reiter, zwilling:projekt_vorlage, zwilling:sim_absicht, zwilling:q1_regelschleife, zwilling:neuer_auftrag, zwilling:q2_konzept_1213x, zwilling_zeile_profile:157.

| clé | écran / effet | vérif CSS (qui, sha du rapport) | staging | prod |
|---|---|---|---|---|
| autopilot:geld_1214 | | | | |
| autopilot:ln_1214 | | | | |
| autopilot:lohn_1214 | | | | |
| autopilot:paie_1214 | | | | |
| autopilot:selbst_1214 | | | | |
| autopilot_terrain_1214:meldung_gf | | | | |
| concept:v2_assistent_1218 | | | | |
| concept:v2_audit16_1218 | | | | |
| concept:v2_audit_terrain_1218 | | | | |
| concept:v2_audit_zwilling_1218 | **c2 (fiche corrigée seulement, clé née chez C1)** — ordre : allumage-pose-n **11.6**, après 11.3, 11.4 et 11.1 (`concept:v2_krise_finition_1218`) ; c2 : C2-ROUGES-BASE 8ee063b7cc | V2 (concept:v2_*) ; simulation c2 I113 `reprise/c2-seul-allumage-simulation-1219` @ 841918e607 : clé dans la carte de base, 13 écrans V2 390/1280 sans pageerror ni réseau — pas encore le rapport CSS de la clé | | |
| concept:v2_befund_l2_1218 | | | | |
| concept:v2_echte_daten_1217 | | | | |
| concept:v2_ecran_dossier_1217 | | | | |
| concept:v2_ecran_krise_1217 | **c2 (fiches Krise §2bis, C2-KRISE 72fe69ad81)** — écran Krise (onglet Szenarien) ; ordre : allumage-pose-n « pose l reste B.8 a », **avant** 13.2 `concept:v2_ressourcen_1219` ; prérequis : aucun | V2 ; simulation c2 I113 `reprise/c2-seul-allumage-simulation-1219` @ 841918e607 : clé dans la carte de base, 13 écrans V2 390/1280 sans pageerror ni réseau — pas encore le rapport CSS de la clé | | |
| concept:v2_ecran_lage_1217 | | | | |
| concept:v2_ecran_lage_voll_1218 | | | | |
| concept:v2_ecran_modi_1218 | | | | |
| concept:v2_ecran_mz_1217 | | | | |
| concept:v2_ecran_selbst_1217 | | | | |
| concept:v2_ecran_stadt_1217 | | | | |
| concept:v2_ecran_steuerung_1218 | | | | |
| concept:v2_ecran_szenarien_1218 | | | | |
| concept:v2_ecran_terrain_1217 | | | | |
| concept:v2_ecran_vergleich_1217 | | | | |
| concept:v2_ecran_wochenplan_1217 | | | | |
| concept:v2_ereignisse_r10_1218 | | | | |
| concept:v2_ergebnis_1218 | | | | |
| concept:v2_erinnerung_sofort_1218 | | | | |
| concept:v2_krise_finition_1218 | | | | |
| concept:v2_krise_voll_1218 | **c2 (C2-KRISE 72fe69ad81)** — crise complète ; **à ne pas allumer avec `concept:v2_echte_daten_1217`** (E8 d'ALLUMAGE-ORDRE : sans effet sur données réelles ; copie ou réel = décision GF) ; si allumée : après `concept:v2_ecran_krise_1217` et 11.1 `concept:v2_krise_finition_1218` | V2 (non simulée : hors carte) | | |
| concept:v2_lage_gesten_1218 | | | | |
| concept:v2_lage_kopf_details_1218 | | | | |
| concept:v2_libellen_1218 | | | | |
| concept:v2_modell_1218 | **à ne pas allumer** — fiche « ⚠ Ne PAS allumer » (E4 : domaine projekt ; Lohn/Projekte : manuell, auf Wunsch des Chefs) ; c2 : C2-RUECKWEG e15721ad20 (inventaire), C2-PROFIL-DOUBLE F56 | — (jamais allumée) | | |
| concept:v2_pilot_1218 | **c2 (C2-PILOT-BRANCHE 00d2f3c3b2)** — ordre : allumage-pose-n **7**, sans prérequis, sans effet visible seule ; **avant** `concept:v2_pilot_1219` / `concept:v2_pilot_p3_1219` (ALLUMAGE-POSE-N-C2 n° 38 / 53) | V2 ; simulation c2 I113 `reprise/c2-seul-allumage-simulation-1219` @ 841918e607 : clé dans la carte de base, 13 écrans V2 390/1280 sans pageerror ni réseau — pas encore le rapport CSS de la clé | | |
| concept:v2_quellen_zeit_1218 | | | | |
| concept:v2_selbst_faelle_1217 | | | | |
| concept:v2_signale_1218 | | | | |
| concept:v2_terrain_l1_1218 | | | | |
| concept:v2_vergleich_tranche_1218 | | | | |
| concept:v2_warum_1218 | | | | |
| concept:v2_zwilling_echt_1218 | | | | |
| concept:v2_zwilling_suite_1218 | | | | |
| fix:ma_suche_ersatz_1218 | | | | |
| fix:planungspanel_1218 | | | | |
| fix:zeit_berlin_ma_1218 | | | | |
| innen:baustelle | | | | |
| innen:fuhrpark | | | | |
| innen:gibtsnicht | | | | |
| innen:material | | | | |
| innen:quatsch | | | | |
| innen:zwilling | | | | |
| netz:app_config_wache | | | | |
| netz:qe_saisie_1202 | | | | |
| netz:testmodus_1201 | | | | |
| perf:lauf_worker_1218 | | | | |
| perf:tout_neuf | | | | |
| planspiel:audit_1218 | | | | |
| planspiel:baustellen_1218 | | | | |
| planspiel:design_premium_1218 | | | | |
| planspiel:innen_ansicht_1218 | | | | |
| planspiel:innen_antraege_1218 | | | | |
| planspiel:innen_baustelle_1218 | | | | |
| planspiel:innen_berichte_1218 | | | | |
| planspiel:innen_fahrgemeinschaft_1218 | | | | |
| planspiel:innen_finanzen_1218 | | | | |
| planspiel:innen_fuhrpark_1218 | | | | |
| planspiel:innen_kommunikation_1218 | | | | |
| planspiel:innen_kraftstoff_1218 | | | | |
| planspiel:innen_material_1218 | | | | |
| planspiel:innen_mitarbeiter_1218 | | | | |
| planspiel:innen_profile_1218 | | | | |
| planspiel:innen_projekte_1218 | | | | |
| planspiel:innen_qm_1218 | | | | |
| planspiel:innen_signale_1218 | | | | |
| planspiel:innen_unterkunft_1218 | | | | |
| planspiel:innen_verwaltung_1218 | | | | |
| planspiel:innen_wochenplan_1218 | | | | |
| planspiel:innen_zwilling_1218 | | | | |
| planspiel:jumeau_live_1218 | | | | |
| planspiel:katalog_1217_1218 | | | | |
| planspiel:ohne_maquette_1218 | | | | |
| planspiel:pupitre_1217 | | | | |
| planspiel:pupitre_motor_1217 | | | | |
| planspiel:pupitre_regeln_1217 | | | | |
| planspiel:pupitre_stopp_1217 | | | | |
| planspiel:quartier_autopilot_1218 | | | | |
| planspiel:quartiere_echt_1218 | | | | |
| tagesbericht:aufbewahrung_loeschen | | | | |
| tagesbericht:datenschutz | | | | |
| v2:lohn_seg | | | | |
| zwilling:material_klassement_1213 | | | | |
| concept:v2_antwort_1219 | **c2** n° 1 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_arbeit_1219 | **c2** n° 2 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_audit11_1219 | **c2** n° 3 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_audit_12_1219 | **c2** n° 4 — mz (sans effet sur la copie) | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_audit_14_15_1219 | **c2** n° 5 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_bildschirme_1219 | **c2** n° 6 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_chiffres_1219 | **c2** n° 7 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_equipe_1219 | **c2** n° 8 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_faisable_1219 | **c2** n° 9 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_messen_1219 | **c2** n° 10 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_modell_ebenen_1219 | **c2** n° 11 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_niveau4_1219 | **c2** n° 12 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_versprechen_1219 | **c2** n° 13 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_verstehen_1219 | **c2** n° 14 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_zeit_audit13_1219 | **c2** n° 15 — wochenplan (sans effet sur la copie) | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_zeit_genau_1219 | **c2** n° 16 — wochenplan (sans effet sur la copie) | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ziel_rahmen_1219 | **c2** n° 17 — vergleich (sans effet sur la copie) | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ressource_rueckkehr_1219 | **c2** n° 18 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_neuberechnen_1219 | **c2** n° 19 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_vergleich_1219 | **c2** n° 20 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_signal_eintraege_1219 | **c2** n° 21 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_signal_zyklus_1219 | **c2** n° 22 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_zugang_c1_1219 | **c2** n° 23 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_audit_04_05_1219 | **c2** n° 24 — lageVoll, stadt | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_audit_reste_1219 | **c2** n° 25 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_liste_karte_1219 | **c2** n° 26 — lage, lageVoll | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_stammqualitaet_1219 | **c2** n° 27 — lage | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ecran_tafel_1219 | **c2** n° 28 — lage | **CORRIGER (CSS : date ISO « Stand: 2026-12-18 » dans la Tafel → I146)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_wahrheit06_1219 | **c2** n° 29 — lage (sans effet sur la copie) | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ecran_zeit_1219 | **c2** n° 30 — wochenplan | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ecran_choix_1219 | **c2** n° 31 — vergleich | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_inverse_1219 | **c2** n° 32 — vergleich | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_inverse_reel_1219 | **c2** n° 33 — vergleich | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_abwaegung_rang_1219 | **c2** n° 34 — vergleich (sans effet sur la copie) | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ziel_haus_1219 | **c2** n° 35 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_fristen_fragil_1219 | **c2** n° 36 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ressourcen_1219 | **c2** n° 37 — krise | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_pilot_1219 | **c2** n° 38 — pilot | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ecran_nutzen_1219 | **c2** n° 39 — pilot | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_audit_10_4_1219 | **c2** n° 40 — mz | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_ma_optionen_1219 | **c2** n° 41 — terrainMa | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_kontinuitaet_experte_1219 | **c2** n° 42 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| zwilling:chat_ereignis_1219 | **c2** n° 43 — moteur | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_zwei_tabs_c2_1219 | **c2** n° 44 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_maxalter_1219 | **c2** n° 45 — pilot | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_pilot_profil_1219 | **c2** n° 46 — pilot | **ALLUMER** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_population_1219 | **c2** n° 47 — pilot (sans effet sur la copie) | **CORRIGER (reprise/c2-population-1219 : `pilot/populationTor.js` lu par aucun hôte, la valeur « population » n'agit pas)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_zugang_1219 | **c2** n° 48 — — | **EN ATTENTE (train I129 : 42/42 OK sur cc32ec37b4, banc profils à jouer)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_banc_croise_1219 | **c2** n° 49 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_perf_1219 | **c2** n° 50 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| v2audit:g7_vorpruefung_1218 | **c2** n° 51 — — | **EN ATTENTE (correctif C1 RACCORD)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| v2audit:k1_zweiter_1218 | **c2** n° 52 — — | **EN ATTENTE (correctif C1 RACCORD)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |
| concept:v2_pilot_p3_1219 | **c2** n° 53 — — | **EN ATTENTE (train I129)** — C2 I133, ALLUMAGE-SIMULATION-N.md (reprise/c2-seul-allumage-simulation-1219 @ 4c53a73371) | | |

**Compte 2 (I113-A, 19.12) :** aucune des 127 clés n'est née au compte 2 (`git log --remotes --author=COMPTE2 --diff-filter=A -- docs/schalter/` :
0 fiche) ; le compte 2 a seulement corrigé les fiches de 5 clés (lignes remplies ci-dessus : `concept:v2_audit_zwilling_1218`,
`concept:v2_ecran_krise_1217`, `concept:v2_krise_voll_1218`, `concept:v2_modell_1218`, `concept:v2_pilot_1218`). Les clés du compte 2
(`*_1219`) ne sont pas lues par le code de prod cff1236f3d : leur ordre, leurs prérequis (branches et patchs avec sha) et les « à ne pas
allumer » sont dans `docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md` (`reprise/c2-allumage-n-final-1219` @ 5cba9945ed, 53 clés, 10 à ne
pas poser dont `concept:v2_auftrag_ein_fakt_1219` et `concept:v2_projekte_deckel_1219` = Projekte, manuell ; `concept:v2_alarm_vorrang_1219`
= doublon de I94). Vérif CSS : V2 pour `concept:v2_*`, C pour les moteurs (n° 1–22 de cette liste).
**Décision C1 (notée par le compte 2) :** 15.13 `fix:v2_eskalation_katalog_1219` et 15.18 `concept:v2_audit_12_1219` dans la **même** pose,
**`concept:v2_audit_12_1219` d'abord** (la GF reste prévenue tout de suite pour Arbeitsunfall / Gesundheit : I94, 9430a45e28), **puis**
`fix:v2_eskalation_katalog_1219`.

## §A-COORD — branches du 19.12 sans verdict au relevé 03:19Z (COORD)
| Branche | sha | Verdict |
|---|---|---|
| reprise/c-skips-1219 | 8132b3580d | EN COURS (C, skips design-browser/app-pruefung) |
| reprise/quellen-reponses-1219 | d2bbaef3e3 | ABSORBÉE (section recopiée sur le bus bb60c8abdb, branche non fusionnée : base c2-a-ids) |
| reprise/raccord-verdicts-cles-1219 | 95265d8b45 | DOCS-BANC → LIVRER #173 (banc verdicts-cles-1219-browser) |
| reprise/dossier-a61-analyse-1219 | 9b47774aa8 | DOCS → LIVRER #173 (A61-DOSSIER-COUPES.md) |
| reprise/recette-pose-n-1219 | 41ebcaa173 | DOCS → LIVRER #173 (recette A33 R01–R60) |
| reprise/rollen-inventar-ps3-1219 | 2e7e0cf223 | **REMPLACÉE** (QUELLEN 04:20Z) — ses 51 Stellen sont TOUTES déjà dans l'essai 82b71f3272, apportées par 0bd0e28577 (pose-m-rollen-q 8e7fd3798c, 46 Stellen planspiel innen, arbitrage COORD), 39742937cf (6 tor) et bd80407ab4 (A35 #75) ; 16 y sont classées autrement (ANSICHTEN → tor, DOMAENE / PROFILE → zuordnung, au lieu de kein_recht) : la classification de l'essai, arbitrée par COORD, prévaut. Rien à livrer ; ne pas fusionner (elle réécrirait 16 classements et le zaehler). |

### A-oublis-0420 · SANS-VERDICT de `PROD=3da90656fb oublis.sh` (19.12 ~04:20Z) — V2-RACCORD, essai 5943522338
Méthode : merge-tree dans l'essai + contrôle ligne à ligne des ajouts (absent = ligne ajoutée introuvable dans le fichier de l'essai) + ascendance.

| branche | sha | verdict |
|---|---|---|
| reprise/mz-a53-du-1219 | e138064bbd | LIVRER = #208-final (déjà dans POSE-N) |
| reprise/c2-seul-keine-paie-jsx-492 | 7077bda172 | LIVRER → P-3 |
| reprise/c2-besoins-keine-paie-jsx-1219 | 9216dfda83 | LIVRER après rebase → P-4 (250/483 lignes déjà dedans via #220) |
| reprise/c2-int-preuves-lignes-1219 | 567d5a5245 | LIVRER → P-5 |
| reprise/planspiel2-quelle-wort-2-1219 | c52c81a218 | LIVRER → P-6 |
| reprise/c-einzustand-a53-3-1219 | 28243336d5 | LIVRER → P-7 |
| reprise/c2-int-banc-croise-1219 | 27a623fbb8 | LIVRER → P-8 |
| reprise/c2-seul-rouges-tete-3-1219 | 755c39bcbb | LIVRER après rebase → P-9 |
| reprise/v2-baenke-essai-1219 | 7945fd0c6c | LIVRER → P-10 |
| reprise/c2-int-rouges-base-b-1219 | 9ef58bdac2 | LIVRER → P-11 |
| reprise/c2-int-rouges-base-a-1219 | 89098e31c3 | LIVRER → P-12 |
| reprise/c2-int-audit-reste-1219-49 | 5ac60c6b1b | DÉJÀ DEDANS (0/507 ligne absente ; #225) |
| reprise/c2-int-audit-reste-1219-99 | c4de02cbb0 | DÉJÀ DEDANS (seul fichenIndex.json généré diffère ; #225) |
| reprise/c2-int-zwei-tabs-c2-1219-99 | de15df8d26 | DÉJÀ DEDANS (seul fichenIndex.json ; #223) |
| reprise/c2-int-fristen-fragil-1219b | 30497a3ea6 | DÉJÀ DEDANS (seul fichenIndex.json ; #222) |
| reprise/c2-int-pilot-plan-1219-99 | 9d1bb88e56 | DÉJÀ DEDANS (tête de chaîne ; seuls diffèrent fichenIndex.json et un commentaire de pilot-p3-1219.test.jsx ; #220/#231) |
| reprise/c2-int-pilot-p3-1219-99 · sens-essai-n-1219-99 · pilot-branche-1219-99 | ba9fa3e098 · 7498401325 · ddd7bb0fca | DÉJÀ DEDANS (ancêtres de 9d1bb88e56) |

### A-oublis-0425 · SANS-VERDICT de `PROD=0cfa530676 oublis.sh` (19.12 ~04:25Z) — V2-RACCORD, essai 50e7fd7b83

| branche | sha | verdict |
|---|---|---|
| reprise/c2-seul-rouges-tete-3-1219b | 870995f19e | LIVRER → P-9b (REMPLACE P-9 755c39bcbb, qui passe REMPLACÉE) |
| reprise/c2-int-audit-revue-1219-59 | a28a7b3fdb | LIVRER → P-13 |
| reprise/c2-int-solveur-reprise-1219 | ac84b42b1b | LIVRER après rebase sur P-13 → P-14 |
| reprise/c2-seul-fiches-pruefen-1219 | 43cda2aee6 | LIVRER → P-15 |
| reprise/c2-int-paie-jsx-1219 | 707a32b281 | DOCS → LIVRER P-16 |
| reprise/c2-seul-rouges-tete-3-1219 | 755c39bcbb | REMPLACÉE par 870995f19e (P-9b) |

### A-oublis-0440 · SANS-VERDICT de `PROD=0cfa530676 oublis.sh` (19.12 ~04:40Z) — V2-RACCORD, essai 286ad596a3

| branche | sha | verdict |
|---|---|---|
| reprise/planspiel2-klickzonen-1219 | 8740364df7 | LIVRER → P-17 (candidat HOTFIX ; rebase pour l'essai) |
| reprise/c2-seul-sicht-ma-tete-1219 | a6581158e4 | LIVRER → P-18 |
| reprise/c2-int-signalplan-cles-1219-tete-0f | 2e0c1e36ce | LIVRER → P-19 |
| reprise/selbst-audit-1219 | e20738a7a8 | LIVRER → P-20 |
| reprise/c2-seul-403-relance-n2-1219b-tete | 735326ab77 | LIVRER → P-21 (texte sans clé à trancher) |
| reprise/c2-seul-zeit-hotes-1219-tete | 9a4aa7a92e | LIVRER après rebase → P-22 |
| reprise/recette-r33-import-1219 | e3b00292fc | LIVRER → P-23 |
| reprise/c2-seul-aus-octet-global-1219-tete | e43327a4f1 | LIVRER → P-24 (complète #205-bis déjà dedans) |
| reprise/selbst-audit12-garde-1219 | 810169697e | DÉJÀ DEDANS (#246 88e363ee80 dans l'essai ; le commit restant n'est que l'état V2-SELBST, tenu sur le bus) |

### A-oublis-0458 · SANS-VERDICT de `PROD=0cfa530676 oublis.sh` (19.12 ~04:58Z) — V2-RACCORD, essai d3a0217aac

| branche | sha | verdict |
|---|---|---|
| reprise/mz-audit-noms-1219-v1 | 647b45a826 | DOCS-BANC → LIVRER P-25 |
| reprise/mz-namen-hotfix-1219 | f6f69172af | LIVRER (HOTFIX COORD) → P-26 ; rebase pour la pose n |
| reprise/planspiel3-cles-1219 | 8a4cc6e2a3 | LIVRER après rebase sur P-17 → P-27 (9/10 commits déjà dans P-17) |

### A-oublis-0515 · SANS-VERDICT de `PROD=0cfa530676 oublis.sh` (19.12 ~05:15Z) — V2-RACCORD, essai 94624ae905

| branche | sha | verdict |
|---|---|---|
| reprise/c2-seul-sicht-ma-hors-v2-korrektur-1219 | a274156f9e | LIVRER → P-28 |
| reprise/c2-seul-sicht-ma-hors-v2-1219 | 4bfd589bbc | REMPLACÉE par a274156f9e (ancêtre, P-28) |
| reprise/selbst-d1-recht-1219 | a295d2a157 | LIVRER après rebase → P-29 (migration 630000) |
| reprise/selbst-d4-eigene-1219 | 6dc5a6266f | LIVRER après rebase → P-30 (migration 640000, après P-29) |
| reprise/v2-banc-kopie-1219 | 3f83bf39ad | LIVRER → P-31 |
| reprise/c2-seul-ma-nur-id-1219 | e9a847e3d3 | LIVRER → P-32 |
| reprise/c2-seul-epingles-1219-tete | cb60fced42 | LIVRER → P-33 |
| reprise/c2-seul-sur-tete-1219b | 1eb6792378 | DOCS → LIVRER P-34 |
| reprise/quellen-t4-lage-1219 | 148ef6673c | WIP (QUELLEN, commit « T4 (WIP) ») — pas de numéro ; à reclasser à son PRÊT |

### A-oublis-0545 · SANS-VERDICT de `PROD=0cfa530676 oublis.sh` (19.12 ~05:45Z) — V2-RACCORD, essai 813997e1de

| branche | sha | verdict |
|---|---|---|
| reprise/p-h6-garde-1219 | 6a63c72da4 | LIVRER → P-35 |
| reprise/rouges-planspiel-null-hotfix-1219 | e07bc4deec | LIVRER (candidat HOTFIX) → P-36 |
| reprise/c-cles-corrections-1219 | 2ca81ed65c | LIVRER → P-37 |
| reprise/c2-index-besoins-1219d | 4374afd38f | LIVRER LE CONTENU SEUL → P-38 (branche de 704 commits non posable) |
| reprise/c2-int-banc-croise-b-1219-tete2 | 4675f9a9c0 | LIVRER après rebase → P-39 |
| reprise/c2-seul-allumage-post-pose-1219 | 85b6c95a49 | LIVRER → P-40 |
| reprise/c2-seul-chromium-rendu-1219 | 49fa1c7e93 | LIVRER → P-41 |
| reprise/c2-seul-gardes-derivees-1219 | 980fb33f91 | LIVRER → P-42 (déplacer besoins/ racine) |
| reprise/dossier-d3-chromium-1219 | 2f0e5ecf3c | LIVRER après rebase → P-43 |
| reprise/c2-seul-ma-nur-id-quellen-1219 | 79810f27f9 | LIVRER après rebase sur #277 → P-44 |
| reprise/c2-seul-rouges-anciens-1219-tete | 80720db4fd | LIVRER → P-45 |
| reprise/c2-seul-paie-garde-graphe-1219 | 3b9d270484 | LIVRER → P-46 |
| reprise/c2-seul-rouges-tete-nue-1219 | 1b1455a863 | LIVRER → P-47 |
| reprise/planspiel2-ablauf-gesten-1219 | c004a40634 | LIVRER → P-48 (affichage changé sans clé, à trancher) |
| reprise/c2-seul-ma-optionen-1219b-tete | ee3c5031f0 | DÉJÀ DEDANS (0/35 ligne absente) |
| reprise/pose-1219-hotfix7 | 4827b151a4 | WIP HOTFIX7 de TERRAIN (commits « WIP HOTFIX7 ») — pas de numéro, c'est le hotfix en cours |
| reprise/selbst-d2-stopp-deckel-1219 | d9b3d27627 | WIP SELBST — contient encore 640000 (refusé) ; la branche unique 650000–670000 annoncée par COORD la remplacera |

#### Arbitrage COORD ~05:45Z sur A-oublis-0545
- POSÉS par B : P-35, P-37, P-40, P-41, P-45, P-47 ; P-42 (patchs déplacés sous docs/plan-1217/compte2/besoins/I158b) ; P-38 en contenu seul.
- P-46 : en attente du VERDICT de C.
- P-36 : HOTFIX prod d'abord, puis fusion dans l'essai.
- P-48 c004a40634 : REFUSÉE telle quelle — PLANSPIEL-2 la remet sous fix:planspiel_gesten_null_1219 AUS (nouvelle branche à classer).
- REBASE : P-39 → compte 2 ; P-43 → DOSSIER ; P-44 → après la fusion I157→I156.
- reprise/selbst-d2-stopp-deckel-1219 d9b3d27627 : PÉRIMÉE, remplacée par la branche unique SELBST d124.

### A-oublis-0558 · SANS-VERDICT de `PROD=0cfa530676 oublis.sh` (19.12 ~05:58Z) — V2-RACCORD, essai 9cceb27ef3

| branche | sha | verdict |
|---|---|---|
| reprise/c2-seul-bancs-froids-1219 | 826b06371e | LIVRER → P-49 |
| reprise/recette-echt-r02-1219 | 4b2f336b28 | LIVRER → P-50 |
| reprise/selbst-a23-garde-1219 | 79de709738 | LIVRER → P-51 |
| reprise/c2-seul-referenzen20-1219 | 5007ac108d | LIVRER → P-52 |
| reprise/planspiel3-innen-form-1219 | e6c90d0126 | LIVRER → P-53 |
| reprise/rouges-probe-fest-1219 | 76c580d24f | LIVRER → P-54 |
| reprise/c2-seul-echt-2-7-1219 | 7beeed01b9 | LIVRER → P-55 |
| reprise/c2-seul-signale-anker-1219 | 49f9aa4f70 | DOCS → LIVRER P-56 |
| reprise/c2-aus-octet-global-1219-tete2 | bbbcc89a33 | LIVRER après rebase → P-57 |
| reprise/mz-namen-rallumage-1219 | 47c887900e | WIP MZ (tête « WIP banc noms sur données réelles ») — pas de numéro |

#### Arbitrage COORD ~05:59Z sur A-oublis-0558
- LIVRER : P-49, P-50, P-52, P-53 (sans clé neuve : l'intérieur est sous planspiel:innen_ansicht_1218 éteinte), P-55 ; P-51 après d124 (même passe).
- P-54 : PRÊT de ROUGES attendu. P-56 : DOSSIER applique. P-57 : rebase par le compte 2.
- reprise/mz-namen-rallumage-1219 47c887900e : WIP, PRÊT de MZ attendu.
- HOTFIX7 EN PROD (4827b151a4) → reprise/pose-1219-hotfix7 = LIVRÉE (prod) ; oublis.sh passe à PROD=4827b151a4.

### A-oublis-0605 · SANS-VERDICT de `PROD=4827b151a4 oublis.sh` (19.12 ~06:05Z) — V2-RACCORD, essai 9cceb27ef3

| branche | sha | verdict |
|---|---|---|
| reprise/c2-seul-referenzen20-cause-1219 | 9cc2db3e06 | LIVRER → P-58 (avec P-52) |
| reprise/quellen-factice-g1-1219 | 51ed7787b2 | LIVRER → P-59 (hotfix8 ou pose n, à trancher) |
| reprise/rouges-probe-fest-hotfix-1219 | c61f517826 | LIVRER (forme hotfix de P-54) → P-60 |
| reprise/c2-seul-sicht-1218-1219 | 6a4fac93ea | LIVRER → P-61 (filtre de lecteur sans clé, à trancher) |

#### Arbitrage COORD ~06:02Z sur A-oublis-0605
- P-58 : LIVRER avec P-52. P-59 (G1) : POSE N après hotfix7 dans l'essai (banc seul, pas de hotfix8).
- P-60 : PRÊT de ROUGES, entre dans le hotfix Planspiel rebasé sur 4827b151a4.
- P-61 c2-seul-sicht-1218 6a4fac93ea : RENVOYÉE — clé AUS exigée (change ce qu'un lecteur voit).
- Nouveaux numéros COORD : #293 (MZ 09c132ff2f), #294 (SELBST d45be45cf1).

### A-oublis-0615 · SANS-VERDICT de `PROD=4827b151a4 oublis.sh` (19.12 ~06:15Z) — V2-RACCORD, essai ca52029794

| branche | sha | verdict |
|---|---|---|
| reprise/recette-echt-bancs2-1219 | 4f17863d3c | LIVRER → P-62 |
| reprise/dossier-m590-corps-1219 | 7daccad7d1 | LIVRER → P-63 |
| reprise/p-planspiel-ouverture-1219 | 6604788142 | LIVRER → P-64 |
| reprise/recette-echt-bancs-1219 | 55c3f014de | LIVRER → P-65 |
| reprise/selbst-m11-vertretung-rls-1219 | 49eda7b1b4 | LIVRER → P-66 |
| reprise/planspiel-keine-fakezahlen-1219 | 831948eac6 | LIVRER (candidat HOTFIX Planspiel) → P-67 |

#### Arbitrage COORD ~06:18Z sur A-oublis-0615 (+ P-43)
- P-62 recette-echt-bancs2 : posé avec HOTFIX7b (tête 645eac526f). P-65 recette-echt-bancs : CADUQUE (remplacée par P-62).
- P-63 dossier-m590-corps : tête finale DOSSIER 24f064ea05, posée (B 08:08).
- P-64 p-planspiel-ouverture : WIP de P, après le hotfix Planspiel puis rebase.
- P-66 selbst-m11-vertretung-rls : POSÉ (e948cc9f4a).
- P-67 planspiel-keine-fakezahlen : ANNULÉ par PLANSPIEL (masquage à la source sur 4827b151a4, WIP).
- P-43 dossier-d3-chromium : ABANDONNÉ (doublon de #232).
- PROD = 1ec2cda549 (HOTFIX7b, 06:22Z) → oublis.sh passe à PROD=1ec2cda549.

### A-tri-c2-0650 · TRI de compte2/PRETS.md depuis 05:43 (ordre COORD 06:26Z) — V2-RACCORD, essai 50d9ecb7db
Déjà envoyés à B par COORD : I163, I157c, I160b, I158e, I161. Méthode : merge-tree dans l'essai, lignes ajoutées absentes, fichiers d'app, bancs rejoués si utile.

| entrée | branche @ sha | classe | verdict proposé |
|---|---|---|---|
| I141b (d) | c2-seul-rouges-anciens-3-1219 @ 68a2765af1 | (a) | LIVRER : fiche population, une seule ligne Profil → corrige registre-recette-1218 (RESTE A7) ; fusion propre |
| I146 | c2-recette-n-tete-1219 @ 8fa6f000ce | (a) | LIVRER docs+banc (.jsx.txt) ; son patch besoins n1-stand/01 (sans clé) est REMPLACÉ par 02 (I146b) : ne pas l'appliquer |
| I146b | c2-seul-faux-vert-a61-1219 @ ec0310e74e (tête, > 154bed343d) | (a) + (c) | LIVRER les 3 commits (bancs : porte A61 remplie explicitement) ; patch 02 n1-stand → liste (c) |
| I155e | c2-seul-zugang-echt-1219-tete @ 3faefb5845 | (a) | LIVRER le banc zugang-echt ; son patch praefix (besoins/I155/01) : DÉJÀ RÉGLÉ (praefixliste verte, B) |
| I158c | c2-seul-echt-13-19-1219 @ cca9e0d3b4 | (a) + (c) | LIVRER les bancs ; 4 besoins C1 → liste (c) |
| I150g | c2-prod-18-1219 @ 352919c37f | (a) | LIVRER docs (PROD-18.md) |
| I162 | c2-seul-regles-ecran-app-1219 @ ead9b54180 | (a) + (c) | LIVRER rapport + banc ; patch ecran-regeln-1219 (8 fichiers C1 hors v2) → liste (c) |
| I130d | c2-index-besoins-1219e @ e16bda726e (tête, > ec650031fb) | (a) | LIVRER (contenu seul, 2 commits) ; REMPLACE le contenu de P-38 |
| P-55 suite | c2-seul-echt-2-7-hotfix7-1219 @ eeb9ef0d40 | (a) | LIVRER : echt-i149e-bildschirme aligné sur HOTFIX7 (RESTE A6) |
| P-57 suite | c2-aus-octet-global-1219-tete2 @ 4be5efdd35 | (a) | LIVRER : fusion propre, aus-octet-global 10/10 annoncé (RESTE A8) |
| I141b (e) | c2-besoins-i141b-1219 @ 6b87cb2392 | (a) + (d) | LIVRER docs ; ses 3 patchs DÉJÀ RÉGLÉS : 01 speicher-r6 (#287, 10/10), 02 liste-karte (#296, 9/9), 03 zulaessigkeit (18/18 sur l'essai après M2 bis) |
| I150e | c2-seul-i150e-1219 @ 7bde9f88ac | (a) + (c) | LIVRER docs ; 2 patchs → liste (c) |
| I154g | c2-seul-wochen-ordnung-1219 @ 281ec5546c (tête) | (b) | CODE D'APP : wocheLesen.js sous concept:v2_wochen_ordnung_1219 AUS, lecteur strict === true ; chemin AUS identique (vérifié au diff : sans clé, l'ordre de weeks est inchangé). À REBASER : conflits c2-cles-2bis-1219.test.js (liste 63 contre 62 d'I163) + générés |
| I158 | c2-seul-regles-ecran-1219 @ 5ca67e91b8 | (b) | CODE D'APP : V2Tafel.jsx et PilotBranche.jsx affichent la date en TT.MM.JJJJ (anzeigeDatum.js) SANS clé propre (écrans sous leurs clés concept AUS, donc l'app AUS reste identique) ; patchs à la RACINE besoins/I158/ → RENVOYÉ : clé propre exigée (comme P-48, P-61) et patchs à déplacer sous docs/plan-1217/compte2/besoins/ ; prérequis du patch 02 d'I146b |
| I158d | c2-seul-liste-karte-1219 @ cd916448cb | (d) | DÉJÀ RÉGLÉ par #296 (liste-karte 9/9 et chromium 4/4 sur l'essai) ; conflit liste-karte-1219.test.js → ne pas poser ; son besoin C1 (lage_voll AN à l'octet) → liste (c) |
| I154d | c2-seul-bancs-froids-1219 @ c480842cd4 | (d) | ABANDONNÉE (C2 06:07Z) |
| I155e / SYNC 05:48 | 80720db4fd, ee3c5031f0, 4675f9a9c0 (P-39) | (d) | DÉJÀ DEDANS ; P-44 79810f27f9 REMPLACÉE par I157c |
| I154f, I154h | 486d1bc59a, c3e6bf1711 | (c) | déjà attribués à C par COORD |

### A-oublis-0700 · SANS-VERDICT de `PROD=1ec2cda549 oublis.sh` (19.12 ~07:00Z) — V2-RACCORD, essai 50d9ecb7db

| branche | sha | verdict |
|---|---|---|
| reprise/terrain-modi-echt-1219 | 75c863cee9 | LIVRER (b, à confirmer) → P-68 |
| reprise/rouges-planspiel-hotfix-4827-1219 | 4ce58c5a4b | LIVRER (HOTFIX Planspiel) → P-69, remplace P-36/P-60 |
| reprise/c2-seul-sicht-ma-nur-ich-prod-1219 | cd0879dc71 | LIVRER (candidat hotfix) → P-70 |
| reprise/c2-seul-datenwahl-repli-1219b | 9e6d4fd638 | LIVRER → P-71 |

### §A-oublis-0655 (PROD=1ec2cda549, essai ad8ba85aea) — 3 branches sans verdict
| branche | sha | verdict |
|---|---|---|
| reprise/planspiel2-hotfix-final-1219 | 0fb6eacd32 | HOTFIX en cours → P-72 : source de la clé fakezahlen absente |
| reprise/planspiel-keine-fakezahlen-quelle-1219 | 6e190c571a | HOTFIX sur l'ancienne prod → P-72 (à fusionner dans hotfix-final) |
| reprise/c2-seul-echt-rouges-1219 | cfe1c7ea32 | LIVRER → P-73 (bancs + patchs besoins) |

### §A-oublis-0700 (PROD=1ec2cda549, essai a2b2f83018) — 8 branches sans verdict
| branche | sha | verdict |
|---|---|---|
| reprise/dossier-erfunden-1219 | b46fab2caa | P-74 |
| reprise/planspiel2-gesten-fiche-1219 | 4d27a2a3ff | P-75 |
| reprise/c-d5-final-1219 | e5cf0cac0f | P-76 |
| reprise/mz-garde-a8-sanskopie-1219 | a774cc0da7 | P-77 |
| reprise/c2-aus-octet-global-1219-tete3 | aa9eac507e | P-78 |
| reprise/c2-seul-sicht-ma-nur-ich-prod-1219c | 0ef73dee69 | LIVRER EN PROD (sur hotfix7b 1ec2cda549 ; remplace -prod-1219b) |
| reprise/c2-seul-sicht-ma-nur-ich-tete-1219b | ba7bf41a33 | DÉJÀ DEDANS (diff essai = 0) |
| reprise/c2-seul-echt-rouges-1219 | 858ed99d24 | LIVRER (remplace cfe1c7ea32 ; patchs 02/03 retirés) |
| reprise/c2-aus-octet-global-1219-tete4 | 7cfe0a5415 | LIVRER P-78 (remplace tete3 aa9eac507e) |
| reprise/c2-seul-wochen-ordnung-1219b | 5d6a3e7612 | LIVRER (rebase ; remplace 281ec5546c) |
| reprise/c2-seul-repli-22-1219 | aa23e93b63 | LIVRER (R15 R16 R17 R35 lecteurs réels sous 4 clés AUS ; écran non monté) |
| reprise/c2-seul-r33-echt-1219 | 67bac470d0 | DOCS-BANC (banc R33 vraies données 32/32 ; R09 et R22 ROUGES → BESOIN C1) |
| reprise/c2-seul-gate-sweep-1219 | 84051cb7c5 | LIVRER (remplace cf4e72064d, 9684da9395) (scripts + banc seuls ; BESOIN C1 gate-sweep.json de l'app) |
| reprise/c2-seul-i161e-1219 | e810b64385 | LIVRER (remplace c2-seul-i161d-1219 41958d205f ; corrige architektur-16-1-2 ; 2 patchs C1) |
| reprise/c2-seul-datum-anzeige-1219 | 944d4625f9 | LIVRER URGENT (fix:datum_anzeige_1219 AUS, reprise regles-ecran 5ca67e91b8) |
| reprise/v2-r2-fix-1219 | c88bbb7330 | P-79 |
| reprise/terrain-klick-r2-1219 | 7b01a6a932 | P-80 |
| reprise/c2-seul-sicht-ma-nur-ich-tete-1219b | ba7bf41a33 | DÉJÀ DEDANS (diff vide avec l'essai) |

### §A-oublis-0715 (PROD=1ec2cda549, essai a75a845981) — 6 branches sans verdict
| branche | sha | verdict |
|---|---|---|
| reprise/c-paie-scripts-1219 | 893299efa4 | P-81 |
| reprise/c2-index-besoins-1219f | 54f672aa2c | P-82 |
| reprise/terrain-aus-octet-banc-f17-1219 | b6e9605869 | P-83 |
| reprise/terrain-aus-octet-zugang-1219 | 9f027c75d4 | P-84 |
| reprise/c2-seul-datum-anzeige-1219 | 280afd9b8b | P-85 |
| reprise/c2-seul-moteurs-1216-prod-1219 | f29f061004 | DOCS-BANC PROD (6 moteurs 1216 : ALLUMER, effet nul) |
| reprise/c2-seul-pilot-173-174-1219 | 229583a884 | REFUSÉE C1 07:45Z (doublon b3ccc7f817) — était : LIVRER (plan.js +1 : clé rechnungen_echt au plan pilote) |
| reprise/c2-seul-moteurs-1216-tete-1219 | 83d694ba82 | DOCS-BANC TÊTE (6 moteurs ALLUMER ; pose prod exige fix:v2_sans_kopie_1219 AN) |
| reprise/c2-seul-r22-r09-1219 | 1b6d1aced3 | BESOINS C1 (patchs R22 panne_je_fahrzeug + R09 fahrer_echt, clés AUS) |
| reprise/c2-besoins-i160g-1219 | 2bf103cb5c | BESOIN C1 (banc Chromium 02 des patchs R22/R09 ; puis ALLUMER panne_je_fahrzeug + fahrer_echt) |
| reprise/c2-index-besoins-1219f | 94a7872c7b | LIVRER (index + chaîne ; ordre : fp-00e → I161/01 → I150e/02 → I163b/02) |
| reprise/c2-seul-reinheit-r25-1219 | 912973fd03 | LIVRER URGENT (rouge RECETTE 07:33Z n°5, gedaechtnis/reinheit) |
| reprise/c2-seul-datenwahl-repli-1219c | eb13d838c7 | LIVRER (banc réancré sur I160b ; remplace -1219b 3dbc90b3c7) |
| reprise/c2-seul-allumage-21-1219 | c2aa7682ce | DOCS-BANC (21 clés : 16 ALLUMER, 5 BLEIBT AUS) |
| reprise/c2-seul-vsk-a-1219 | a5f889b827 | DOCS-BANC (§1.1 §1.2 §1.4 §2.3 §4.2 → GETESTET-PRÊT) |
| reprise/c2-seul-constats-repli-1219-d | 7f0f7bb1a7 | LIVRER (+ annahmenAB sans faux « 0 Std. bereit ») |
| reprise/c2-besoins-i157d-1219 | 014d6f0493 | BESOINS C1 (I157d/01-02 remplacent I157/01-02 ; homonyme sous ma:sicht_nur_ich_1219) |
| reprise/c2-seul-fristen-echt-1219 | aec40b7ccc (remplace 13b8598e52) | LIVRER (concept:v2_fristen_echt_1219 AUS ; fristen_fragil reste AUS, décision Chef) |
| reprise/c2-besoins-i154m-1219 | d2bfeb8743 | BESOIN C1 (patch regex paie audit-cles) |
| reprise/c2-seul-pilot-kopie-wort-1219 | 733ab79306 | LIVRER (fix:pilot_kopie_wort_1219 AUS) |
| reprise/c2-seul-i163d-1219 | 8d26d30218 (remplace d1242b8f9e) | BESOIN C1 (fix:v2_ueberwachung_datum_1219, patch Überwachung) |
| reprise/c2-bilan-2-1219 | 34cce52ead (remplace 00c2cba5f2, annexe CSS renvoyée à I154n) | DOCS (BILAN-2 : 3 GETESTET, 103 GETESTET-PRÊT, 22 VERT-SUR-KOPIE, 0 ROUGE, 33 BESOIN C1) |
| reprise/c2-seul-i161f-1219 | 006b40d5c0 | LIVRER + BESOIN C1 (fix:v2_mz_rechte_ungelesen_1219 AUS ; patch mz) |
| reprise/c2-seul-i161g-1219 | 2f6fcd3256 | ABANDONNÉE (fusion signée Claude ; remplacée par c2-seul-i161g2-1219) |
| reprise/c2-seul-constats-repli-1219-c | 4d09c673c0 | REMPLACÉE par -1219-d 7f0f7bb1a7 — était : LIVRER (remplace -1219 9469863761 et -1219-b 4632651875) |
| reprise/c2-seul-constats-repli-1219-b | 4632651875 | REMPLACÉE par -1219-c |
| reprise/mz-faux-verts-1219 | 1dab563b81 | P-86 |

### §A-oublis-0745 (PROD=1ec2cda549, essai acc4708ade)
| branche | sha | verdict |
|---|---|---|
| planspiel3-cles-essai-2-1219 | 9a442e6c0d | P-87 |
| c2/i150i-fristen-echt | 1dde3dd61e | P-88 |
| mz-kette-bestaetigt-1219 | b4614f2e9c | P-89 |
| selbst-lage-voll-1219 | 99c851dbe1 | P-90 |
| c2-seul-i161g2-1219 | 6929cb0770 | P-91 |
| reprise/c2-seul-constats-repli-1219-b | 4632651875 | compte 2 : rebase (REPONSES 07:45Z) |
| reprise/c2-seul-prevision-glossaire-1219 | d2ac981fb9 | LIVRER (concept:v2_prognose_echt_1219 AUS ; §19.2 = fix:v2_glossar_leer_1219) |
| reprise/c2-seul-prevision-glossaire-1219 | d2ac981fb9 | (a) B 07:45Z |
| 08:02 | c2 I166c | reprise/c2-besoins-i166c-1219 @ 0fd430e59a | BESOIN C1 : poser migration 20261219506321 + patch glossaire fix:v2_glossar_funktionen_1219 (AUS) ; lecteur prognoseEcht sous concept:v2_prognose_echt_1219 AUS |
| 08:05 | c2 I163e | reprise/c2-seul-wochen-ordnung-1219c @ d8bbed3ca8 | remplace wochen-ordnung-1219b ; rebasé sur 9deee3f0dd ; concept:v2_wochen_ordnung_1219 AUS |
| 08:08 | c2 I167b | reprise/c2-seul-vsk-b-1219 @ 6250b803a7 | bancs VSK-B, 0 ligne d'app ; 7 GETESTET-PRÊT |
| 08:08 | c2 I164c | reprise/c2-seul-datenwahl-repli-1219c @ 59db07c5ae | remplace eb13d838c7 (banc sans _rechte.js, wache 0 paie) |
| 08:08 | c2 I164c | reprise/c2-seul-constats-repli-1219-d @ d41a73ecbd | remplace 7f0f7bb1a7 ; conflit compteur+fichenIndex seul |
| 08:08 | c2 I166b | reprise/c2-seul-prevision-glossaire-1219b @ a2fd8eddbf | banc prognose-echt corrigé règle 07:44Z |
| 08:08 | c2 I148j | reprise/c2-besoins-i148j-1219 @ d0e191c1c4 | BESOIN C1 : 11 patchs fix:v2_datum_jahr_rest_1219 (AUS) |
| 08:08 | c2 I130f | reprise/c2-seul-i161b-1219b @ 225282cb9a | remplace i161b ; BESOIN C1 patch I161b/01 |
| 08:10 | c2 I160h | reprise/c2-besoins-i160h-1219 @ ca3369b28d | BESOIN C1 : patch R01/R08 (fix:v2_doppelt_posten_1219, fix:v2_fahrzeug_arbitrage_1219, AUS) |
| 08:11 | c2 I163e | reprise/c2-seul-wochen-ordnung-1219c @ 83237f21c9 | remplace d8bbed3ca8 (tête 7b570cd9c8 fusionnée) ; concept:v2_wochen_ordnung_1219 AUS |
| 08:17 | c2 I160h | reprise/c2-besoins-i160h-1219 @ c230730208 | remplace ca3369b28d ; BESOIN C1 patchs + 3 clés |
| 08:17 | c2 I160h | reprise/c2-seul-r33-echt-1219b @ b1497a8b1a | REMPLACÉE (par -1219c, en cours) |
| 08:17 | c2 I158g | reprise/c2-seul-r25-r44-echt-1219 @ 6dc8e48639 | REMPLACÉE (par -1219b, en correction paie) |
| 08:19 | c2 I158g | reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 | R25 bezahlt + R44 exposition (clés AUS) ; bancs sous wache 0 paie ; écart A61-texte déclaré |
| 08:20 | c2 I160h | reprise/c2-seul-r33-echt-1219c @ de6cee301c | banc r33 = tête + _rechteLokal1219.js ; wache 0 paie |
| 08:20 | c2 I160h | reprise/c2-besoins-i160h-1219 @ b538bce972 | remplace c230730208 ; BESOIN C1 r09 + I160h + 3 clés |
| 08:22 | c2 I158h | reprise/c2-seul-buehne-kern-1219 @ 20f62b28ad | outil de banc commun sans paie (_buehneKern.js) + recette |
| 08:24 | c2 I166d | reprise/c2-seul-paie-bancs-1219 @ a0e9754af6 | rollen-recht ⑤ vert (VOLLZUGRIFF_PROFILE) ; patch r8 optionnel |
| 08:26 | c2 I164c | reprise/c2-besoins-i164c-1219 @ 19e2461c4a | BESOIN C1 : patch Vergleich nicht gelesen (fix:v2_vergleich_nicht_gelesen_1219 AUS) ; ALERTE A61 vs wache bundler |
| 08:31 | c2 I163e | reprise/c2-seul-repli-22-1219b @ 8a435fb521 | remplace repli-22-1219 aa23e93b63 ; 4 clés AUS |
| 08:31 | c2 I150k | reprise/c2-seul-vsk-a-1219 @ 32213da170 | VSK B+C GETESTET-PRÊT ; fix:v2_inverse_sicht_1219 AUS (à allumer avec inverse_reel) |
| 08:33 | c2 I167b | reprise/c2-seul-zwilling-echt-zugang-1219 @ ffe39241fd | BESOIN C1 patch V2Zwilling ; fix:v2_zwilling_echt_zugang_1219 AUS |
| 08:33 | c2 I167b | reprise/c2-seul-allumage-21-paie-1219 @ 906c964c57 | CADUQUE (contenu dans zwilling-echt-zugang) |
| 08:33 | c2 I148k | reprise/c2-seul-moteurs-1216-tete-1219-c @ b15f1eaaad | banc tête sous wache 0 paie |
| 08:33 | c2 I148k | reprise/c2-seul-moteurs-1216-prod-1219-c @ 40bb5275f8 | banc prod statique (option a) |
| 08:33 | c2 I148k | reprise/c2-seul-moteurs-1216-{tete,prod}-1219-b, pilot-kopie-wort-1219-b | REMPLACÉES / CADUQUES |
| 08:34 | c2 I166c | reprise/c2-seul-prevision-glossaire-1219b @ 5dbccb1b63 | banc prognose-echt = tête + copies locales |
| 08:34 | c2 I166c | reprise/c2-besoins-i166c-1219 @ d2f5b53106 | BESOIN C1 migration 506321 + glossaire |
| 08:35 | c2 I167b | reprise/c2-seul-zwilling-echt-zugang-1219 @ e039ae6e3a | remplace ffe39241fd ; allumage-21 = tête + ④ seul |
| 08:35 | c2 I150k | reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6 | remplace 32213da170 ; bancs sans paie, MERGE_OK |
| 08:37 | c2 I148k | reprise/c2-seul-pilot-kopie-wort-1219-c @ 2e0a851e7f | référence régénérée (dérive : 3 clés pilot) ; 100/100 |
| 08:37 | c2 I148k | reprise/c2-seul-moteurs-1216-tete-1219-c @ b15f1eaaad | FACULTATIF (voie a) |
| 08:37 | c2 I164d | reprise/c2-seul-paquet-sans-paie-1219 @ 8c18c224a9 | OUTIL facultatif |
| 08:38 | c2 I148k | reprise/c2-seul-pilot-kopie-wort-1219-c @ c824bdb87d | remplace 2e0a851e7f |
| 08:38 | c2 I130f | reprise/c2-seul-i161b-1219c @ 04a026e38d | remplace i161b-1219b ; BESOIN C1 patch I161b/01 |
| 08:38 | c2 I130f | reprise/c2-seul-regles-ecran-1219b @ 4c1aa2803e | banc règles écran ; besoins/I158 V2LageVoll SANS OBJET |
| 08:40 | c2 I162 | reprise/c2-seul-scripts-wache-1219 @ f79c7654a0 | 3 scripts conformes sous wache (docs seulement) |
| 08:41 | c2 I160i | reprise/c2-besoins-i160i-1219 @ 2d8fdab1f8 | BESOIN C1 : 4 patchs requis (lecture directe) + 3 facultatifs |
| 08:42 | c2 I163e | reprise/c2-seul-datum-anzeige-1219b @ 4833e8cb99 | 7 dates c2 sous fix:datum_anzeige_1219 |
| 08:42 | c2 I166c | reprise/c2-seul-prevision-glossaire-1219b @ bbafdb85fb | remplace 5dbccb1b63 |
| 08:42 | c2 I166c | reprise/c2-besoins-i166c-1219 @ c30181c0bb | remplace d2f5b53106 ; BESOIN C1 migration + glossaire |
| 08:44 | c2 I160i | reprise/c2-besoins-i160i-1219 @ 7423b8d06b | remplace 2d8fdab1f8 ; 4 patchs à appliquer, 3 facultatifs |
| 08:44 | c2 I161g | reprise/c2-seul-i161g-1219c @ 29b57e706d | remplace i161f/i161g2 ; BESOIN C1 patchs heute-zuerst + mz-kopf |
| 08:44 | c2 I161f/g | i161f 006b40d5c0, i161g2 6929cb0770, 4eb3e4ba3c | REMPLACÉES par i161g-1219c |
| 08:46 | c2 I163f | reprise/c2-seul-zugang-chromium-1219 @ f5aa5ec39d | NON PROUVÉ ; BESOIN C1 : lancer le banc |
| 08:47 | c2 I154n | reprise/c2-seul-css-cle-1219 @ 9c3ae6a871 | recensement CSS sans clé ; BESOIN C1 patch lage-f12 sous zugang_c1 |
| 08:49 | c2 I165 | reprise/c2-prod-r0-controle-1219 @ 41d9606d70 | contrôle prod R0 ; plantage 01 déjà corrigé en prod 5ad3b1a410 ; BESOIN C1 dates (I158c, I163d) + patch 03 |
| 08:50 | c2 I158i | reprise/c2-seul-bancs-sans-paie-1219-{a,b,c,d,e} @ 24a1d8db7d/c4bac2db4b/6f82efcdf1/bc7b2e7c0c/816aa54260 | bancs c2 sans paie (BUEHNE-KERN) ; LOHN /i ; BESOIN C1 sans-kopie + aus-octet-global |
| 08:51 | c2 I146e | reprise/c2-seul-rouges-herites-1219 @ 2a943bd5ac | k436-gemeldet ; BESOIN C1 patch planspiel |
| 08:51 | c2 I154o | reprise/c2-seul-erfunden-1219 @ fe4ac5f130 | erfunden-experte ③ ; BESOIN C1 patch fix:lage_voll_c1_1219 an |
| 08:54 | c2 I158i (maj) | reprise/c2-seul-bancs-sans-paie-1219-{a,b,e} @ b1da3cebe2/7c51800992/3f0257f48f | LOHN intacte + test /i avant lecture |
| 08:55 | c2 I150l | reprise/c2-bilan-3-1219 @ 9dce49aadc | BILAN-3 : 100 GETESTET /161, 1 ROUGE §10.2, 35 BESOIN C1 |
| 08:55 | c2 I148l | reprise/c2-seul-constats-vsk-1219 @ 86152c62b9 | Tafel puces fraîcheur sous fix:v2_tafel_quellen_frische_1219 ; qualis voulu |
| 08:55 | c2 I146e (maj) | reprise/c2-seul-rouges-herites-1219 @ 474c79049d | k436 sans lecture paie ; BESOIN C1 patch planspiel |
| 08:55 | c2 I165 (maj) | reprise/c2-prod-r0-controle-1219 @ f022e47ce2 | rejeu prod 5ad3b1a410 7/7 ; BESOIN C1 I158c+I163d en prod, patch 03 |
| 08:55 | c2 I162b | reprise/c2-seul-a61-bancs-1219 @ f8ac643ced | REMPLACÉE (doublon I157c/I157e) — ne pas poser |
| 08:58 | c2 I150m | reprise/c2-seul-lage-10-2-1219 @ cef3340386 | §10.2 banc périmé corrigé ; BESOIN C1 allumer fix:lage_voll_c1_1219 en prod |
| 08:59 | c2 I146f | reprise/c2-seul-rouges-droits-1219 @ 92b939dfd7 | rechte-matrix périmé (porte non affaiblie), rollen-recht corrigé, katalog1217 à régénérer ; BESOIN C1 patch + générateur |
| 08:59 | c2 I148m | reprise/c2-seul-tafel-a06-1219 @ ef91d0caab | tafel-a06-6 banc périmé (9f027c75d4) |
| 09:00 | c2 I161g | reprise/c2-seul-i161g-1219c @ f398f31d08 | MZ droits non lus + en-tête (A') ; conflit fichenIndex seul ; BESOIN C1 2 patchs |
| 09:01 | c2 I167c | reprise/c2-seul-vsk-r45-r58-1219 @ 871f95b0fd | R45 prêt, R58 fgEcht sous concept:v2_fg_echt_1219 ; BESOIN C1 patch anschluss ; zulaessigkeit sans objet |
| 09:01 | c2 I163g | reprise/c2-seul-vsk-reste-1219 @ af1365ef17 | R59 niveaux 1–5 GETESTET-PRÊT ; 0 VERT-SUR-KOPIE restant |
| 09:01 | c2 I161g (maj) | reprise/c2-seul-i161g-1219c @ 0f28f93f8d | sans conflit sur la tête |
| 09:03 | c2 I148n | reprise/c2-seul-audit-fiches-1219 @ ca6530bccf | audit des fiches c2 : 72/72 ; 4 fiches de branches à corriger (I170) |
| 09:06 | c2 I146g | reprise/c2-seul-von-profil-1219 @ cbe8f6a071 | von_profil 'chefin' en dur : patch migration 506322 (trace seulement) ; avant fix:selbst_recht_1219 AN |
| 09:07 | c2 I163h | reprise/c2-seul-sans-kopie-wache-1219 @ b8a533f9ab | 4 bancs vérifiables sous wache ; INCIDENT paie déclaré (lecture possible par c2Schluessel de la tête) → poser bancs-sans-paie -a/-b en priorité |
| 09:08 | c2 I166e | reprise/c2-besoins-i166e-1219 @ cb8cd599b1 | 33 BESOIN classés ; aufenthalt sous fix:v2_aufenthalt_grenze_1219 ; R28 R36 prêts |
| 09:09 | c2 I150o | reprise/c2-seul-vsk-a-1219 @ 6868796b28 | SÉCURITÉ inverse_sicht : sans conflit sur f6a860c6f8 |
| 09:09 | c2 I165b | reprise/c2-plan-allumage-prod-1219 @ 363aeba13e | plan d'allumage prod A→E |
| 09:10 | c2 I160j | reprise/c2-besoins-i160j-1219 @ 16c30f5df8 | PAIE_NAME /i : patchs 01 (C) + 02 (c2) même train |
| 09:13 | c2 I167d | reprise/c2-seul-vsk-r45-r58-1219 @ 22e8d76059 | R58 prouvé à l'écran (FgEcht, Chromium 6/6, 0 paie) ; BESOIN C1 patchs 01 + 03 hôte |
| 09:13 | c2 I163i | reprise/c2-seul-rolldown-paie-1219 @ 82a63e2866 | greffon rolldown paie (patch C1) : 10 remplacés, 0 chargés |
| 09:13 | c2 I160j (maj) | reprise/c2-besoins-i160j-1219 @ ec81f27bd9 | rejeu sous wache : 14 prouvés, 12 non prouvés |
| 09:14 | c2 I169 | reprise/c2-seul-heute-zuerst-reste-1219 @ f69fb26573 | Heute zuerst l.124 (patch C1 01-02) ; architektur n°5 retrait VOULU, banc + §1b corrigés |
| 09:16 | c2 I160k | reprise/c2-seul-paie-name-i-1219 @ 32300e1ecc | PAIE_NAME /i côté c2 + graphe.mjs ; même train que I160j/01 |
| 09:17 | c2 I167e | reprise/c2-seul-vsk-r45-r58-1219 @ 6659768ea0 | hôte FgEcht autorisé par l'architecture ; pose 01 puis 03 |
| 09:19 | c2 I170 | 054e3b5e0c / 4fd7345187 / 6a7d672e26 / 079fae2820 | 4 fiches complétées ; delta-n et langsam en conflit préexistant (à refaire) |
| 09:21 | c2 I169b | reprise/c2-seul-heute-zuerst-reste-1219 @ b3873747aa | patchs audit-10-4 + heute-zuerst-host-chromium sans paie |
| 09:22 | c2 I163j | reprise/c2-seul-wache-transitif-1219 @ 1c6a1c643c | 4 bancs c2 sous wache + 5 patchs REPRISE (dont sicht-1218 lecture paie) |
| 09:23 | c2 I130f | i161b-1219d 2fc3c7d024 ; regles-ecran-1219b 4c1aa2803e ; index-besoins-1219g b829537a7d | index et ordre de pose c2 à jour |
| 09:23 | c2 I172 | reprise/c2-seul-garde-ausfuehrung-ma-1219 @ ac3569d1d9 | SÉCURITÉ Ausführung MA : pas de fuite (PGlite 6/6) ; constats_repli à poser |
| 09:23 | c2 I171 | reprise/c2-seul-garde-hotes-1219 @ 1e9880854d | garde hôtes efficace sans lire la paie ; version tête lit dist/Lohn* : ne pas lancer |
| 09:25 | c2 I170 | reprise/c2-seul-empreintes-1219 @ e9416168a8 | 3 empreintes : changements C1 voulus (9f027c75d4, 553798cb01) |
| 09:25 | c2 I166f | reprise/c2-seul-modi-echt-1219 @ 8e770b4f2a | modi-echt banc périmé corrigé, 13/13 sous wache |
| 09:25 | c2 I172b | reprise/c2-seul-constats-repli-1219-d @ 875a9075fe | constats_repli sans conflit sur f6a860c6f8 |
| 09:27 | c2 I150p | reprise/c2-prod-r0-controle-1219 @ a32219d730 | prod 21309d3a82 : R0+R1 7/7, Planspiel invisible au MA |
| 09:30 | c2 I172c | r25-r44-echt-1219b @ 06ecfa6582 ; repli-22-1219b @ ee7e566eda | sans conflit sur la tête ; pose A puis B (compteurs) |
| 09:30 | c2 | c2-seul-pilot-kopie-wort-1219-b, c2-seul-moteurs-1216-tete-1219-b, c2-seul-moteurs-1216-prod-1219-b | REMPLACÉES par -c — ne pas poser |

| 09:32Z | c2 | I154p 05f065336b PRÊT (patch C1 daumen ; chromium NON PROUVÉ sans paie) · I164e 0d5d3a05b4 PRÊT (post-pose NON PROUVÉ, besoin woche.js) · déclaration paie I154n |
| 09:35Z | c2 | I150p f5f59e6b19 rejeu wache PROUVÉ · I174b 5be759e566 + moteurs -d e22b4e253d · I172c-bis 67bf8b58b0 repli-22-echt PROUVÉ |
| 09:36Z | c2 | I163k 863b1a9d86 PRÊT : _rechte.js sans paie (patch C1), 21 bancs prouvés sous wache ; gesamt ④/vergleich-r11 = décision C1 (woche.js) |
| 09:48Z | c2 | I175 dbe81d06cb (D-2) · I164g c8813ae550 · I150r 0dda3a66f9 · I176 7a9fbf22af · I174d 2eb2c0882c — tous PRÊT, prouvés sous wache |
