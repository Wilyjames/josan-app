# SUIVI JUSQU'EN PRODUCTION — grand chantier M10 (04.12)

Ordre de la propriétaire (04.12 ~13:50 UTC) : « tu rassembles et unis tout, rien ne se perd, tu fais le suivi, et tu t'arranges pour que tout ce qui a été programmé aille en production. »
Chemin unique vers la prod (règle §1, inchangée) : lot → branche verte UTC + Berlin → relecture indépendante → branche d'intégration de l'équipe → **M3** relit, pose staging → prod (cmp paie avant/après), puis allume les clés une à une. M10 ne pose rien ; M10 suit chaque ligne jusqu'à « allumé ».

Colonnes : lot · branche @tête · état (en cours / WIP / livré / relu / intégré / remis à M3 / posé / allumé) · migrations · clés (AUS) · intégré dans · remarque. Mis à jour par M10 à chaque point horaire.

## Déjà en production (rien à faire)
L, R, QV-2, S, P, S-2, P-2, F1…F1-quater, G3 (lus/allumés selon ETAT). Branches m10/zw-jumeau-1203, zw-jumeau-2-1204, zw-lernen-1203, zw-rejeu-1203, zw-qv2-1203, zw-signal-schwelle-1204, zw-schwelle-zwilling-1204, zw-steuerung-tempo-1204, zw-steuerung-feinschliff-1204, zw-reglage-schutz-1204, zw-gleichlauf-signal-weg-1204, zw-e2e-1204 : 0 commit hors prod (vérifié 04.12 13:50 UTC).

## Livré, pas encore en prod — à porter par l'intégration 4 (A1)
| lot | branche @tête | état | migrations | intégré dans |
|---|---|---|---|---|
| G2 escalade | m10/zw-eskalation-1204 @70b43c430d | livré, relu GO avec remarques (pire cas 980 ms → ≤ 700) | 20261204100050 | intégration 4 (A1) |
| T0 argent ≤ 1 | m10/zw-geld-stufe1-1204 @2266dff1fe | livré, relu GO avec remarques | 20261204200000 + 200010 (à écrire : verlauf = G2 + T0) | intégration 4 |
| T2 starter serveur | m10/zw-starter-server-1204 @c375f2172e | livré, relu GO avec remarques | 200200–200230 + edge netz-vorschlaege | intégration 4 |
| T4+T5 gardiens | m10/zw-waechter-signale-1204 @f21546d428 | livré, relu GO avec 2 corrections avant pose | 200100–200150 | intégration 4 |
| T9 was wäre | m10/zw-was-waere-komplett-1204 @88189d7445 | livré, relu GO | — | intégration 4 |
| T10 lernen | m10/zw-lernen-komplett-1204 @0074f262d4 | relu NON en l'état (1 ligne) | — | intégration 4 |
| T13 catalogue Q-E | m10/zw-katalog-qe-1204 @79caa9e894 | livré, relu GO avec remarques | — | intégration 4 |
| intégration 3 | m10/zw-integration-3-1204 @7d069b40e0 | remplacée par l'intégration 4 | — | intégration 4 |
| G1 (ancien) | m10/zw-rejeu-global-1204 @2cbe0e7807 | renvoyé par M3 (banc ③) | — | G1-bis (A2) |

## En cours — équipe A (jumeau), agents Opus 5.5
| lot | branche | migrations réservées | clés |
|---|---|---|---|
| A1 intégration 4 → 5 | m10/a-integration-4-1204 (livraison sous m10/zw-integration-4-1204) | 200010, 201900–201990 | — |
| A2 G1-bis | m10/a-g1bis-1204 @0a43c1f225 LIVRÉ (Worker + greffes f20ec4792b ; banc ③ CPU×4 vert UTC+Berlin en --seul, borne 50 ms intacte ; build 140 ; clé client AUS) | — | zwilling:rejeu_global_1204 |
| A3 T14 paie par étape | m10/a-t14-1204 | 200300–200390 | netz:paie_schritt_1204, netz:kunde_stufe3_1204, netz:stufe3_vorschlag_1204 |
| A4 T16 Verteilung | m10/a-t16-verteilung-1204 @d3f78dd6e8 LIVRÉ (vert UTC+Berlin, Chromium 1/1, build 140, porte visuelle : 24 captures ; migration 200500 + inverse ; clés netz:verteilung_1204, zwilling:verteilung_1204 AUS) | 200500–200590 | netz:verteilung_1204, zwilling:verteilung_1204 |
| A5 T1 fin observée | m10/a-t1-1204 (+ version parallèle m10/zw-schritt-ende-1204 @2c68807f89, à fondre) | 200400–200490 | netz:schritt_ende_1204 |
| A6 T3 une sonnerie | m10/a-t3-1204 @710b83d430 LIVRÉ, POSABLE (19:20Z) : PGlite 10/10, 4 voisins 26/26, 759/759, Chromium 5/5 en UTC+Berlin ; manifeste 0 écart ; build 140 ; eslint 0 ; AUS md5 inchangé ; décision 73 faite ; 75 préparée pour T3-bis ; 74/76/77 dans la fiche. Pour M3 : index non concurrently (bloque les écritures sur notifications pendant la construction) ; compter avant, en lecture seule | 200600–200690 | netz:signal_einmal_1204 |
| A7 T6a seuils | m10/a-t6a-1204 @6efe659f62 LIVRÉ (vert UTC+Berlin, build 140 ; migration 200700 + inverse ; gardiens pas encore branchés → A1) | 200700–200790 | — |
| A8 T7 réglage de fonction | m10/a-t7-1204 @d63dabb36c LIVRÉ (vert UTC+Berlin, Chromium 1/1, build 140 ; base = prod + T9, donc porte l'ancien G1 via train13 : à retirer par A1) | 200900–200990 | zwilling:funktion_regler_1204 |
| A9 T8 Steuerung d'étape | m10/a-t8-1204 @ef4faf6f4a LIVRÉ AVEC RÉSERVE (lot vert UTC+Berlin ; voisins/build/eslint/manifest Berlin manquants ; pas de banc Chromium 390/1280 ni CPU×4 — demandés à A9) | 201000–201090 | — |
| A10 T11 cockpit pour tous + pause | m10/a-t11-1204 @b97d231ab8 LIVRÉ 14:3xZ (vert UTC+Berlin, build 140 ; l.355 NetzCockpit à amender par A1 avant pause_fragt ; rapport A/t11.md) | 201100–201190 | netz:cockpit_alle_1204, netz:pause_fragt_1204 |
| A11 T12 fusion Q-F | m10/a-t12-1204 @fc01fd03f8 LIVRÉ (vert UTC+Berlin, Chromium 2/2, build 140 ; clé client zwilling:kette_fusion_1204, sans migration) | 201200–201290 | zwilling:kette_fusion_1204 |
| A12 T15 règles serveur | m10/a-t15-1204 @59dd2d6297 LIVRÉ (30/30 UTC+Berlin ; migration 201300 + inverse ; clé fuhrpark:fuehrerschein_d2_1204 AUS ; accroches S103 + redéploiement netz-vorschlaege à poser par l'intégrateur ; sans écran) | 201300–201390 | fuhrpark:fuehrerschein_d2_1204 |
| A13 T17 escalade par Ablauf | m10/a-t17-eskalation-1204 @78e0c249ff LIVRÉ (vert UTC+Berlin, build 140 ; migration 201400 = minute 14 interdite → renuméroter ; 3 lignes moteur à poser par A1) | 201400–201490 | — |
| A14 T6b canal + heures calmes | m10/a-t6b-1204 | 200800–200890 | netz:signal_kanal_1204 (+ cron netz-signal-digest pour M3) |
| A15 relecture A + B | rapport GRAND-CHANTIER/A/relecture.md | — | — |
Chemin : chaque lot fini → relecture A15 → intégration 5 (A1) → M3.

## En cours — équipe C (Offenbach), agents Opus 5.5
| lot | branche | rôle |
|---|---|---|
| C1 circuit PGlite | m10/c-circuit-pglite-1204 @9b2c3f24a1 LIVRÉ (bancs seuls : 9 verts + 5 rouges voulus C1-D1/2/3/4/6, UTC+Berlin ; corrections → C5) | preuve serveur, défauts → DEFAUTS.md |
| C2 circuit Chromium | m10/c-circuit-chromium-1204 @93f88b1588 LIVRÉ (bancs seuls ; 28 verts + 14 rouges voulus = 7 défauts × 2 largeurs, UTC+Berlin ; 6 défauts visuels V-C2 chez M9/M11/M12/M13) | preuve à l'écran 390/1280 |
| C3 e-mail et Verlauf | m10/c-mail-verlauf-1204 @7e227f4e6c LIVRÉ (bancs seuls : 31 verts + 12 rouges voulus D-C3-1 à 10, UTC+Berlin ; corrections → C5, fichiers M12) | Graph simulé, 9 défauts D-C3-1…9 |
| C4 Tracker et Lose | m10/c-tracker-lose-1204 | Nachtrag-Tracker, LV & Lose |
| C5 fiche + corrections + intégration | m10/c-integration-1204 @873c8ae212 LIVRÉ 21:05Z (C1–C4 fusionnés ; base ecb654f141 → à mettre sur la prod 9011ce845a ; projekte 1296 verts + 10 rouges voulus sous AUS, mail/OF/C1/C5 PGlite 255 verts, lib/dokument 587/587, UTC+Berlin ; build 140 ; Chromium C2 non rejoué ; 3 migrations 202010/202020/202030 + inverses ; edge ln-mail à redéployer ; fichiers de M11/M12/M13 touchés → arbitrage M3) | seule à corriger le code ; liste manque/casse/corrigé/reste |
Chemin : défauts → corrections C5 (un par commit, rouge→vert) → intégration C → M3. Fiche « ce que la propriétaire doit saisir » : GRAND-CHANTIER/C/FICHE-PROPRIETAIRE.md.

## Équipe B (erreurs de circuit), sessions séparées Opus 5.5
| lot | branche @tête | état |
|---|---|---|
| B1 plan-dispo | m10/b-plan-dispo-1204 @c9e5fd6d90 | livré (5 corrigés, 3 transmis à M3) + décisions 1 et 3 faites (14:08Z) : clés neuves einsatzsteuerung:avis_eine_pro_woche_1204 et planung:fond_lesen_ohne_cas_1204, AUS, sans migration ; build 140 |
| B2 ln-rechnung | m10/b-ln-rechnung-1204 @0778825ac8 | livré 14:07Z (10 défauts corrigés, 37/37 UTC+Berlin, merge-tree 0 conflit avec m13/ln-format, m12/projekt-format, m12/ln-mail-revoke, build 140) ; 7 transmis dans B/A-TRANSMETTRE.md (T1 → M3, T2–T5 Lexoffice → M9, T6–T7 questions propriétaire) |
| B3 projekte-nachtrag | m10/b-projekte-nachtrag-1204 @084e306211 | LIVRÉ (corrections avec bancs rouge→vert UTC+Berlin, merge-tree propre avec m11/projekt-format ; porte visuelle 8/8, captures B3/) |
| B4 personal-rechte | m10/b-personal-rechte-1204 @e1c62be8d3 | LIVRÉ (rechte_rt + décisions 10–12 ; clés AUS rechte:rt_wieder_lesen_1204, verwaltung:nicht_planbar_rueckzug_1204 ; Berlin 239/239, UTC 238/239 : stamm-oeffnen-browser instable en passe longue, vert seul ×2 ; congés/Jahreswechsel → M3) |
| B5 echtzeit-nav | m10/b-echtzeit-nav-1204 @de51775d0f | livré (2 corrigés, 2 transmis) |
Chemin : relecture A15 → intégration B (M10) → M3. Défauts pour M3 : B/A-TRANSMETTRE.md.

## Hors grand chantier, à ne pas perdre
- m10/anciens39-worker-1204 @f0507d91d0 (banc anciens-39 / a1-stamm-konten-404, demandé par M3 le 04.12 07:19) : 1 commit hors prod, base ancienne 42078153f4 → à faire reprendre par M3 ou à rebaser ; M10 le signale.

## Questions ouvertes pour la propriétaire (groupées, M10 ne tranche pas sans délégation)
Voir ETAT.md et les passations (GRAND-CHANTIER/A|C/passations/). Les principales : kunde plafonné à 1 (T0) ou libéré (T14) ; Mindestbestand → porteur du jour de material_logistik ; signature bureau jugée aussi au serveur avant l'envoi du LN ; LN né avant la lettre F/K/L/M : numéro après coup ? ; « still / digest » aussi pour les escalades Leitung / GF ; heures calmes et jours calmes.

## Fusion avec l'ancien conteneur M10 (≈15:15Z)
Plan : GRAND-CHANTIER/ANCIEN-CONTENEUR/FUSION.md (+ 4 rapports). Deux versions par lot, mêmes numéros de migration → une seule gardée par lot, tranché par A1 (intégrateur). Bases proposées : T14 = ancien conteneur d2f917e5c6 (+ greffes A3) ; G1-bis = A2 (+ greffes f20ec4792b) ; T1 = A5 435af2b272 (+ greffe 200430 après T2, depuis 2c68807f89) ; T16 = A4 (+ vérifications a611b3562d). Transmis à A1, A2, A3, A4.
