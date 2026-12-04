# A1 — intégration 4 (M10-A1, REPRISE) — rapport tenu au fil de l'eau

**État : EN COURS — bancs lourds sous le verrou en train de tourner (pris 13:40Z). Tête poussée : `m10/a-integration-4-1204` @e0e2975aed.**
Base : prod `origin/m3/hotfix-pjband-1204` @ecb654f141. Worktree /home/user/wt/integration-4 (sparse : docs/AUTOPILOT retiré pour le disque, sauf VT2609/WELT-VOLL-DUMP.json remis pour audit-schirm-rendu). Rien posé, rien lu en staging/prod.

## 1. Repris de l'agent précédent (jugé)
- 8 commits M10-A1 sur ecb654f141, tous gardés (juste) : bb23fb6ea6 intégration 3 (T9+T2+G2) · 464c102533 T4+T5 (conflits T2×T4+T5 composés) · 59da8f4d4d T10 · 8cd133e441 T0 · 9ce2841626 T13 · ed7f3ffd1b migration 20261204200010 + banc · e971f14f1b revert de l'ancien G1 · 77efddccac « WIP passation » = migration 20261204201900 (plafond G2) + inverse + banc + manifeste + liste vertretung (juste ; jamais exécuté avant cette reprise → exécuté, voir §4).
- Générateur de 201900 : /home/user/rapports/A/RELAIS-integration-4-deckel.py (et scratchpad/gen/deckel.py) : gardés. Extraits SQL G2.sql, v_g2.sql, v_t0.sql, scan-G2.txt : gardés (scratchpad).
- Ses logs (scratchpad/logs) lus et non relancés : light-utc / light-berlin (bancs pglite lancés SANS verrou → rouges de temps), g2-utc-1 (EXIT 1, « Worker exited unexpectedly », 12/22 : rejoué un fichier à la fois sous verrou), deckel-utc-1 (21/22 ; ⑤ temps rouge 2 165 ms, avec passage AUS lui-même à 2 085 ms : machine chargée — rejoué).
- Retiré : rien.

## 2. Corrigé dans cette reprise (commits M10-A1)
- 354e6b2dd7 T10 : commentaire zwillingLernenKomplett.js:84 (« (?<! ») reformulé — hf-ios/garde-statique rouge avant (1/3), vert après (3/3).
- 80733d6a9b T4a : cron `fuhrpark-fs-60` minute 29 → 27 (20261204200110 corrigée en place, non posée ; la fonction ne juge que l'heure Berlin) ; fiche.
- d6cff2186e T4+T5 : les 6 inverses 200100…200150 refusent 55000 sous clé AN ; banc neuf a1-t45-inverse-garde-1204-pglite (rouge sur les inverses d'origine via A1_INV_DIR).
- 430d760858 bancs composés T2×T4+T5 : netz-draht-qe-1202 ④ attend `drahtKatalog(qeAn, t2, t45)` ; t45-client-aus-an : md5 « hier » du Netz pris sur une base contenant T2 (seul écart prouvé par diff JSON : `LAUF_VERSION` 2026-12-04.1 de T2). Rouges avant (3), verts après (30/30).
- e0e2975aed bancs T4+T5 : clés du lot éteintes avant de jouer un inverse (une ligne ajoutée par banc).
- c9c4658368 puis RETOUR cf921b0471 : essai « Mindestbestand → dispo:material sous AN » (consigne M3) retiré, raison prouvée sous verrou : fan-out de dispo:material → passage au volume 1 882 ms (> 1 s) et 2 cas rouges ; relever la borne est interdit. Conséquence : `material:bestand_niedrig_server_1204` livrée NON allumable (AUS = destinataire d'aujourd'hui) jusqu'à la décision de la propriétaire.
- e3e3ba83ac banc netz-1c-vorschlaege-pglite ⑧ : 6 → 7 fonctions tagesbericht_netz_* (+ tagesbericht_netz_antrag_arten de T2, nom exigé) ; rouge sous verrou avant, aucune assertion retirée.

## 3. Branches anciennes hors prod (« rien ne se perd »)
| branche | tête | sort |
|---|---|---|
| m10/zw-eskalation-1204 (G2) | 70b43c430d | intégrée (via intégration 3) dans m10/a-integration-4-1204 |
| m10/zw-starter-server-1204 (T2) | c375f2172e | intégrée (via intégration 3) |
| m10/zw-was-waere-komplett-1204 (T9) | 88189d7445 | intégrée (via intégration 3) |
| m10/zw-integration-3-1204 | 7d069b40e0 | intégrée (bb23fb6ea6) |
| m10/zw-waechter-signale-1204 (T4+T5) | f21546d428 | intégrée (464c102533) + corrections §2 |
| m10/zw-lernen-komplett-1204 (T10) | 0074f262d4 | intégrée (59da8f4d4d) + correction §2 |
| m10/zw-geld-stufe1-1204 (T0) | 2266dff1fe | intégrée (8cd133e441) + 20261204200010 |
| m10/zw-katalog-qe-1204 (T13) | 79caa9e894 | intégrée (9ce2841626) |
| m10/zw-rejeu-global-1204 (ancien G1) | 2cbe0e7807 | ÉCARTÉE : arrivée par train13, retirée par revert e971f14f1b (banc ③ AN rouge, renvoyée par M3) ; G1-bis (A2) non livré. Pour la réintégrer : fusionner G1-bis puis reverter e971f14f1b |

## 4. Bancs (en cours — complétés à la fin)
- Légers UTC (198 fichiers : tagesbericht, zwilling, t45, hf-ios, chunks) : 194/197 fichiers, 2 973 tests verts ; rouges = audit-schirm-rendu (fixture absente du worktree sparse → remise : 570/570), classeur-ops et was-waere-komplett-tempo (temps, machine chargée → rejoués sous verrou).
- Lourds sous verrou : en cours.

## 5. Intégration 5
`git ls-remote origin 'refs/heads/m10/a-*'` (13:25Z) : a-t12, a-t14, a-t17-eskalation, a-t6a, a-t7 — toutes en tête « WIP passation … pas fini, ne pas relire ». Aucun lot A livré vert : intégration 5 pas commencée.
