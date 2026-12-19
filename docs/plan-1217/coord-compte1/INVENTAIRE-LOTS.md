# INVENTAIRE COMPLET DES LOTS (branches reprise/* et archive/* modifiées depuis le 12.12.2026)

Calculé par COORD compte 1 le 19.12.2026 vers 09:55Z, avec git seulement (aucun fichier de paie lu).

Statut de chaque lot :
- **PROD** : ancêtre de la prod e975655dc8 ;
- **ESSAI** : ancêtre de l'essai pose n 3bacf4b2ad, mais pas encore en prod ;
- **AUCUN** : ni en prod, ni dans l'essai.

Un lot AUCUN n'est pas forcément oublié : il a pu être remplacé, écarté avec une raison, interdit, ou rester un WIP. **Chaque ligne AUCUN doit recevoir un verdict écrit** (à poser / remplacé par X / écarté pour la raison Y). C'est la règle « zéro lot oublié » du Chef.

Le classement par fenêtre se fait sur le nom de la branche, il peut donc se tromper. Les lots du compte 2 et ceux qui n'ont pas de préfixe reconnu sont regroupés sous COMPTE2 (préfixe c2-) ou AUTRE. Croise avec compte2/SUIVI-1219.md.

Totaux : 1155 branches · PROD 290 · ESSAI 496 · AUCUN 369.

## COORD — 7 branches (PROD 6, ESSAI 0, AUCUN 1)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/plan-1217 | f3972be57f | 2026-12-19T10:49 | c2: PRÊT I168 (09:49Z) |
| PROD | reprise/hotfix-prod-lotb-1219 | 5ad3b1a410 | 2026-12-19T08:54 | Merge commit '55817bfd2a' into HEAD |
| PROD | reprise/hotfix-prod-uuid-1219 | caa573cb95 | 2026-12-19T09:23 | Merge branch 'reprise/hotfix-uuid-vide-1219' of https://github.com/Wilyjames/josan-app into HEAD |
| PROD | reprise/hotfix-prod-lotd-1219 | 43a3f1851e | 2026-12-19T09:39 | Merge branch 'reprise/dossier-faux-verts-d-1219' of https://github.com/Wilyjames/josan-app into HEAD |
| PROD | reprise/hotfix-planspiel-1219 | 21309d3a82 | 2026-12-19T09:48 | Merge commit '43a3f1851e' into HEAD |
| PROD | reprise/hotfix-prod-selbst-1219 | 9d0a695fed | 2026-12-19T10:09 | Merge commit '628d94c7fb' into reprise/hotfix-prod-selbst-1219 |
| PROD | reprise/hotfix-prod-basis-1219 | e975655dc8 | 2026-12-19T10:24 | Merge commit '1f174f8b3c' into HEAD |

## B — 74 branches (PROD 56, ESSAI 8, AUCUN 10)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/pose-1216-c | 02bb76aa1f | 2026-12-16T10:02 | pose 1216-c : prod sans ABL lot 1 (design + FIX-SERVEUR) ; générés par script |
| AUCUN | reprise/b53-auto-max-nachzug-1217 | edbfe25f8d | 2026-12-18T14:41 | État de la fenêtre B : réécrit proprement (LOT 53 et C5 livrés) |
| AUCUN | reprise/b57-pont-res-1218 | 71a7763f27 | 2026-12-18T18:03 | état B : sha du LOT 57 |
| AUCUN | reprise/b58-pont-plan-1218 | ef63301812 | 2026-12-18T19:08 | état B : sha du LOT 58 |
| AUCUN | reprise/b59-pont-netz-1218 | 78f8a7c2f6 | 2026-12-18T19:12 | B59 WIP : rapport, état |
| AUCUN | reprise/b-garde-paie-1218 | e27ce30743 | 2026-12-18T19:25 | Correctif gardes paie : renommer ce qui n'est pas de la paie (vernetzung wirkung/paie.js, paieReprise.js, banc |
| AUCUN | reprise/b-garde-paie-k-1218 | a4703a3771 | 2026-12-18T19:46 | B : état (correctif gardes paie PRÊT) |
| AUCUN | reprise/pose-m-rollen-mz-1218 | 45481e7282 | 2026-12-19T00:32 | rollen-inventar : V2-MZ modell.js VOLLER_BLICK ×2 eingeordnet (kein_recht, Anzeige-Filter) — pose m |
| AUCUN | reprise/pose-m-rollen-1218 | c7874cccb6 | 2026-12-19T00:40 | pose m · rollen-inventar ① : 40 stellen des intérieurs du Planspiel rangées (filtres d'affichage derrièr |
| AUCUN | reprise/b-serie-shard-1219 | e36663c9a3 | 2026-12-19T05:06 | série complète c55125635a : listes shard 1/2 (B) et 2/2 (RACCORD) + lanceur s16.sh |
| ESSAI | reprise/b-k1-zweiter-1218 | dcd5d96544 | 2026-12-18T23:18 | ETAT-CIBLE : rend l'entrée concept:v2_ueberwachung_1218 (pose l) que la fusion de R6 avait remplacée — t12 |
| ESSAI | reprise/b-pilot-coherence-1218 | a67f20eaa8 | 2026-12-18T23:36 | PILOT cohérence : E5 — pilot-173-174 ① déjà rouge sur 5dc7987ade (16 fiches -1219 hors SCHLUESSEL) ; la |
| ESSAI | reprise/b-projekte-deckel-1218 | 48e8da908d | 2026-12-19T01:16 | projekte-deckel : migration 20261218600000 — niveaux stockés projekte → 2, ln.nachtragAbrechnen 3 → 2 ( |
| ESSAI | reprise/b-a36-rueckgaengig-1219 | a7f4755872 | 2026-12-19T02:16 | A36 : fiche fix:vernetzung_rueckgaengig_1218 — « Empfehlung: an » (après la pose de 581000 ; AUS = double |
| ESSAI | reprise/b-audit-a14-a21-1219 | fde04af478 | 2026-12-19T02:30 | A14 fiche : ligne « Lohn/Projekte : manuell, auf Wunsch des Chefs » (c2-fichen/pruefen) |
| ESSAI | reprise/pose-1219-hotfix7 | 3d928b362c | 2026-12-19T07:00 | HOTFIX7 : banc V2 kopie-stand-null-1219 (3f83bf39ad) 64/64 UTC+Berlin ; recette : trace insensible à la casse |
| ESSAI | reprise/pose-1219-hotfix7b | 856610e347 | 2026-12-19T07:28 | HOTFIX7 · réserve C24 : banc aus-octet-hotfix7-1219 — echte_daten AUS, les 6 écrans masqués == rendus de |
| ESSAI | reprise/pose-1218-n-essai | 3bacf4b2ad | 2026-12-19T10:39 | pose n essai : registre régénéré après les PRÊT du compte 2 (SUIVI-1219) |
| PROD | reprise/pose-1215b | 6aadddabe0 | 2026-12-15T06:22 | Pose REPRISE : K15 98e19a50ad + v234 fa448bec33 sur train d79d160223 ; import machbarkeit.js réuni, fichenInd |
| PROD | reprise/pose-1215c | 9d781dedd3 | 2026-12-15T07:37 | Pose REPRISE : + k15b 6151c1d21f ; import paar1215.js réuni |
| PROD | reprise/pose-1215d | cea39e9d30 | 2026-12-15T15:25 | Merge commit '795d3c2758' into reprise/pose-1215d |
| PROD | reprise/ablaeufe-dissection-1216 | 7fa946c91d | 2026-12-16T04:58 | ablaeufe 1216 : consignes des 5 dissections du code (ordre Chefin) |
| PROD | reprise/ablaeufe-dissection-1-1216 | 9b87ac0319 | 2026-12-16T05:30 | dissection D1 : lots de lecture rendus |
| PROD | reprise/ablaeufe-dissection-3-1216 | 915b1ab33c | 2026-12-16T05:30 | docs(dissection-3): partie fuhrpark finale, refusion |
| PROD | reprise/ablaeufe-audit-1216 | 149d039bc7 | 2026-12-16T08:58 | ABL lot 1 : rassembleur des dissections (D1 + D3) → catalogue v2-1216 (clé concept:ablaeufe_v2_1216, AUS) |
| PROD | reprise/pose-1216-a | 9ab8e7ab3a | 2026-12-16T09:24 | Merge remote-tracking branch 'origin/reprise/fix-serveur-1216' into reprise/pose-1216-a |
| PROD | reprise/pose-1216-b | 356c29b22c | 2026-12-16T10:38 | Merge remote-tracking branch 'origin/reprise/planspiel-korrektur-1216' into reprise/pose-1216-a |
| PROD | reprise/pose-1216-d | 2b4f95b407 | 2026-12-16T13:27 | échecs anciens : monde T1-greffe sans 20261214120700 (redéfinit netz_motor_fakt_da après la greffe) |
| PROD | reprise/ablaeufe-dissection-4-1216 | ea146178c4 | 2026-12-16T18:28 | dissection 4bis : D4 assemblé — 707 fichiers lus (LECTURE INTÉGRALE PROUVÉE), 401 gestes, 172 Abläufe, n |
| PROD | reprise/ablaeufe-dissection-2-1216 | 3e0fdcfe03 | 2026-12-16T23:58 | D2bis : état complet à l'arrêt ordonné (docs/stand-1216/D2bis.md) ; banc d'autonomie (9/10 verts) |
| PROD | reprise/ablaeufe-dissection-5-1216 | 9408934cd1 | 2026-12-16T23:58 | D-LOHN : befunde des lots 01, 03, 05, 06 et état à l'arrêt (docs/stand-1216/D-LOHN.md) |
| PROD | reprise/pose-1216-e | 92570e91c6 | 2026-12-17T10:39 | Merge remote-tracking branch 'origin/reprise/c21-h4-1217' into reprise/pose-1216-e |
| PROD | reprise/pose-1217-f | f911167e91 | 2026-12-17T11:46 | pose 1217-f : chiffres-einsatz ⑤ — fichiers épinglés à l'octet (C22 a déplacé Std./wahrerSatz/schnell |
| PROD | reprise/pose-1217-g | 7a02de062f | 2026-12-17T12:24 | Vernetzung V6.reprise komm : envoi au 4 (An alle, Gruppe : retrait), Ordnen an/aus, Aufgaben (Koordination) ;  |
| PROD | reprise/pose-1217-h | a96a7dd067 | 2026-12-17T12:56 | Merge remote-tracking branch 'origin/reprise/c25-hotfix-antraege-css-1217' into reprise/pose-1217-h |
| PROD | reprise/pose-1217-i | f0f94a710b | 2026-12-17T13:17 | Merge remote-tracking branch 'origin/reprise/c8-k6h-signale-katalog-1217' into reprise/pose-1217-i |
| PROD | reprise/b51-auto-max-1217 | 17d1cc9495 | 2026-12-17T14:02 | LOT 51b : chiffres des niveaux corrigés (32/65/71) et état de la fenêtre B |
| PROD | reprise/ablaeufe-katalog-1217 | 3293bf48d9 | 2026-12-17T14:13 | LOT 52 : V9b ln et projekte — brouillon structuré (clé vernetzung:entwurf_objekt_1217, AUS) |
| PROD | reprise/pose-1217-j | de7348af1b | 2026-12-17T14:35 | pose 1217-j : vertretung-pglite, NACH = union des migrations (201900) |
| PROD | reprise/b54-lohn-reliee-1218 | d7ee1eae08 | 2026-12-18T15:09 | État de la fenêtre B : sha du LOT 54 |
| PROD | reprise/b55-bout-en-bout-1218 | 46694d7ed4 | 2026-12-18T15:44 | B LOT 55 : vérification autopilot:ln_1214 (les pas LN partent par la vernetzung, sans cette clé) |
| PROD | reprise/b56-pont-1218 | 607b77687f | 2026-12-18T16:32 | état B : sha du LOT 56 |
| PROD | reprise/pose-1217-k | 84201a787f | 2026-12-18T19:45 | pose k : fusion correctif gardes paie (B, 5eab72425d) ; REGISTRE |
| PROD | reprise/b-ablaeufe-1216-1218 | 61fac344f6 | 2026-12-18T19:59 | B : état (ablaeufe-1216 PRÊT) |
| PROD | reprise/b-ablaeufe-d1d5-1218 | db90fc55aa | 2026-12-18T20:12 | B : état (D5 PRÊT, D1 reste) |
| PROD | reprise/b-l-paie-banc-1218 | 63b960e2fe | 2026-12-18T20:45 | banc vertretung-pglite : ordre NACH trié (170000 avant 450000) — rouge préexistant de la pose l |
| PROD | reprise/b59-pont-netz-k-1218 | 0a800931b5 | 2026-12-18T21:23 | LOT 57-59 : bancs à liste fermée — stufe-v1 classe les 4 importeurs du pont (befehle, planSenden, unterkun |
| PROD | reprise/b60-pont-projekte-1218 | a1de317ec3 | 2026-12-18T21:53 | LOT 60 : banc 1058-c retire les 2 ajouts du pont dans ProjektierungBereich.jsx (paires exactes) — le md5 de  |
| PROD | reprise/pose-m-essai-1218 | 857a730c36 | 2026-12-18T21:54 | ESSAI pose m : liens LAUF 4 régénérés après fusion V2 DÉFAUTS caa66962ea |
| PROD | reprise/pose-1217-l | 975579de5c | 2026-12-18T23:07 | KLASSEN-NACHTRAG 1218 : v2_signal_marken et zwilling_melde_puls = betrieb (migration 20261218531000, inverse s |
| PROD | reprise/pose-m-etat-terrain-1218 | a2d1962c0c | 2026-12-18T23:29 | pose m : ETAT-CIBLE + 3 gardes V2-TERRAIN (r10 500000, erinnerung_sofort 520000, befund_l2 525000) — t12 6/6 |
| PROD | reprise/pose-m-zp-1218 | b0fd6fa06b | 2026-12-18T23:31 | pose m : .zp-felder définie (V2Ausfuehrung.jsx, formulaire de mesure G3) — design.klassen-existieren |
| PROD | reprise/pose-m-sicht-1218 | 9a80406053 | 2026-12-18T23:36 | pose m : rouge sicht-1218 — laufHintergrund.js (PERF-LAUF) nommé dans LAUF_LESER (lecteur interne de echt.j |
| PROD | reprise/pose-m-rouges-p2-1218 | a3830bcbfd | 2026-12-18T23:36 | PLANSPIEL-2 rouges pose m : stufe-v1 (zentrale.js dans V2_LESER ; commentaires sans chemin de leserRpc), zeit  |
| PROD | reprise/pose-m-wa-leser-1218 | d3716ab3db | 2026-12-18T23:58 | pose m : lignes « **Profil** : » des fiches V2 (registre-recette-1218 8/8) |
| PROD | reprise/pose-cloud-alte-assets-1218 | dc2813a832 | 2026-12-19T00:00 | ROUGES chunk 18.12 : pose-cloud.sh reprend les assets des builds précédents (node scripts/deploy-alte-assets |
| PROD | reprise/pose-m-gesten-1218 | 76a0f941e5 | 2026-12-19T00:06 | P · pose m : Ergebniskontrolle non disponible = <span aria-disabled> (plus de <button> sans geste) — audit- |
| PROD | reprise/pose-m-lot6-1218 | e6fca1e540 | 2026-12-19T00:10 | pose m : lot6-konvergenz — lesen/quartiere.js (lecteur pur, berlinTeile de v2/kern/zeit.js seul, aucun modè |
| PROD | reprise/pose-m-lookbehind-1218 | 1118ecc255 | 2026-12-19T00:11 | HOTFIX iOS < 16.4 (pose m) : les 4 lookbehind réécrits (sicht.js NIE, InnenAnsicht gefahr, kriseFinition fes |
| PROD | reprise/pose-m-q9-p3-1218 | b1c98ba0d1 | 2026-12-19T00:19 | q9 ② : _spezial.js — 9 tailles rem → var(--fs-*) de l'échelle (palier le plus proche, égalité → le  |
| PROD | reprise/pose-m-ergebnis-1218 | b208e89f60 | 2026-12-19T00:21 | P · pose m : ergebnis-1218 ① classe V2Zwilling.jsx comme hôte nommé de l'Ergebniskontrolle (lien de la su |
| PROD | reprise/pose-m-abdeckung-1218 | edd4db4d98 | 2026-12-19T00:23 | pose m : K6-abdeckung.md régénéré par son script (abdeckung-1217 --check vert) — vertretung_meldet vers  |
| PROD | reprise/pose-m-q9-1218 | 19d8d4f304 | 2026-12-19T00:25 | pose m : innen-ansicht — la police est var(--jf) seule (design.schrift-einheitlich) |
| PROD | reprise/pose-m-rollen-p-1218 | 7ead2b8dd1 | 2026-12-19T00:29 | P · pose m : rollen-inventar — zwilling_buero_offen_lesen() l.23-24 classées kein_recht (filtre qui exclut |
| PROD | reprise/pose-m-selbst-zeit-1218 | 2ba599541c | 2026-12-19T00:30 | pose m · bancs v2_selbst_faelle : semis à MIDI Berlin du jour courant (au lieu de now() - interval). Cause p |
| PROD | reprise/pose-m-rollen-q-1218 | 8e7fd3798c | 2026-12-19T00:45 | banc quellen-montage-1218-chromium : heure fixe (midi Berlin 16.12, horloge Chromium figée, T0 = UHR − 25 m |
| PROD | reprise/pose-m-a1-1218 | 54d4da9dcc | 2026-12-19T01:45 | Merge branch 'reprise/mz-ios-pdf-1218' of https://github.com/Wilyjames/josan-app into reprise/pose-m-a1-1218 |
| PROD | reprise/pose-1218-m | cff1236f3d | 2026-12-19T02:17 | C2-PATCH-BLOQUANT-M 01 : V2E_CSS sans règle aria-disabled hors clé (retour à l'octet de cea0b203ea) ; la r |
| PROD | reprise/pose-1219-wenn | c9992ec3b3 | 2026-12-19T02:52 | Planspiel « Was wäre, wenn? » au téléphone (capture du Chef, prod 390) : entrées empilées, pastille sou |
| PROD | reprise/pose-1219-hotfix2 | d6362d262f | 2026-12-19T03:56 | Merge commit '199e8e25b0' into reprise/pose-1219-hotfix2 |
| PROD | reprise/pose-1219-hotfix3 | a6dfc5b801 | 2026-12-19T04:18 | Merge commit 'd6362d262f' into reprise/v2-visuel-1219 |
| PROD | reprise/pose-1219-hotfix4 | 0cf942c777 | 2026-12-19T04:32 | V2 recette 19.12 (b) : règle Geld aussi sur la copie (fix:v2_geld_sicht_1218) |
| PROD | reprise/pose-1219-hotfix5 | 3da90656fb | 2026-12-19T04:49 | Merge branch 'reprise/v2-tranche-telefon-1219' of https://github.com/Wilyjames/josan-app into reprise/pose-121 |
| PROD | reprise/pose-1219-hotfix6 | 0cfa530676 | 2026-12-19T05:17 | HOTFIX V2 Lage fix:v2_lage_null_1219 (AUS) sur prod 3da90656fb : D1 Einsatzbereitschaft « nicht gemessen » q |

## V2 — 34 branches (PROD 19, ESSAI 7, AUCUN 8)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/c8-k7-trous-1217 | ac83da2c3f | 2026-12-18T16:32 | état V2 15:32 UTC |
| AUCUN | reprise/v2-warum-1218 | 16b3b8ec31 | 2026-12-18T19:02 | état V2 18:02 UTC |
| AUCUN | reprise/v2-einstellung-1218 | 1d5cce59b4 | 2026-12-18T21:48 | EINSTELLUNG 1218 : les 5 émetteurs ramenés à leur job réel (waechter-uhr, netz-vorschlaege ; enquête V2-T |
| AUCUN | reprise/v2-banc-kopie-1219 | 3f83bf39ad | 2026-12-19T06:08 | V2 : banc de revue du hotfix7 (incident Kopie) — echte_daten AN, tous les écrans AN, état non lu / lu mais |
| AUCUN | reprise/v2-visuel-1219 | 0d782d31c9 | 2026-12-19T09:30 | visuel V2 : détecteurs « CSS sichtbar » et « Kennung v2· » ; contexte élargi (VISUEL_KONTEXT) ; avertis |
| AUCUN | reprise/v2-nachprod-r2-1219 | a5c07f5e75 | 2026-12-19T10:12 | V2 · vérification après prod R2 (ordre COORD) : node scripts/nachprod-r2/nachprod-r2.mjs --prod <sha> — a |
| AUCUN | reprise/v2-modell-1218 | 2458fa2d14 | 2026-12-19T10:46 | état V2 09:46 UTC |
| AUCUN | reprise/v2-r2-fix-1219 | 3c9d06dd8d | 2026-12-19T10:53 | V2 R2 · revue SELBST (COORD 09:17Z) : aucun id ni code brut en texte sur les écrans V2 réels |
| ESSAI | reprise/v2-e3-seit-1218 | e33a190805 | 2026-12-18T22:03 | V2 E3 : noms du fil par namenRegel (lesen/innen/_innen.js, repris octet pour octet de planspiel2-innen-1218 av |
| ESSAI | reprise/v2-g5-vertraege-1218 | cdd5c01c9b | 2026-12-18T23:12 | AUDIT-16 : suite G5 — branchements et constat « nicht erfasst » (6 champs du contrat Engagement absents de |
| ESSAI | reprise/v2-g3-parallel-1218 | 5b38f54e1f | 2026-12-18T23:26 | V2 G3 (AUDIT-16, 16.7) : consommateurs V1 lus en parallèle sous concept:v2_parallel_1218 (AUS) — v2Lage.par |
| ESSAI | reprise/v2-warum-essai-1219 | 3813b71b64 | 2026-12-19T04:06 | v2-warum sur l'essai 5b7489ad20 (#157) : le Lot C de v2-warum-1218 est déjà dedans (46892ad945, sous concept |
| ESSAI | reprise/v2-baenke-essai-1219 | 7945fd0c6c | 2026-12-19T05:10 | V2 : rahmen-audit08 et inverse-reel réépinglés sur la prod 3da90656fb + essai 99059646f0 (sans assouplir) |
| ESSAI | reprise/v2-inverse-reel-pin-1219 | 2c46d0fcc3 | 2026-12-19T05:46 | V2 : inverse-reel-1219 — empreinte de V2Vergleich.jsx réépinglée sur l'essai d3a0217aac (= prod 0cfa53067 |
| ESSAI | reprise/v2-a8-ergebnis-echt-1219 | 394ef0fdc4 | 2026-12-19T05:47 | V2 A8 : fusion de l'essai d3a0217aac (fichenIndex régénéré par scripts/zwilling-fichen-index.mjs) |
| PROD | reprise/v2-r-d-1216 | 6b3489a9ff | 2026-12-16T03:49 | v2 R-D : maquette L3 (ajouts V2 sur les écrans existants, badge « neu · V2 »), captures 390/1440 clair/som |
| PROD | reprise/v2-t-b-1216 | 52cf193b35 | 2026-12-16T04:04 | v2 T-B : rapport (ADAPTATION, recettes, tests, données manquantes) — V2 PRÊT T-B 1fca69c515 |
| PROD | reprise/v2-t-a-1216 | d42b7099bc | 2026-12-16T04:08 | v2 T-A : rapport (ADAPTATION, recettes, tests 69/69 UTC et Berlin, build identique à la base) — V2 PRÊT T- |
| PROD | reprise/v2-r-a-1216 | 8865ff3eb3 | 2026-12-16T05:14 | v2 R-A vague 2 : zeit (ch. 02, 06, 13, 16.3, 16.8, 19) — concept:v2_zeit_1216 AUS, tableau de couverture |
| PROD | reprise/v2-r-c-1216 | fb183280b1 | 2026-12-16T05:18 | V2 R-C vague 2 : propagation (§12), droits et audit (§16.5), banc de recette commun (§3.3, §3.4, §18) |
| PROD | reprise/v2-r-b-1216 | 307762086e | 2026-12-16T05:20 | v2 R-B vague 2 : banc scénario §7.7, §7.9, §9.1–9.6, §11.1–11.3 (clé concept:v2_szenario_1216, AUS) |
| PROD | reprise/v2-socle-1216 | 6871e6ccc0 | 2026-12-16T05:25 | v2 vague 2 : lecture intégrale prouvée exigée |
| PROD | reprise/v2-integration-1216 | b4829f8781 | 2026-12-16T05:29 | v2 intégration : resilienz/buero sans paie (traegerAm injecté) + banc keine-lohn sur toute la V2 (4 lecteurs |
| PROD | reprise/v2-t-c-1216 | db1c30abed | 2026-12-16T05:54 | v2 T-C vague 2 : complément — fusion v2-integration, resilienz vert UTC/Berlin et keine-lohn (3 échecs dos |
| PROD | reprise/v2-t-d-1216 | bf52b2becb | 2026-12-16T18:41 | v2 T-D vague 2 : V2 PRÊT |
| PROD | reprise/v2-ecrans-1217 | 18162ffef6 | 2026-12-18T15:40 | V2 ville sur la base P1 (reprise/p1-pupitre-1217 020c7d086e fusionnée) : couche dans src/modules/v2/ansicht/s |
| PROD | reprise/v2-katalog-banc-1218 | 306df3e642 | 2026-12-18T20:23 | ROUGE katalog-banc : le banc suit l'état posé (ancien catalogue v2 figé, liste d'effacement régénérée) |
| PROD | reprise/v2-d2-banc-1218 | 99874ac958 | 2026-12-18T20:51 | D1 (a) tranche 5 (fin de V2) : App.jsx 12581-14248 lus ; 13847-14248 (Lohnabrechnungen, Stundenlöhne, Konditi |
| PROD | reprise/v2-planungspanel-1218 | caa66962ea | 2026-12-18T21:29 | V2 lot DÉFAUTS : la clé de MQ_SUCHE.blatt part AUS (règle COORD) — fix:ma_suche_ersatz_1218 : absente = f |
| PROD | reprise/v2-eg-klassen-l-1218 | 194bf8bf50 | 2026-12-18T22:16 | V2 EG-KLASSEN : design.klassen lit ergebnis/stil.js (ERGEBNIS_CSS, posée en <style> par V2Ergebniskontrolle)  |
| PROD | reprise/v2-zuteilung-gleich-1218 | 79c4609a65 | 2026-12-18T23:06 | V2 lot 1 (COORD 22:03) : banc d'égalité ressourcen/zuteilung.js = paar1215.js (zuteilen sur 3000 instances t |
| PROD | reprise/v2-geld-kopie-1219 | 0cf942c777 | 2026-12-19T04:32 | V2 recette 19.12 (b) : règle Geld aussi sur la copie (fix:v2_geld_sicht_1218) |
| PROD | reprise/v2-tranche-telefon-1219 | dd120b5d5f | 2026-12-19T04:40 | V2 Tranche au téléphone : tableaux empilés (exigence R3, compte 2), sous concept:v2_vergleich_tranche_1218 |
| PROD | reprise/v2-lage-null-1219 | 0cfa530676 | 2026-12-19T05:17 | HOTFIX V2 Lage fix:v2_lage_null_1219 (AUS) sur prod 3da90656fb : D1 Einsatzbereitschaft « nicht gemessen » q |

## TERRAIN — 33 branches (PROD 15, ESSAI 13, AUCUN 5)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/terrain-app-reelle-1218 | 9d80f12be3 | 2026-12-19T01:50 | pose m : app réelle Verwaltung (Konten + Personalakte) — build factice servi + double r33, 390/1280, pose m |
| AUCUN | reprise/terrain-namen-1219 | fcff095a6b | 2026-12-19T03:04 | NAMEN : preuve en app réelle (build factice servi + double r33, clés prod + Planspiel/terrain/A25) — 15 BU |
| AUCUN | reprise/terrain-aus-octet-banc-f17-1219 | b6e9605869 | 2026-12-19T08:10 | TERRAIN · aus-octet 4/19 (voie 2, banc seul) : l'écart nommé par c2-aus-octet-global PROD_ABWEICHUNGEN (F12 |
| AUCUN | reprise/terrain-aus-octet-ref-1219 | 5c34fb8c90 | 2026-12-19T10:35 | TERRAIN · aus-octet-global : PROD_ABWEICHUNGEN resserré à 6 écarts (13 retirés) |
| AUCUN | reprise/terrain-klick-r2-1219 | 1821246d4b | 2026-12-19T10:36 | TERRAIN · klick-r2 : HOSTS complets (ecran_terrain, zwilling_echt, leitung_kennung, bestaetigt_ungelesen, aud |
| ESSAI | reprise/fuhrpark-gleichzeitig-1218 | 341f6ff2d8 | 2026-12-19T01:52 | fusion reprise/rouges-403-1218 @17df74ae46 dans fuhrpark-gleichzeitig : repository.js garde les deux gardes (f |
| ESSAI | reprise/terrain-a25-kennung-1219 | 3d28389c20 | 2026-12-19T02:36 | A25 : carte Leitung — la Kennung d'un Mitarbeiter passe par namenRegel (bureau : vrai nom ; MA : Du / aucun  |
| ESSAI | reprise/terrain-a59-bestaetigung-1219 | 5e374b0ee9 | 2026-12-19T03:24 | A59 : V2TerrainMa n'importe plus bestaetigung/logic/hooks — la porte (useBestaetigung, alleSchichtenVon, sel |
| ESSAI | reprise/terrain-a4-exklusiv-1219 | 63f9eb339a | 2026-12-19T04:10 | A4 : exclusivité lit / véhicule entre deux demandes — garde serveur, clé fix:exklusiv_ressource_1219 AUS |
| ESSAI | reprise/terrain-recette-ruhig-1219 | 72d7c5fe06 | 2026-12-19T04:20 | RECETTE-AN C1 : attendre la fin de l'animation avant chaque capture (Mängel UTC « Basis instabil » / cx 236 |
| ESSAI | reprise/terrain-verdict-cles-1219 | 48c991bb7d | 2026-12-19T05:59 | VERDICTS CLÉS TERRAIN : v2_ecran_terrain_1217 VERT · v2_echte_daten_1217 VERT avec V2E_ECHT_CSS (rouge sans, |
| ESSAI | reprise/terrain-punkt-1219 | 62b848f27e | 2026-12-19T07:03 | Libellule MZ : « 1 Punkt in der gemeinsamen Liste » (jamais « 1 Punkte ») — ligne complétée dans libel |
| ESSAI | reprise/terrain-banc-h7-essai-1219 | dca848a9be | 2026-12-19T07:13 | Banc ohne-kopie-hotfix7 ③ sur l'essai (useZielEcht QUELLEN P-F) : la preuve ne dépend plus du mot « Bauste |
| ESSAI | reprise/terrain-zielvier-echt-1219 | 7b38b5827d | 2026-12-19T07:26 | V2-TERRAIN · ZielVier sur le plan réel avec echte AN (essai 324b843ef3) : garde « kopieGesperrt() && !zielE |
| ESSAI | reprise/terrain-modi-echt-1219 | 75c863cee9 | 2026-12-19T07:34 | V2-TERRAIN · V2Modi sous echte AN : la vue réelle F28 (Unternehmen, Karte) reste, les parties copie (Szenari |
| ESSAI | reprise/terrain-aus-octet-zugang-1219 | 9f027c75d4 | 2026-12-19T08:09 | TERRAIN · aus-octet 4/19 (voie 1, correctif) : F12/F17 (cibles 2.75rem, d5ad28b54b + ed9d8ce895) sortis de V2 |
| ESSAI | reprise/terrain-zielvier-plus-1219 | 816b9fdffe | 2026-12-19T08:13 | TERRAIN · banc zielvier-echt-1219 : ② relais vide → bloc réel « nicht gelesen », aucun chiffre ni vale |
| ESSAI | reprise/terrain-paie-scan-1219 | 52a47037cd | 2026-12-19T08:24 | TERRAIN · paie intouchable dans les bancs : ALLE_V2 (ohne-kopie-hotfix7-1219, zielvier-echt-1219) teste le ch |
| PROD | reprise/v2-terrain-1218 | 4d78445f03 | 2026-12-18T15:49 | V2-TERRAIN LOT 1 PRÊT : rapport, état |
| PROD | reprise/v2-terrain-2-1218 | bb6484d1a3 | 2026-12-18T16:09 | V2-TERRAIN LOT 2 PRÊT : état |
| PROD | reprise/v2-terrain-paie-1218 | 04754feca4 | 2026-12-18T17:06 | V2-TERRAIN : keine-paie — maEcht.js pur, la porte bestaetigung (alleSchichtenVon, selbstAntwortErlaubt) inje |
| PROD | reprise/v2-terrain-3-1218 | 99fb15d574 | 2026-12-18T17:42 | Merge remote-tracking branch 'origin/reprise/pose-1217-k' into reprise/v2-terrain-3-1218 |
| PROD | reprise/v2-terrain-4-1218 | 2b7793dbb4 | 2026-12-18T19:50 | V2-TERRAIN : état LOT 4 |
| PROD | reprise/v2-terrain-r8-1218 | 1e6a96f41f | 2026-12-18T20:47 | V2-TERRAIN : état R8 |
| PROD | reprise/v2-terrain-cron-1218 | cad2e409f8 | 2026-12-18T21:49 | V2-TERRAIN R8 : dokumente-ablauf et erinnerungen-verarbeiten « durch waechter-uhr » (enquête cron) |
| PROD | reprise/terrain-stufe-l-1218 | ae7227d08b | 2026-12-18T21:55 | R8 : la preuve « vernetzung-faellig » pointe l'appel dans ZwillingAuftraege.jsx:24 (plus de chemin lib/verne |
| PROD | reprise/v2-terrain-r10-1218 | ca7089c05b | 2026-12-18T22:09 | R10 banc : (a) AUS ne lit rien (espions), (b) schicht_offen sans nom/maId/heure, (c) profile/titel md5 inchang |
| PROD | reprise/audit-terrain-1218 | bc5356d55f | 2026-12-18T22:15 | état V2-TERRAIN (audit) |
| PROD | reprise/terrain-l1-1218 | 0e3902c180 | 2026-12-18T22:24 | L1 : faits du serveur, « schon getan » et critère de fin dans Meine Signale (concept:v2_terrain_l1_1218 AUS |
| PROD | reprise/terrain-l2-1218 | cf1de4405f | 2026-12-18T22:30 | L2 : fiche, banc catalogue, index et manifeste régénérés |
| PROD | reprise/terrain-l3-1218 | 61c6f0d64d | 2026-12-18T23:12 | V2-TERRAIN : état L2/L3 prêts |
| PROD | reprise/terrain-ma-echt-1218 | a131179421 | 2026-12-19T00:06 | V2-TERRAIN NULL-STATT-0 : Lage complète non lue → « nicht gelesen » (total, compteurs, Zeitleiste) ; le v |
| PROD | reprise/terrain-am-datum-1219 | ffc01dad39 | 2026-12-19T03:49 | V2-TERRAIN constat (2) : « Bitte bestätige deine Schicht am — » sur Heute du Mitarbeiter |

## MZ — 40 branches (PROD 6, ESSAI 27, AUCUN 7)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/v2-mz-d1-1218 | 04a67f68d9 | 2026-12-18T20:55 | Merge remote-tracking branch 'origin/reprise/v2-d2-banc-1218' into reprise/v2-mz-d1-1218 |
| AUCUN | reprise/mz-schnell-1218 | 0d63f6b580 | 2026-12-19T01:56 | VITESSE 4 · MZ (perf:mz_schnell_1218, AUS octet) : la lecture tagesbericht_mein_zwilling_lesen en vol est par |
| AUCUN | reprise/mz-audit-noms-1219-v1 | 78075cd048 | 2026-12-19T06:35 | AUDIT-NOMS : « Du » du MA et akteur.maId — sans objet (aucune surface MA ne passe par ce chemin, sonde ave |
| AUCUN | reprise/mz-faux-verts-1219 | 1dab563b81 | 2026-12-19T08:05 | Audit faux verts (ordre COORD, base essai 1872d2782d) : sonde Chromium 18 écrans V2 × 3 profils × 2 largeur |
| AUCUN | reprise/mz-kette-bestaetigt-1219 | b4614f2e9c | 2026-12-19T08:21 | F1 côté prod (ordre COORD) : NON — boot-bank + app 1ec2cda549 + carte prod + Chromium, Zusagen retardées  |
| AUCUN | reprise/mz-garde-a8-tests-1219 | 93fc57a3b6 | 2026-12-19T10:12 | ergebnis-1218 A8 : les fichiers de TEST ne comptent plus dans la garde de pureté (règle COORD relayée par V |
| AUCUN | reprise/mz-namen-r0-1219 | 973ee2b5d0 | 2026-12-19T10:34 | WIP ARRÊT 1219 : variante --anonym « ressource sans anzeige » (ordre COORD 09:18Z) câblée + --dump ; rest |
| ESSAI | reprise/v2-mz-lotc-1218 | 48b34b50f5 | 2026-12-18T23:08 | V2-MZ Lot C·F (E1-374, E1-179, E1-239) : le parcours entier dans Chromium — Lage (B nicht möglich) → War |
| ESSAI | reprise/v2-mz-audit104-1218 | 6d32d6b8d7 | 2026-12-19T00:02 | V2-MZ audit QUELLEN null-statt-0 (1de5665410, triage n° 3) sous concept:v2_audit_10_4_1219 (§10.4 Zéro rée |
| ESSAI | reprise/v2-mz-e7-1218 | 26ad4b7318 | 2026-12-19T00:23 | V2-MZ audit 10.4 E-7 (ordre COORD) : « Bett prüfen » ouvre la nuit du cas, « Material bereitstellen » ses |
| ESSAI | reprise/v2-mz-ba1-garde-1218 | 88ff55f7b8 | 2026-12-19T01:42 | V2-MZ garde B-A1 (relecture compte 2) : vérifié, pas de défaut — mzModell pose datum = jour Berlin de fri |
| ESSAI | reprise/mz-schirm-vide-1219 | a011ba5ea6 | 2026-12-19T02:29 | audit-schirm-rendu ⑨ : material/FallEinheiten et unterkunft/FallNacht (V2-MZ E-7) déclarés dans VIDE_PAR_D |
| ESSAI | reprise/motif-mz-bancs-1219 | 89aec5766a | 2026-12-19T03:35 | bancs chromium : 5 assembleurs propres prennent le motif MZ ?(url/raw/worker/inline)(&/$) (pdf.js par ?worker& |
| ESSAI | reprise/mz-schnell-n-1219 | 37ccd0b036 | 2026-12-19T03:40 | VITESSE 4 · section MZ (MESURE-VITESSE4-MZ.md) : à froid conteneur 9,8 → 6,8 s (1280 et 390, 5 passes, mé |
| ESSAI | reprise/mz-baenke-basis-1219 | 56f43a687a | 2026-12-19T03:42 | banc mz-1218 ⑥ : base d'App.jsx = R7-FIX 7c9d345f77 (même correctif que ecrans-172 276014a48f) + preuve : d |
| ESSAI | reprise/mz-schnell-an-1219 | a5000eea21 | 2026-12-19T03:44 | build-schalter : VITE_PERF_MZ_SCHNELL_1218 = an (VITESSE 4 · MZ, groupe geteilt-mz) — build factice 161 ass |
| ESSAI | reprise/mz-a53-1219 | 426ab5a061 | 2026-12-19T04:27 | V2-MZ A53-2 gardes migration 20261219540000 : NACH (vertretung-pglite 24/24), SANS_AUCH (g6 10/10, redéfinit  |
| ESSAI | reprise/mz-a53-zahl-1219 | 15f2d49321 | 2026-12-19T04:45 | V2-MZ A53-4 (fix:v2_a53_rueckweg_1219, AUS octet) : le chiffre de la liste commune compté comme la liste s'ou |
| ESSAI | reprise/mz-a56-bis-1219 | 92fc31f05c | 2026-12-19T05:10 | V2-MZ A53-6 (fix:v2_a53_rueckweg_1219, AUS octet) : un compte sans profil du bureau (Mitarbeiter) ne voit ni s |
| ESSAI | reprise/mz-a53-du-1219 | e138064bbd | 2026-12-19T05:16 | V2-MZ A53-5 : retrait du singulier dans audit104/erster.js (fichier du voisin, garde mz-audit104-1218 « à l' |
| ESSAI | reprise/mz-audit-noms-1219 | e4e7df06a9 | 2026-12-19T05:26 | AUDIT-NOMS (V2-MZ, COORD 05:02Z) : relevé des noms V2 + Planspiel sur l'essai f6dfbfac68 — N1 bloquant : V2 |
| ESSAI | reprise/mz-speicher-garde-1219 | 450973daf1 | 2026-12-19T05:27 | V2-MZ : garde speicher-r6 — a53/rueckgabeLesen.js déclaré dans la liste fermée des importeurs de dossier/ |
| ESSAI | reprise/mz-namen-ohne-id-1219 | 63868e5513 | 2026-12-19T06:27 | AUDIT-NOMS V1 E1–E3 : un nom manquant devient « eine Person », jamais un id (NotationFakten, Fahrgemeinsch |
| ESSAI | reprise/mz-garde-a8-1219 | b4c4c88306 | 2026-12-19T06:33 | Gardes : A8 ergebnis-1218 nomme namen-releve-1219 ; speicher-r6 nomme V2Ergebniskontrolle.jsx (lecture seule,  |
| ESSAI | reprise/mz-mska-skip-1219 | 47c5fd605a | 2026-12-19T07:12 | QCM MSK.A : les 2 it.skip (bloc « Heute » de f7c48f8e4c jamais posé) jugent l'écran réel — la coquille  |
| ESSAI | reprise/mz-namen-rallumage-1219 | 8d7e33f700 | 2026-12-19T07:16 | Banc noms : lage>Simulation non atteint là où la Lage s'ouvre → « voulu : hotfix7 D1, Simulation retirée |
| ESSAI | reprise/mz-heute-block-1219 | e708acf35b | 2026-12-19T07:26 | MSK.A livré : bloc « Heute / Nächste Schicht » dans la coque MA (MaSchlank.jsx) sous ma:heute_block_1219 A |
| ESSAI | reprise/mz-garde-a8-kopie-1219 | 84d141ed6d | 2026-12-19T07:27 | Garde A8 ergebnis-1218 : nomme kopie-stand-null-1219 (banc hotfix7 de TERRAIN, monte l'écran pour prouver «  |
| ESSAI | reprise/mz-droles-garde-1219 | f45ef55a32 | 2026-12-19T07:29 | hotfix-profil-transversal : instantané CLIENT_DROLES — 13 fichiers clients (18–19.12) relus un à un : dr |
| ESSAI | reprise/mz-assistent-abwesend-1219 | d95023367a | 2026-12-19T07:49 | I150e/01 (compte 2, besoins/ de 7bde9f88ac) sur la tête de l'essai 65399fc859 : fix:assistent_ma_abwesend_121 |
| ESSAI | reprise/mz-garde-a8-sanskopie-1219 | a774cc0da7 | 2026-12-19T07:52 | ergebnis-1218 A8 : + __tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js (compte 2, I159/I161) dans la liste  |
| ESSAI | reprise/mz-rouges-b-1219 | abc41f0566 | 2026-12-19T08:07 | Rouges de B sur l'essai bb612c980c : (1) c2-cles-2bis — fix:assistent_ma_abwesend_1219 (I150e/01, besoin com |
| ESSAI | reprise/mz-ma-nurich-1219 | 553798cb01 | 2026-12-19T08:45 | R-MA1 / R-MA3 (verdict MA de TERRAIN klick-ma @261f3c9d98, ordre COORD, base essai 52a47037cd) — R-MA1 sous  |
| ESSAI | reprise/mz-i157d-1219 | de9830d913 | 2026-12-19T10:01 | I157d 01/02 sous ma:sicht_nur_ich_1219 : istMeineSchicht sans rattachement au nom ; alleSchichtenVon porte le  |
| PROD | reprise/v2-mz-1218 | 238fce2a2c | 2026-12-18T18:22 | etat V2-MZ : LOT 2 PRÊT |
| PROD | reprise/v2-mz-c-1218 | b02694f62b | 2026-12-18T20:20 | etat V2-MZ : Lot C PRÊT |
| PROD | reprise/v2-mz-sicht-1218 | afa771d45b | 2026-12-18T21:03 | V2-MZ PRIORITÉ 1 pose l (2/2) : garde zeit « hors v2, seuls les hôtes nommés » — les 3 hôtes des libel |
| PROD | reprise/v2-mz-zeit-1218 | 6f4d11032c | 2026-12-18T21:26 | V2-MZ LOT 2 (suite) : « Diese Woche » (wocheMoSo, maHeute/logic.js) sous fix:zeit_berlin_ma_1218 — semaine |
| PROD | reprise/mz-ios-pdf-1218 | f93bf79dc8 | 2026-12-19T01:40 | COMPAT-IOS n° 1+2 (V2-MZ) : worker pdf.js par ?worker&url (cible safari14, plus de static {} — tickets PDF  |
| PROD | reprise/mz-namen-hotfix-1219 | f6f69172af | 2026-12-19T05:51 | HOTFIX N1 : V2 nomme la personne (namenRegel) au lieu de l'UUID et l'Einsatz au lieu de KW/b/p — clé fix:v2 |

## C — 36 branches (PROD 5, ESSAI 23, AUCUN 8)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/c-maquette-zeit-1219 | ab454ab2a9 | 2026-12-19T02:33 | C c2-maquette-zeit (b) : harnais _chromium.js — un import .json (hors node_modules) devient un module JS (m |
| AUCUN | reprise/c-fichen-2-1219 | ceb89c8169 | 2026-12-19T02:41 | C c-fichen-2 : 6 fiches du compte 2 complétées (Empfehlung, Profil allemand, Rückweg app/base, Lohn/Projekt |
| AUCUN | reprise/c24-garde-f-1217 | f31ed7e7e4 | 2026-12-19T03:55 | état C 02:55Z |
| AUCUN | reprise/c-audit-cles-1219 | 1e3fdd341d | 2026-12-19T06:31 | AUDIT-CLÉS (C, 19.12, COORD) : docs/plan-1217/AUDIT-CLES.md généré par docs/plan-1217/outils/audit-cles.mj |
| AUCUN | reprise/c-paie-scripts-1219 | 6389f71fe3 | 2026-12-19T08:37 | C · garde de paie : toute magie d'exclusion reconnue (:(exclude,glob), :(top,exclude), :!, :^) ; NODE_OPTIONS |
| AUCUN | reprise/c-paie-scripts-1219b | e6cbfc83ea | 2026-12-19T09:27 | C · garde de paie des scripts : liens (a) relevé SANS paie (LIENS-LAUF-4 + LIENS-PLAN régénérés sous sur |
| AUCUN | reprise/c-paie-scripts-1219c | 293e8a4d7b | 2026-12-19T10:28 | C · garde de paie : graphe.mjs lit l'existence d'un fichier de paie de la base par son nom (rev-parse), jamai |
| AUCUN | reprise/c-paie-optin-1219 | e71a3b2b14 | 2026-12-19T10:34 | WIP ARRÊT 1219 : bouchon vite opt-in (PAIE_BOUCHON=an/streng ; par défaut chargement transitif), autorisé p |
| ESSAI | reprise/c-couverture-1218 | cf7c38990f | 2026-12-19T00:25 | couverture 1218 : rapport relancé — 107 clés, trous (a) 0 · (b) 0 · (c) 0 ; les sept bancs chromium |
| ESSAI | reprise/c-probe-fix-1218 | 4aa7b552bd | 2026-12-19T00:53 | F49-1 : la Probe du Steuerpult calcule avec le plafond d'une ligne propre (eigen/kette) comme le lecteur uniqu |
| ESSAI | reprise/c-sprache-n-1218 | 0a0caa03ae | 2026-12-19T02:14 | C LANGUE : fusion de pose-1218-n-essai e1a1bffb40 ; fichenIndex.json régénéré par son script (conflit de f |
| ESSAI | reprise/c-fichen-1219 | 723d616907 | 2026-12-19T02:18 | C c2-fichen (a) : 7 fiches du compte 2 — Rückweg complété (app identique ; ce qui reste en base), d'aprè |
| ESSAI | reprise/c-lage-null-1219 | 26298b1683 | 2026-12-19T02:40 | C lage-null : V2LageVoll.jsx:30 perimeterListe((quelle && quelle.verdikte) // []) — verdicts absents ne font |
| ESSAI | reprise/c-fermeture-1219 | 9e12f6dad0 | 2026-12-19T02:47 | C fermeture audit §07 : kalender.js:11 cite la fiche réelle concept-v2-ressourcen-1219.md (commentaire seule |
| ESSAI | reprise/c-fermeture-2-1219 | 4c66524113 | 2026-12-19T03:16 | C · fermeture : lecteur de clé dans ansicht/fermeture.js (schalter.js rendu à l'identique, liste d'exports  |
| ESSAI | reprise/c-quellenband-a61-1219 | 196bffae7b | 2026-12-19T03:41 | A61 (C) : écart « fonctions » des outils werkzeugTor noté dans A61-KEINE-PAIE-JSX.md (décision COORD 02:4 |
| ESSAI | reprise/c24-garde-f-essai-1219 | eb71a1a907 | 2026-12-19T03:45 | C24 garde-f sur l'essai (3d15ef81e8) : les 5 bancs node:test de tests/ablaeufe-1216 tournent sous vitest ; dok |
| ESSAI | reprise/c-registre-read-from-1219 | dd4ff9a32e | 2026-12-19T03:47 | registre read_from : + fix:planungspanel_1218, fix:zeit_berlin_ma_1218, netz:app_config_wache « an » prod et |
| ESSAI | reprise/c-d5-rouges-1219 | 93edc60ba5 | 2026-12-19T03:52 | d5 / d5bis rouges (C, 19.12) : 7 fichiers lus changés depuis dc158d345f (Planspiel host/lesen, selbst.js) + p |
| ESSAI | reprise/c-d2-registre-1219 | 780e346a5d | 2026-12-19T04:17 | d2-banc 9/10 + d5bis rouge (C, 19.12) : registre-lecture.json D2 — mzGeteilt1218.js (36) et v2BueroRelais.js |
| ESSAI | reprise/c-registre-revision-1219 | a11159605b | 2026-12-19T04:33 | registre.mjs:153 (C, 19.12, COORD) : Revision d'une ligne sans fichier de code = dernier commit de la fiche, s |
| ESSAI | reprise/c-fermeture-repin-1219 | e63cbda5bb | 2026-12-19T04:41 | fermeture-1219 réépinglé sur la prod a6dfc5b801 (C, 19.12, COORD) : version d'avant = BASIS + exactement le |
| ESSAI | reprise/c-fermeture-repin-2-1219 | b7c2aaa57c | 2026-12-19T04:45 | fermeture-1219 réépinglé sur la prod hotfix4 0cf942c777 (C, 19.12, COORD) : version d'avant de vergleich.js |
| ESSAI | reprise/c-chromium-iife-1219 | b8cb133676 | 2026-12-19T05:12 | D3 (C, 19.12) : bancs Chromium à assemblage propre qui tombaient sur « IIFE not supported for code-splitting |
| ESSAI | reprise/c-einzustand-a53-3-1219 | 28243336d5 | 2026-12-19T05:14 | d5bis (C, 19.12) : constat EinZustand.jsx après A53-3 (c0b0b26225) — v2A53An est désormais un lecteur loca |
| ESSAI | reprise/c-v2krise-kommentar-1219 | a0dfb4b1a2 | 2026-12-19T05:27 | V2Krise.jsx l.15 (C, 19.12, COORD) : commentaire A61 reformulé sans « src/supabase.js » (garde ecrans-172-1 |
| ESSAI | reprise/c-fermeture-repin-3-1219 | d9c76b0f6f | 2026-12-19T05:29 | fermeture-1219 sans épinglage de prod (C, 19.12, COORD, 3ᵉ rouge hotfix6) : version d'avant = la TÊTE moin |
| ESSAI | reprise/c-skips-1219 | 7604ef2e22 | 2026-12-19T05:39 | app-pruefung ④ (C, 19.12, décision COORD : l'app a raison) : une ligne « geste » sans valeur libre peut  |
| ESSAI | reprise/c-d5-fin-vagues-1219 | 884df560b8 | 2026-12-19T06:09 | d5 / d5bis fin des vagues (C, 19.12, tête B 868bb73079) : 12 fichiers lus changés depuis #154 (93edc60ba5)  |
| ESSAI | reprise/c-cles-corrections-1219 | 50dd612fee | 2026-12-19T07:47 | C · garde de paie : scripts/messung-schalter-manifest.mjs ne lit plus la paie (patch C2 I154h) ; entrées fig |
| ESSAI | reprise/c-d5-final-1219 | e5cf0cac0f | 2026-12-19T07:53 | d5 / d5bis réancrage FINAL (C, 19.12, tête de l'essai aa60adad16, A12) : 8 fichiers relus (reancrer-1219d.py |
| PROD | reprise/c5-projektierung-kv-1217 | ee57453635 | 2026-12-17T05:13 | C5 (suite) : 20261116100000 sort de NIE_IN_PROD ; requête de vérification en lecture seule pour 433820 / 433 |
| PROD | reprise/c24-prod-rouges-1218 | 92e21a201f | 2026-12-18T17:19 | Merge commit 'ac6af3562b' into reprise/pose-1217-k |
| PROD | reprise/c24-rouges3-1218 | 2df5213e3c | 2026-12-18T21:47 | C24 rouges UTC 3/4 : résultats UTC + Berlin (rapport C24-rouges3.md) |
| PROD | reprise/c-sprache-1218 | 84e77ebc4a | 2026-12-18T23:01 | SPRACHE 1218 : banc ⑤ — chaque ligne française posée par 120600 a son UPDATE allemand dans 530000 et son |
| PROD | reprise/c-vt2609-1218 | b213902078 | 2026-12-19T01:37 | vt2609 : oracle régénéré (_orakel-ableiten, mode orakel) — « + Mitarbeiter » vorkommen 5 → 6 (255c03 |

## P — 17 branches (PROD 5, ESSAI 9, AUCUN 3)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/p-planspiel-ouverture-1219 | 6604788142 | 2026-12-19T07:06 | perf:planspiel_ouverture_1219 (AUS) — la ville SVG affichée avant l'image de toute la ville : cacheBauen re |
| AUCUN | reprise/p-planspiel-ouverture-2-1219 | 0a9b80f319 | 2026-12-19T10:28 | perf:planspiel_ouverture_1219 (AUS) sur hotfix-planspiel-1219 0dcde1d995 — la ville SVG affichée avant l'im |
| AUCUN | reprise/p-planspiel-blatt-layout-1219 | b47d36e306 | 2026-12-19T10:42 | WIP perf:planspiel_blatt_layout_1219 (AUS) sur hotfix-planspiel-1219 0dcde1d995 — einsatz et caméra (karteF |
| ESSAI | reprise/p-lots-09-1218 | 0e7fefbfbd | 2026-12-18T23:21 | P-A Probe du pupitre (fenêtre P, option A) : clé AUS planspiel:pupitre_probe_1218 — avant un niveau d'Abla |
| ESSAI | reprise/p-f37-1218 | 1a2fe5e05a | 2026-12-19T00:37 | P · F37 (compte 2) intégré : responsable par confirmation + « ohne Antwort » (concept:v2_bestaetigung_ver |
| ESSAI | reprise/p-signal-innen-1218 | ae2f463136 | 2026-12-19T02:08 | P · état : signal-innen PRÊT |
| ESSAI | reprise/p-audit-a13-1219 | 82b9389adb | 2026-12-19T02:23 | P · audit A13/A18/A22 (3 clés AUS : fix:v2_eskalation_katalog_1219, fix:v2_signal_was_text_1219, fix:v2_sign |
| ESSAI | reprise/p-pose-n-rouges-1219 | cdf3928281 | 2026-12-19T03:04 | P · rouges pose n (essai e19e77461b) : 6 lecteurs sans Ablauf (patch compte 2 vague6/03, chacun sous sa clé, |
| ESSAI | reprise/p-garde-chiffres-1219 | 4a92fcc8c1 | 2026-12-19T04:20 | P · chiffres-einsatz ⑤ : signalOhneAblauf.js n'est pas la paie (« signa-lOhn-eAblauf »), nommé dans istP |
| ESSAI | reprise/p-liste-1218 | d7e363f706 | 2026-12-19T04:42 | P · état : H6 PRÊT |
| ESSAI | reprise/p-h6-recale-1219 | 9b2d0aecfb | 2026-12-19T06:05 | H6 recalé sur l'essai 94624ae905 : appDaten 148 lignes (#158/#230) ; garde renforcée — exactement 2 lignes |
| ESSAI | reprise/p-h6-garde-1219 | 6a63c72da4 | 2026-12-19T06:40 | H6 garde sans total figé (essai 813997e1de) : exactement 2 lignes d'avant H6 complétées portent la Liste (i |
| PROD | reprise/p1-pupitre-1217 | 53179076ba | 2026-12-18T20:50 | 450000 : commentaire seul — _basis = le corps EN PLACE à la pose (en prod 202300), SQL inchangé ; banc ⑥ |
| PROD | reprise/p-lotd-1218 | f02cd6252b | 2026-12-18T21:05 | état P : lot D-2 prêt |
| PROD | reprise/p-lotd-suite-1218 | c127ffc2ef | 2026-12-18T21:54 | P lot D suite : banc Chromium 390/1280 clair/sombre (Belastungsprobe, 16:40, Ziel suchen, Ergebniskontrolle) |
| PROD | reprise/p-buero-strategie-1218 | b88110eda9 | 2026-12-18T22:13 | Büro/Strategie : fusion tête pose l (bc08d40506, t12 corrigé) — NACH : 510000 après 460000 ; ETAT-CIBLE  |
| PROD | reprise/p-audit-09-10-1218 | 67287c9a67 | 2026-12-18T22:29 | Audit §09/§10 (fenêtre P) : AUDIT-09-10.md ; clé AUS concept:v2_audit_zwilling_1218 — 9.3 trois plans c |

## SELBST — 26 branches (PROD 7, ESSAI 14, AUCUN 5)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/selbst-vertretung-ende-a56-1219 | 1d469e04d3 | 2026-12-19T05:16 | état V2-SELBST : A56 n°29 |
| AUCUN | reprise/selbst-audit12-garde-1219 | 810169697e | 2026-12-19T05:23 | état V2-SELBST : garde audit12 |
| AUCUN | reprise/selbst-d1-recht-1219 | a295d2a157 | 2026-12-19T06:02 | AUDIT-SELBST D1 : 20261219630000 — droit nommé sonder.zwilling_selbst_einstellen (chefin + master, 1:1) ; c |
| AUCUN | reprise/selbst-d4-eigene-1219 | 6dc5a6266f | 2026-12-19T06:08 | AUDIT-SELBST D4 : 20261219640000 — lignes « eigene » suivent leur Bereich puis le global (clé serveur fix |
| AUCUN | reprise/selbst-d2-stopp-deckel-1219 | d9b3d27627 | 2026-12-19T06:20 | état V2-SELBST : D1–D5 |
| ESSAI | reprise/planspiel2-nurselbst-1218 | 9f6a7ec25c | 2026-12-19T00:51 | PLANSPIEL-2 · C2-SICHT-MA M1–M9 : _innen.js#nurSelbst / bueroSicht (sur namenRegel, aucune liste de rôles  |
| ESSAI | reprise/selbst-zurueck-recht-1219 | f56f5c1241 | 2026-12-19T04:48 | A44 : Selbst « Rückgängig » (zwilling_selbststaendigkeit_zuruecknehmen) — même garde que _setzen : aucu |
| ESSAI | reprise/selbst-zahlen-a23-1219 | 0fec36947a | 2026-12-19T04:53 | A23 : 661/104/765 n'étaient que des exemples dans deux commentaires de selbst.js (corrigés) ; aucune phrase  |
| ESSAI | reprise/selbst-audit-1219 | e20738a7a8 | 2026-12-19T05:30 | état V2-SELBST : AUDIT-SELBST |
| ESSAI | reprise/selbst-d5-ziele-soll-1219 | 66a1debb2b | 2026-12-19T05:41 | AUDIT-SELBST D5 : Ziele — le Soll rendu par le serveur, sinon « nicht gelesen » (fix:ziele_soll_1219 AUS = |
| ESSAI | reprise/selbst-d3-geld-zeile-1219 | a1cfa18c07 | 2026-12-19T05:52 | AUDIT-SELBST D3 : Geld, ligne ordinaire de la Selbstständigkeit V2 (fix:selbst_geld_zeile_1219 AUS) — nivea |
| ESSAI | reprise/selbst-a23-garde-1219 | 79de709738 | 2026-12-19T06:52 | M2 (recette R33) : le banc A23 quitte src/__tests__/a23-1219/ pour src/modules/v2/autonomie/__tests__/selbst-z |
| ESSAI | reprise/selbst-d124-1219 | d45be45cf1 | 2026-12-19T07:00 | V2-SELBST état (copie de reprise/plan-1217 5618f66d14) |
| ESSAI | reprise/selbst-m11-vertretung-rls-1219 | e948cc9f4a | 2026-12-19T07:12 | V2-SELBST état (copie de reprise/plan-1217 fe8f2af4a5) |
| ESSAI | reprise/selbst-a23-imports-1219 | ba2240dcb8 | 2026-12-19T07:15 | V2-SELBST état (copie plan) |
| ESSAI | reprise/selbst-lage-voll-1219 | 076aec87bc | 2026-12-19T08:45 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/selbst-lage-voll-1219 |
| ESSAI | reprise/selbst-r22-panne-1219 | 69a486331e | 2026-12-19T09:03 | banc i160d : migrations de paie écartées par leur nom AVANT lecture (PAIE_NAME + /lohn/i), signalé par B |
| ESSAI | reprise/selbst-empfehlung-1219 | 9c87a97b49 | 2026-12-19T10:21 | fiches SELBST : ligne « Empfehlung: an (COORD, 19.12, paquet allumage) » dans les 9 fiches du paquet (ordre  |
| ESSAI | reprise/selbst-erfunden-c1-1219 | 2fd0c8db7e | 2026-12-19T10:32 | banc erfunden-experte-1219 ③ : comparé à 65399fc859 avec fix:lage_voll_c1_1219 et fix:lage_voll_datum_1219 |
| PROD | reprise/v2-selbst-1217 | 6be1845b2f | 2026-12-18T15:07 | V2-SELBST LOT 1 PRÊT : état |
| PROD | reprise/v2-selbst2-1218 | a5ba9f5114 | 2026-12-18T15:25 | V2-SELBST LOT 2 PRÊT : état |
| PROD | reprise/v2-selbst3-1218 | 13578aaa8a | 2026-12-18T16:52 | V2-SELBST LOT 4 PRÊT : état |
| PROD | reprise/v2-selbst5-1218 | 30ca9bc1e2 | 2026-12-18T17:19 | état V2-SELBST : LOT 5 PRÊT |
| PROD | reprise/selbst-hp-fiche-1219 | 10051618f2 | 2026-12-19T09:15 | HOTFIX PLANSPIEL : fiche keine_fakezahlen — section « Ohne Schalter, COORD » (74b06eb449 FORME, A62), rele |
| PROD | reprise/selbst-ueberwachung-namen-1219 | 628d94c7fb | 2026-12-19T09:43 | Merge commit '43a3f1851e' into reprise/selbst-ueberwachung-namen-1219 |
| PROD | reprise/selbst-eskalation-null-1219 | afa976d989 | 2026-12-19T09:55 | HOTFIX PLANSPIEL (keine_fakezahlen) : Eskalation « eigene Ketten » lue vide → « keine eigenen Ketten gele |

## RACCORD — 50 branches (PROD 19, ESSAI 26, AUCUN 5)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/v2-raccord-l6-1218 | ee056bbba6 | 2026-12-18T15:32 | V2-RACCORD LOT 6 : convergence 16.1-16.2/16.7 — un calcul mémorisé (lauf) pour écrans, Meine Signale et J |
| AUCUN | reprise/v2-raccord-l7-1218 | b4d6821fb0 | 2026-12-18T15:44 | V2-RACCORD LOT 7 : 16.4 — calcul par étapes à l'écran (progression, Abbrechen/Weiter), mesure p50/p95 gé |
| AUCUN | reprise/v2-raccord-ma-recette-1218 | 70b925367d | 2026-12-18T21:48 | état V2-RACCORD : recette staging MA PRÊT |
| AUCUN | reprise/raccord-c2-patchs-js-1218 | 2a98d36e4c | 2026-12-19T10:35 | état V2-RACCORD 09:50Z |
| AUCUN | reprise/raccord-signaletor-barrel-1219 | 0018e15c49 | 2026-12-19T10:53 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/raccord-signaletor-barrel-1219 |
| ESSAI | reprise/raccord-c2-patchs-js-03b-1218 | e3cd0ff9a9 | 2026-12-19T01:19 | C2-PATCHS-JS 03b : preuve bureau + ma choisi (rouge sans 03b, vert avec) |
| ESSAI | reprise/v2-raccord-audit16-1218 | 9ffa4fd3f6 | 2026-12-19T02:31 | A36 : fiche concept:v2_audit16_1218 — Empfehlung: aus (aucun appelant ne lit la clé ; vertragEcht a la sien |
| ESSAI | reprise/raccord-zwei-tabs-c1-1218 | d2211dd0b6 | 2026-12-19T02:38 | A44 : garde client du retour réservé (reservieren/abschliessen) — compte sans profil de bureau : aucun app |
| ESSAI | reprise/raccord-rouges-base-n-1219 | 276014a48f | 2026-12-19T02:45 | Rouges de base pose n : ecrans-172 App.jsx base = R7-FIX 7c9d345f77 (preuve : 3 lignes complétées, 0 ajouté |
| ESSAI | reprise/raccord-heute-zuerst-1219 | f172f69a52 | 2026-12-19T02:56 | E-1/E-2 « Heute zuerst » : HeuteZuerst.jsx repris du compte 2 (a256184cca), monté par tagesbericht/index.js |
| ESSAI | reprise/raccord-json-chromium-1219 | b8cee05d40 | 2026-12-19T03:10 | Harnais : greffon commun jsonAlsModul dans _chromium.js (einSkript + buendeln) — un .json devient un module  |
| ESSAI | reprise/raccord-rouges-base-n2-1219 | 17037b8945 | 2026-12-19T03:14 | Rouges de base pose n (2) : zeit V2_HOSTS déclare useC2Quellen → kanal/* et innenMotor → quellen/anschlus |
| ESSAI | reprise/raccord-heute-zuerst-paie-1219 | fab3d265e3 | 2026-12-19T03:16 | HeuteZuerst sans paie : profils de l'acteur par akteurKarte (aucun import), plus fixProfileSicht1216 (→ role |
| ESSAI | reprise/raccord-a52-1219 | c99ec46e67 | 2026-12-19T03:19 | A52 (a) T08 : banc de largeur de la bande premium — 360/390/414/1280, clair/sombre, clé AUS et AN : aucun d |
| ESSAI | reprise/raccord-buero-listen-1219 | a96ee906bb | 2026-12-19T03:34 | A52 (b) n°25 (V2-RACCORD) : quatre listes Büro sur la lecture réelle (Vertretungsplan + Fristen woche) derr |
| ESSAI | reprise/raccord-verdicts-cles-1219 | 95265d8b45 | 2026-12-19T03:57 | WIP V2-RACCORD verdicts des clés : banc Chromium AN/AUS fix:planungspanel_1218 + fix:zeit_berlin_ma_1218 (16/ |
| ESSAI | reprise/raccord-zeit-doublon-1219 | 357d51b842 | 2026-12-19T04:00 | V2-RACCORD : zeit V2_HOSTS — doublon useC2Quellen.js retiré (ligne #118), garde l'import réel ansicht/kana |
| ESSAI | reprise/raccord-z1-docs-bancs-1219 | 80fd4872af | 2026-12-19T04:17 | V2-RACCORD zéro oubli : docs et bancs des z1/* restés hors essai (base 8069744458) |
| ESSAI | reprise/raccord-anciens-docs-1219 | 765d260e4b | 2026-12-19T04:23 | V2-RACCORD zéro oubli : docs et outils des anciennes branches reprise/m3 (base essai 82b71f3272), 0 fichier p |
| ESSAI | reprise/raccord-audit104-garde-1219 | df12fd0f26 | 2026-12-19T04:31 | V2-RACCORD : garde d'audit-10-4 bornée au diff exact du lot (f172f69a52, fab3d265e3) au lieu du sha de pose c |
| ESSAI | reprise/raccord-eventlog-lage-messung-1219 | b328994df6 | 2026-12-19T05:14 | V2-RACCORD : eventlog-direkt-garde — scripts/lenteur/1214/lage-messung.mjs (livré par #172) listé comme le |
| ESSAI | reprise/raccord-ziele-porte-1219 | 01c42051d0 | 2026-12-19T07:24 | RACCORD (19.12) ziele-pglite ⑨ : « Heute zuerst » lit les Ziele par une porte (tagesbericht/zieleQuelle.js |
| ESSAI | reprise/raccord-c1-i162-i158c-1219 | f9dc3b92f2 | 2026-12-19T08:17 | RACCORD : fusion de la tête d'essai a75a845981 ; générés (fichenIndex, schalterManifest, REGISTRE) régén |
| ESSAI | reprise/raccord-pilot-manuell-1219 | b3ccc7f817 | 2026-12-19T08:26 | RACCORD (19.12) A22 · plan du pilote : concept:v2_rechnungen_echt_1219 en MANUELL (Geld / Projekte, ne s'allu |
| ESSAI | reprise/raccord-ziele-paie-1219 | 643d9432fd | 2026-12-19T08:31 | RACCORD (19.12) pilot-1218 : git grep exclut la paie (pathspecs PAIE_AUSSCHLUSS de C, concordance vérifiée)  |
| ESSAI | reprise/raccord-i163d-1219 | 0be600e355 | 2026-12-19T08:53 | RACCORD I163d : sha AUS du banc remesuré sur la tête fd4be69fb7 SANS le patch (d5a6880a2cb28d0b, UTC et Berl |
| ESSAI | reprise/raccord-i166b-1219 | 69f71ea64d | 2026-12-19T09:04 | raccord I166b : registre régénéré (script) |
| ESSAI | reprise/raccord-r09-fahrer-1219 | fae50f4bb0 | 2026-12-19T09:12 | raccord R09 : registre régénéré (script) |
| ESSAI | reprise/raccord-suivis-1219 | 56c0ca6bb7 | 2026-12-19T09:24 | raccord I166b : banc prognose-echt — l'hôte V2ZeitBand → prognose134/dazu.js admis sous la clé AUS (acco |
| ESSAI | reprise/raccord-sicht-paie-1219 | 3a017686e3 | 2026-12-19T09:44 | raccord sicht-1218 : PAIE_NAME avant toute lecture (parcours de src, liste des migrations « lohn ») + concor |
| ESSAI | reprise/raccord-fiches-dossier-1219 | 4879b592dc | 2026-12-19T09:50 | raccord fiches DOSSIER : hotfix-ecran-* restent des fiches du compte 1 (sans la mention c2, règle C2_FICHE du |
| PROD | reprise/v2-raccord-1217 | bc9f3f52ca | 2026-12-18T15:03 | etat V2-RACCORD : LOT 3 prêt, contrôle final |
| PROD | reprise/v2-raccord-ecrans-1218 | 5e018910da | 2026-12-18T15:17 | etat V2-RACCORD : LOT 4 prêt |
| PROD | reprise/v2-raccord-l5-1218 | 4868f05092 | 2026-12-18T15:27 | V2-RACCORD LOT 5 : 12.3 verdicts V2 → Meine Signale par la porte SIGNALE (clé concept:v2_signale_1218 AUS,  |
| PROD | reprise/v2-raccord-juges-1218 | 8ea4b51578 | 2026-12-18T16:05 | V2-RACCORD LOT 4b (3) : lecture dédiée côté anschluss (porte storage existante, déclenchée par QuellenBa |
| PROD | reprise/v2-raccord-final-1218 | 9c804ba8ac | 2026-12-18T16:09 | V2-RACCORD final : 4b + LOT 6 + LOT 7 réconciliés ; état de mesure avec registre de titres, MESSUNG-16-4 r |
| PROD | reprise/v2-raccord-dokumente-1218 | 800fb75b29 | 2026-12-18T16:18 | V2-RACCORD LOT 4c : maPlanbar sans paie (dossier personnel) + 32 cas d'équivalence ; relais state:verwaltung  |
| PROD | reprise/v2-raccord-abdeckung-1218 | e3b8bcbfbb | 2026-12-18T16:31 | V2-RACCORD LOT 4d : hotfix:abdeckung_1214 sur le chemin réel (scheinLage / nurNichtGeprueft sans paie, 3 éta |
| PROD | reprise/v2-raccord-rechte-1218 | c545d98857 | 2026-12-18T16:53 | V2-RACCORD LOT 4e : filtre de droits du profil courant (droits du Verlauf par domaine) sur tous les écrans V2 |
| PROD | reprise/v2-raccord-gesamt-1218 | 3d890c3ea4 | 2026-12-18T17:19 | V2-RACCORD LOT 4f : tous les domaines sur le chemin réel (gesamtPruefen, besoins enregistrés, Büro, J-1/J+1 |
| PROD | reprise/v2-raccord-sperre-1218 | 0bfc620c17 | 2026-12-18T17:33 | V2-RACCORD LOT 4g : n'écarter que ce que l'app dit gesperrt (réglages de l'app, plan.sperre_serveur) ; titre |
| PROD | reprise/v2-raccord-quellen-1218 | 59e91fbffa | 2026-12-18T17:52 | V2-RACCORD R3 : sources et temps à l'écran (6 états, heure de lecture, S−1/S+1, Neu lesen), clé concept: |
| PROD | reprise/v2-raccord-r30-1218 | ac0f74b700 | 2026-12-18T18:11 | V2-RACCORD correctif R30 : le banc pose profil et table des droits comme l'app (règle 4e) ; « Vertretungspla |
| PROD | reprise/v2-raccord-lot7-1218 | 486af1fe4f | 2026-12-18T18:46 | V2-RACCORD correctif LOT 7 Chromium : profil posé par la porte de l'app (setVerlaufAkteur) ; calculs comptés |
| PROD | reprise/v2-raccord-signale-1218 | 9d75d51bcf | 2026-12-18T20:11 | etat V2-RACCORD R4 |
| PROD | reprise/v2-raccord-ma-panel-1218 | f37b537ba3 | 2026-12-18T21:13 | état V2-RACCORD : panel MA PRÊT |
| PROD | reprise/raccord-ladewache-l-1218 | 164d54c901 | 2026-12-18T21:57 | panel MA : plus d'écouteur global « click » (ladewache ⑦) — onClickCapture local (div de recherche, env |
| PROD | reprise/raccord-klassen-l-1218 | 4d335bf1ec | 2026-12-18T22:14 | raccord klassen : .ma-name-feld définie dans la feuille Stammdaten (stamm-mitarbeiter, même ligne que .inp ; |
| PROD | reprise/v2-raccord-r7-1218 | f9301fa7a9 | 2026-12-18T22:23 | WIP R7 (B)+(C) : recette deux onglets (double PGlite r33, semaine de test 2031) + banc à sec ; état |
| PROD | reprise/v2-raccord-perf-lauf-1218 | 0213a2c6aa | 2026-12-18T22:53 | PERF-LAUF : fiche — mesures CPU ×4 (le ralenti CDP ne freine pas le Worker, dit) |

## RECETTE — 19 branches (PROD 8, ESSAI 8, AUCUN 3)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/recette-echt-bancs-1219 | 55c3f014de | 2026-12-19T07:04 | V2-RECETTE · rallumage R0–R2 : banc « AN + lecteur réel » et « aucun € » (montant piégé), sur hotf |
| AUCUN | reprise/paie-garde-refus-1219 | d90b6e3b87 | 2026-12-19T10:06 | PAIE (garde RECETTE 19.12, ordre COORD) : 45 bancs refusés par le garde n'ouvrent plus la paie — parcours f |
| AUCUN | reprise/rollen-recht2-1219 | 00ee32a1cb | 2026-12-19T10:35 | WIP ARRÊT 1219 : brouillon rollen-recht2 (04:23), probablement remplacé par reprise/rollen-recht3-1219 @ 851 |
| ESSAI | reprise/recette-pose-n-1219 | 41ebcaa173 | 2026-12-19T03:18 | A33 : recette R01–R60 sur la pose n à blanc (5667ff4185) — 67 verts, R33 rouge (595600, compte 2) ; rouge |
| ESSAI | reprise/v2-recette-an-c1-1218 | 80e623b337 | 2026-12-19T03:37 | REPRISE RECETTE-AN C1 : rapport docs/plan-1217/recette/RECETTE-AN-C1.md (33 clés AN, 16 BUERO + MA, 390/1280, |
| ESSAI | reprise/rollen-recht-1219 | b2872c8f52 | 2026-12-19T04:23 | fix:rollen_recht_1219 — droits par nom de rôle : role_permissions au lieu de listes en dur (Planspiel, V2) |
| ESSAI | reprise/rollen-recht3-1219 | 851bcfdac6 | 2026-12-19T05:34 | registre V2 régénéré (node scripts/v2-registre/registre.mjs) après le lot 2 droits |
| ESSAI | reprise/recette-r33-import-1219 | 4d05902706 | 2026-12-19T05:46 | dossier-r6 zwei Tabs ⑤ : le refus sans réservation est PT409 depuis 20261219640000 (plus jamais 40001) |
| ESSAI | reprise/recette-r33-domaenen-1219 | 5deb0799fd | 2026-12-19T05:59 | V2-RECETTE · M12 : registre régénéré (scripts/v2-registre/registre.mjs) |
| ESSAI | reprise/recette-echt-r02-1219 | 4b2f336b28 | 2026-12-19T06:54 | V2-RECETTE · registre régénéré (scripts/v2-registre/registre.mjs) |
| ESSAI | reprise/recette-echt-bancs2-1219 | 645eac526f | 2026-12-19T07:11 | V2-RECETTE · registre régénéré après fusion de l'essai 017f8de89a (scripts/v2-registre/registre.mjs) |
| PROD | reprise/v2-recette-1217 | c959ef5c1a | 2026-12-18T15:06 | V2-RECETTE LOT 1 : RECETTE.md — révision testée exacte |
| PROD | reprise/v2-recette2-1218 | fb8bfc0a92 | 2026-12-18T17:11 | V2-RECETTE LOT 3 : RECETTE.md, geprueft.gen.js et registre régénérés (série @33499e503f, 68/68 vert UTC+B |
| PROD | reprise/v2-recette3c-1218 | 69a589b0de | 2026-12-18T18:09 | LOT 3c : einSkript/dynStatischFuer partagés (_chromium.js) ; 4 harnais locaux rouges réparés ; terrain-rece |
| PROD | reprise/v2-recette3d-1218 | ba5d7c9255 | 2026-12-18T19:57 | LOT 3d + R7 : état (PRÊT) |
| PROD | reprise/v2-recette-final-1218 | 13af5a802e | 2026-12-18T20:21 | registre : défauts prod = pose k (en prod), intégration = pose l ; REGISTRE-LIVRAISON régénéré (--check  |
| PROD | reprise/v2-recette-r33-1218 | 6a43136fc0 | 2026-12-18T22:34 | fusion pose l finale 6a19529536 dans R33 |
| PROD | reprise/v2-recette-l-1218 | d454b85b13 | 2026-12-18T22:53 | rejeu final V2 pose l 6a43136fc0 : RECETTE.md 68/68 vert (UTC+Berlin 115 fichiers, 1692/1692), geprueft.gen.js |
| PROD | reprise/v2-recette-r33m-1218 | d86dfc4bf8 | 2026-12-18T22:56 | R33 ② pose m : liste nommée des migrations V2 admises (200000 ueberwachung, 490000 dossier R6) ; chacune ne |

## ROUGES — 18 branches (PROD 5, ESSAI 7, AUCUN 6)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/rouges-planspiel-null-hotfix-1219 | e07bc4deec | 2026-12-19T06:39 | HOTFIX Planspiel P1 fix:planspiel_laufend_null_1219 (AUS) sur prod 0cfa530676 + fix:planspiel_null_1218 (cherr |
| AUCUN | reprise/rouges-probe-fest-1219 | 76c580d24f | 2026-12-19T06:50 | ROUGES ④ fix:planspiel_probe_fest_1219 (AUS) : app-pruefung « chaque ligne réglable : Probe » — 4 ligne |
| AUCUN | reprise/dossier-rouges-n2-1219 | 4e967f9385 | 2026-12-19T06:51 | zwilling-suite-1218-chromium : la scène charge FaulerBildschirm.jsx (déposant de faul, kern/appTor A61) comm |
| AUCUN | reprise/rouges-einstellen-lesbar-1219 | 742efa43ac | 2026-12-19T09:38 | fix(planspiel): lesbar 1219 — fonctions actives selon le RPC (archiviert), Stamm vide → un seul choix ferm |
| AUCUN | reprise/rouges-1218 | e0553769f0 | 2026-12-19T10:41 | etat(ROUGES): 09:41Z — lesbar v2, demo netzVerlauf |
| AUCUN | reprise/rouges-demo-netzverlauf-1219 | baaa381171 | 2026-12-19T10:41 | ROUGES fix:planspiel_demo_netzverlauf_1219 (AUS) : monde de démo — Verlauf du Netz inventé et marqué (dem |
| ESSAI | reprise/rouges-chunk-1218 | 0746dbb384 | 2026-12-19T00:01 | Merge remote-tracking branch 'origin/reprise/pose-cloud-alte-assets-1218' into reprise/rouges-chunk-1218 |
| ESSAI | reprise/dossier-rouges-n-1218 | c4631e4c39 | 2026-12-19T01:22 | Rouges préexistants pose n : 7-ereignis-start ⑥ (200000 V2-TERRAIN R8 redéfinit zwilling_fakten_melden de  |
| ESSAI | reprise/rouges-403-1218 | b19a244ce1 | 2026-12-19T02:19 | ROUGES 403 : fix403.js sans import JSON (liste déclarée en JS ; la copie JSON du scan doit lui être égale) |
| ESSAI | reprise/dossier-rouges-n-1219 | 4ec271fec7 | 2026-12-19T06:43 | speicher-r6 : V2Ergebniskontrolle (A8, 85fa90b5cb) nommé parmi les importeurs — lecture seule (dossierLesen |
| ESSAI | reprise/rouges-probe-fest-hotfix-1219 | 1450609dfc | 2026-12-19T07:19 | ROUGES ④ fix:planspiel_probe_fest_1219 (AUS) élargi : toute ligne ouverte comme réglable (stand « geste  |
| ESSAI | reprise/rouges-einstellen-tempo-1219 | 18936d092c | 2026-12-19T08:42 | ROUGES ④ fix:planspiel_einstellen_erhalten_1219 (AUS) : clics perdus de l'onglet Einstellen — la fiche de  |
| ESSAI | reprise/rouges-probe-streng-1219 | b3633885a8 | 2026-12-19T09:09 | ROUGES app-pruefung ④ strict (COORD) : « nicht geladen/konnte nicht » dans la phrase de Probe = la Probe n |
| PROD | reprise/c12-rouges-1217 | 8b71121bf6 | 2026-12-17T06:12 | C12 suite : rechte-matrix-1215 ① vert — serverRechte.json cite les dernières définitions de zwilling_reg |
| PROD | reprise/c16-rouges-1217 | 70a16a40c5 | 2026-12-17T08:37 | C16 + C18 : vertretung-pglite 24/24 — la garde « après D1 » comptait 476 noms pour 479 (201000/201100 éc |
| PROD | reprise/c20-rechte-rouges-1217 | f5476b71b8 | 2026-12-17T10:08 | C20 suite : gardes t2k ③ et planspiel ③ selon les décisions de la coordination |
| PROD | reprise/c8-rouges-pose-1217 | ab20e390a7 | 2026-12-17T10:21 | C8 rouges pose 1217 : les 5 bancs du catalogue à 535 (vrais défauts corrigés) + classes des 8 tables Vernet |
| PROD | reprise/rouges-planspiel-hotfix-4827-1219 | 4ce58c5a4b | 2026-12-19T07:31 | ROUGES ④ fix:planspiel_probe_fest_1219 (AUS) élargi : toute ligne ouverte comme réglable (stand « geste  |

## PLANSPIEL — 33 branches (PROD 15, ESSAI 6, AUCUN 12)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/planspiel-contrat-1215 | b09d041c6e | 2026-12-15T20:29 | Planspiel 1215 : lots O5–O8 |
| AUCUN | reprise/planspiel-o7-fiche-1215 | d0c0d5edb8 | 2026-12-15T23:03 | Planspiel 1215 · O7 : rapport — banc de sécurité de H1 vert sur mon lot (UTC et Berlin) |
| AUCUN | reprise/planspiel-o11-pruefung-1215 | e231256c28 | 2026-12-16T00:03 | planspiel 1215 · O11 : rapport (prod 92a029a9c9 : 108 tenues, 12 rouges avec leur cause) |
| AUCUN | reprise/planspiel-maquette-1215 | b9ff2007fb | 2026-12-16T01:03 | planspiel 1215 : O11 — nettoyage synchrone des textes et étiquettes sans chevauchement dans l'app |
| AUCUN | reprise/hotfix-planspiel-reiter-1216 | 61ed12d12d | 2026-12-16T09:48 | hotfix planspiel 1216 · design : fin du RAPPORT (bancs ; le rouge « motif interdit » vient de la fusion ABL |
| AUCUN | reprise/planspiel-korrektur-1216 | de39631b80 | 2026-12-17T02:24 | stand 17.12 : SESSION A — A5 posé (10b1daca95), bancs UTC et Berlin 39/39, build 139, O11 AUS vert |
| AUCUN | reprise/planspiel-live-1218 | 5e22ba214a | 2026-12-18T18:32 | état V2 17:32 UTC |
| AUCUN | reprise/planspiel-vorladen-2-1219 | 20cf838212 | 2026-12-19T04:42 | rollen-inventar : codeVorladen1219.js:39 BUERO_PROFILE.includes(profil() classée « tor » (zwilling_buero_pr |
| AUCUN | reprise/planspiel-keine-fakezahlen-1219 | 831948eac6 | 2026-12-19T07:00 | HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · banc sur la carte de prod + « 0 erfunden/Kopie » |
| AUCUN | reprise/hotfix-planspiel-quartiere-null-1219 | 415b8120f9 | 2026-12-19T10:34 | PLANSPIEL-3 HOTFIX 1219 (COORD 09:01/09:19), base prod 9d0a695fed : 1. Quartiere : tuile à source non lue → |
| AUCUN | reprise/planspiel-relais-1219 | 0bc5be1488 | 2026-12-19T10:47 | PLANSPIEL RELAIS 19.12. 09:45Z : état, outils et sondes pour la fenêtre qui reprend (à ne pas fusionner) |
| AUCUN | reprise/hotfix-planspiel-tor2-1219 | e9f67d3121 | 2026-12-19T10:54 | Merge commit 'e975655dc8' into reprise/hotfix-planspiel-tor2-1219 |
| ESSAI | reprise/planspiel-vorladen-1219 | 1a8e72b93c | 2026-12-19T03:35 | état V2-SELBST |
| ESSAI | reprise/planspiel-a5-spiegel-1219 | 8c2abba295 | 2026-12-19T04:31 | PLANSPIEL LOT A5 (reprise de 10b1daca95 sur l'essai 3d15ef81e8) : la ville lit les envois de signaux et la fil |
| ESSAI | reprise/planspiel-a5-rollen-1219 | a8c9a0ac77 | 2026-12-19T05:06 | PLANSPIEL A5 · rôles (fix:rollen_recht_1219) : le miroir A5 lit le droit sonder.vollzugriff au lieu de PLANS |
| ESSAI | reprise/planspiel-v2-1218 | b7f2c648f8 | 2026-12-19T05:30 | PLANSPIEL LOT FIL — captures : le journal « Seit deinem letzten Blick » ouvert, dans l'en-tête corrigé d |
| ESSAI | reprise/planspiel-fil-1219 | 540f99c46f | 2026-12-19T06:30 | PLANSPIEL FIL 1219 : ablauf-browser-1218 ⑥ attend le niveau d'avant après Échap (comme ③) |
| ESSAI | reprise/planspiel-praefix-1219 | 5eb3e94d5d | 2026-12-19T06:52 | PLANSPIEL · essai 4fc617b767 : la clé du journal E3 admise par la Diagnose + H6 recalé sur appDaten 155 lig |
| PROD | reprise/planspiel-h2-gesten-1215 | de8d1f22ec | 2026-12-15T20:21 | Planspiel 1215 · H2 Gestes : un adaptateur par réglage, branché sur le geste existant |
| PROD | reprise/planspiel-o3-regelkreis-1215 | b22cc064a9 | 2026-12-15T20:41 | Planspiel 1215 · O3 : rapport PRÊT À FUSIONNER |
| PROD | reprise/planspiel-o1-ablaeufe-1215 | 7c9f16811e | 2026-12-15T20:43 | Planspiel 1215 · O1 : « Du bist dran » depuis la file Mein Zwilling (paie/geld en titre seul), détection d |
| PROD | reprise/planspiel-o2-signale-1215 | 1d4faf6013 | 2026-12-15T20:43 | Planspiel 1215 · O2 : réponse à FOND-V23 E3 et croisement avec les droits d'écran |
| PROD | reprise/planspiel-o4-waswaere-1215 | 8a1c361e99 | 2026-12-15T20:43 | Planspiel 1215 · O4 : les Hebel de l'app (HEBEL + ZIEL_HEBEL), sans OPTION_ZEILE |
| PROD | reprise/planspiel-o5-einstellen-1215 | bc5aa3ff71 | 2026-12-15T20:45 | Planspiel 1215 · O5 Einstellen : paie grise (Soll Lohn, Frist vorschuss_2t, Vertretung, Träger) — « Lohn  |
| PROD | reprise/planspiel-h4-garde-1215 | 967b779307 | 2026-12-15T20:50 | planspiel 1215 H4 — gardes transverses sur src/modules/planspiel1215/** |
| PROD | reprise/planspiel-o8-laeuft-1215 | 66ca2101fb | 2026-12-15T20:53 | Planspiel 1215 · O8 : rapport — routage über die Funktion |
| PROD | reprise/planspiel-o6-vues-1215 | 60fb842fc5 | 2026-12-15T21:00 | Planspiel 1215 · O6 Vues : banc indépendant des lecteurs fusionnés ; rapport (vérifié sur planspiel-prod- |
| PROD | reprise/planspiel-o10-rechte-1215 | 338a618c0a | 2026-12-15T21:02 | planspiel 1215 · O10 : rapport |
| PROD | reprise/planspiel-o9-geschichten-1215 | 900d2c71e0 | 2026-12-15T21:08 | planspiel 1215 · O9 : rapport |
| PROD | reprise/planspiel-o12-finition-1215 | c5b3966c7d | 2026-12-15T21:18 | Planspiel 1215 · O12 : rapport (PRÊT À FUSIONNER 1a214ea116) |
| PROD | reprise/planspiel-prod-1215 | f1677c774b | 2026-12-16T02:32 | planspiel 1215 : la couche téléphone ne touche pas le Planspiel (mesure 0 sur 2205 éléments) ; bancs : att |
| PROD | reprise/audit-planspiel-1218 | 60b32fe476 | 2026-12-18T22:47 | Merge branch 'reprise/planspiel2-e6-1218' of https://github.com/Wilyjames/josan-app into reprise/audit-planspi |
| PROD | reprise/planspiel-keine-fakezahlen-quelle-1219 | 3adafd4851 | 2026-12-19T08:30 | HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · fenêtre de chargement : la clé lue AVANT les lecture |

## PLANSPIEL-2 — 24 branches (PROD 10, ESSAI 10, AUCUN 4)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/planspiel2-hotfix-final-1219 | 0fb6eacd32 | 2026-12-19T07:47 | banc hotfix-final : clé fix:planspiel_keine_fakezahlen_1219 AN par défaut ; « (erfunden) » dans un intéri |
| AUCUN | reprise/planspiel2-innen-visuel-1219 | f8c2e03643 | 2026-12-19T09:58 | PLANSPIEL-2 VERDICTS-CLES : relevé CSS des intérieurs AN/AUS (MD seulement, relevés bruts hors dépôt) |
| AUCUN | reprise/planspiel2-innen-texte-1219 | cf8b0b5b1c | 2026-12-19T10:03 | PLANSPIEL-2 TEXTE : source non lue sans mot → « Eine weitere Quelle » (clé AN) + banc innen-ids-1219 (6 d |
| AUCUN | reprise/planspiel2-innen-texte-prod-1219 | 6fa429174c | 2026-12-19T10:09 | TEXTE sur prod 21309d3a82 : schalterManifest régénéré par script (fix:planspiel_texte_1219 compté) |
| ESSAI | reprise/planspiel2-d1-1218 | e454bb7716 | 2026-12-18T23:44 | PLANSPIEL-2 : D1+E3, points V2 — vonFuer (marge 2 min) repris de C1, garde H4 sur fil.js au banc, raison du  |
| ESSAI | reprise/planspiel2-ablauf-innen-1218 | 69fbf7081e | 2026-12-19T01:09 | Abläufe d'un intérieur de domaine : « Ablauf öffnen » → onZiel(ablauf:<id>) quand l'hôte passe ablaufZ |
| ESSAI | reprise/planspiel2-fil-1219 | 481fcbdc76 | 2026-12-19T04:50 | FIL 1219 (captures de PLANSPIEL) : le journal montre le rôle en libellé (DROLE_LABEL : chefin → Geschäfts |
| ESSAI | reprise/planspiel2-quelle-wort-2-1219 | c52c81a218 | 2026-12-19T05:15 | QUELLE_WORT : trois clés de source des lecteurs de l'essai B sans mot — ablaufStufen → Stufen der Abläuf |
| ESSAI | reprise/planspiel2-innen-browser-skip-1219 | 00b83b59ad | 2026-12-19T05:25 | innen-browser-1218 ⑪ (captures de « Südtor ») : plus de skipIf — tourne toujours comme ⑦ ; sans RELEV |
| ESSAI | reprise/planspiel2-signale-szene-1218 | 6daa38939e | 2026-12-19T05:39 | banc §2d : le motif de zuordnung.py retrouve exactement LESER_JE_TYP de signalOhneAblauf.js ; un sig.<type> d |
| ESSAI | reprise/planspiel2-innen-krumel-1219 | 3af9ad53c7 | 2026-12-19T06:06 | KRUMEL 1219 (relevé CSS de PLANSPIEL, planspiel:ablauf_innen_1218 à 390) : le fil d'Ariane passe à la ligne |
| ESSAI | reprise/planspiel2-ablauf-gesten-1219 | 278f189417 | 2026-12-19T07:28 | GESTEN sous clé (décision COORD, P-48) : fix:planspiel_gesten_null_1219, AUS = gesten [] comme hier (HTML id |
| ESSAI | reprise/planspiel2-gesten-fiche-1219 | 4d27a2a3ff | 2026-12-19T07:53 | fiche de clé fix:planspiel_gesten_null_1219 (ROUGE de B sur 278f189417) : Profil, Empfehlung, Rückweg, valeu |
| ESSAI | reprise/planspiel2-menage-releves-1219 | acc4708ade | 2026-12-19T08:35 | Ménage (COORD) : 8 relevés JSON bruts de PLANSPIEL-2 retirés du dépôt (innen-abdeckung/*.json, maquette-s |
| PROD | reprise/planspiel2-innen-1218 | 7844664e72 | 2026-12-18T22:05 | PLANSPIEL-2 : titres d'étapes du catalogue en allemand (SCHRITT_TEXT + schrittText : snake_case → libellé, |
| PROD | reprise/planspiel2-e5-1218 | 5d5a356e3e | 2026-12-18T22:10 | PLANSPIEL-2 LOT E5 : quartiers V2 réels (lesenQuartiere + QuartiereAnsicht, clé planspiel:quartiere_echt_121 |
| PROD | reprise/planspiel2-e6-1218 | f41f5e66bb | 2026-12-18T22:47 | PLANSPIEL-2 E6 : ZentraleAnsicht passe anker et filter à InnenAnsicht (entrée depuis un élément de la vill |
| PROD | reprise/planspiel2-f43-1218 | 596332e33f | 2026-12-19T00:10 | PLANSPIEL-2 · F43 : B5 finanzen « offen » vide/null ≠ bezahlt (nicht gelesen), .fails retiré ; B3 garde  |
| PROD | reprise/planspiel2-kw-leser-1218 | ddaa7e6a87 | 2026-12-19T00:12 | PLANSPIEL-2 : KW des 6 lecteurs — le curseur se lit aussi dans stand.kw (relevé de couverture PLANSPIEL-3) |
| PROD | reprise/planspiel2-abdeckung-haeuser-1218 | d64fed23ef | 2026-12-19T01:41 | Couverture des intérieurs : compte les maisons du canevas (PL.ids + PL.karte.haus), distingue dessiné / clic |
| PROD | reprise/planspiel2-wenn-390-1219 | c9992ec3b3 | 2026-12-19T02:52 | Planspiel « Was wäre, wenn? » au téléphone (capture du Chef, prod 390) : entrées empilées, pastille sou |
| PROD | reprise/planspiel2-innen-ablauf-titel-1219 | 199e8e25b0 | 2026-12-19T03:55 | innen-browser-1218 ⑦ : plus de skip (COORD : skipped = rouge) — tourne toujours ; sans RELEVES, captures d |
| PROD | reprise/planspiel2-quelle-wort-1219 | 056ae1ff0f | 2026-12-19T04:38 | QUELLE_WORT des intérieurs : une source non lue s'écrit avec son mot allemand (« Material: nicht gelesen.  |
| PROD | reprise/planspiel2-klickzonen-1219 | 39289e771c | 2026-12-19T07:34 | Merge commit '1ec2cda549' into reprise/planspiel2-klickzonen-1219 |

## PLANSPIEL-3 — 15 branches (PROD 7, ESSAI 5, AUCUN 3)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/planspiel3-cles-1219 | e40f0a9e05 | 2026-12-19T08:07 | PLANSPIEL-3 §B pupitre (COORD 06:25 ouvre Pupitre.jsx l.151/161) : « Abläufe am Maximum » et onglets de Be |
| AUCUN | reprise/planspiel3-cles-essai-1219 | 82b50fed20 | 2026-12-19T08:13 | PLANSPIEL-3 : reprise/planspiel3-cles-1219 (VISUEL 1219 + A62 + §B jumeau_live + Pupitre « nicht gemessen » |
| AUCUN | reprise/planspiel3-cles-essai-2-1219 | 83679a98f6 | 2026-12-19T10:25 | PLANSPIEL-3 §B quartiere_echt_1218 (forme, sans clé : :has(.pl-wk.quartiere) n'agit que si le bouton existe) |
| ESSAI | reprise/planspiel3-e8-1218 | 57c2dc7242 | 2026-12-18T23:14 | PLANSPIEL-3 : PFADE — provenance « innen/zuordnung.gen.json » de lesen/fiche.js (E8 ohneMaquette), demande |
| ESSAI | reprise/planspiel3-sicht-ma-1218 | 65dd1c8023 | 2026-12-19T01:18 | F43 B2 sur l'aide commune : baustelle.js passe par bueroSicht (plus de BUERO.includes : rollen-inventar-wache  |
| ESSAI | reprise/planspiel3-a26-1219 | 84f6d80e52 | 2026-12-19T02:18 | A31 droit : clé AN, l'écran Pilot juge avec hatRecht("sonder.vollzugriff", profils du compte) = role_permiss |
| ESSAI | reprise/planspiel3-a32-1219 | be1e8b1155 | 2026-12-19T02:33 | A32 (DOSSIER K1) : écran « Zweite Verantwortung » (ansicht/zweiter/) monté par ausfuehrungDazu (V2Ausfuehr |
| ESSAI | reprise/planspiel3-innen-form-1219 | b0889ea2f1 | 2026-12-19T07:28 | PLANSPIEL-3 §B : fiche docs/schalter/fix-planspiel-innen-form-1219.md (Profil, Rückweg = clé AUS, bancs, or |
| PROD | reprise/planspiel3-profile-1218 | b17142eb37 | 2026-12-18T21:57 | PLANSPIEL-3 : aperçu Baustellen sans « innen » (pas de boucle, demande de PLANSPIEL) ; captures refaites su |
| PROD | reprise/planspiel3-pfade-1218 | 3c04e972e5 | 2026-12-18T23:27 | diagnose-register ② : épingles de la pose m — IMPORT_META laufHintergrund.js (Worker PERF-LAUF), PFADE ka |
| PROD | reprise/planspiel3-e9-1218 | dc5fdaaa51 | 2026-12-18T23:29 | PLANSPIEL-3 : état 22:30 ; relevé maquette-sichtbar (E8b) |
| PROD | reprise/planspiel3-e8b-1218 | 67b698fb5f | 2026-12-18T23:45 | E8 garde : banc maquette-sichtbar-1218 (anzahl.maquette = 0, aucun texte dessiné, > 20 éléments ouverts) |
| PROD | reprise/planspiel3-f43-1218 | e862459bef | 2026-12-19T00:25 | F43 B3 : mitarbeiter.js et baustelle.js sur la garde commune _innen.js#istAbwesenheitsAblauf (PLANSPIEL-2) ; _ |
| PROD | reprise/planspiel3-abdeckung-1218 | 385b40850d | 2026-12-19T00:42 | Signale depuis la ville : ort.kanal (la Lage) ouvre l'intérieur Signale (zuordnung.py ; table régénérée : |
| PROD | reprise/planspiel3-visuel-1219 | 14a187a933 | 2026-12-19T05:22 | PLANSPIEL-3 VISUEL 1219 : rapport des correctifs (PLANSPIEL-VISUEL-390-CORRECTIFS.md) + mesure après correcti |

## QUELLEN — 44 branches (PROD 7, ESSAI 31, AUCUN 6)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/quellen-null-2-1218 | fcea52f8a2 | 2026-12-18T23:59 | QUELLEN audit null 2 : écrans du jumeau et pupitre (2 720 rendus, 5 constats, 2 propriétaires) ; script para |
| AUCUN | reprise/quellen-reponses-1219 | d2bbaef3e3 | 2026-12-19T04:09 | REPONSES (QUELLEN) : patch 01-paie-code-casse REFUSÉ (couverture réduite) + variante à chemins exacts ; inf |
| AUCUN | reprise/quellen-r35-cron-1219 | 5c2e60654f | 2026-12-19T06:36 | M13 R35 : banc PGlite — jobs pg_cron V2 rejoués sans aucun client, échéance passée ; clés AUS = indispo |
| AUCUN | reprise/quellen-r2-kreuz-1219 | f489f5e9f1 | 2026-12-19T09:07 | QUELLEN (19.12) banc r2-kreuz : croisement « rien d'inventé » V2 R2 dans Chromium — carte R2 de V2 intég |
| AUCUN | reprise/quellen-chasse-outils-1219 | b7a99579a4 | 2026-12-19T10:03 | QUELLEN (19.12) outils de chasse aux données inventées, sans relevés (relevés hors dépôt) : chasse.mjs ( |
| AUCUN | reprise/quellen-etat-1219 | 72a1becc9f | 2026-12-19T10:44 | QUELLEN : état de relais (arrêt demandé par la propriétaire) — à reprendre : chasse stricte Planspiel p |
| ESSAI | reprise/quellen-pf-1218 | 121b99f53c | 2026-12-18T23:15 | Merge branch '_posem' into reprise/quellen-pf-1218 |
| ESSAI | reprise/quellen-h-1218 | 1b718d10dc | 2026-12-18T23:28 | QUELLEN H (vue) : Umfang alle/diese Baustellen dans la Lage, mémorisé par profil, filtre d'affichage seuleme |
| ESSAI | reprise/quellen-null-1218 | 1de5665410 | 2026-12-18T23:55 | QUELLEN audit null : compte des profils corrigé dans le tri (16 profils, 48 composants) |
| ESSAI | reprise/quellen-null-fix-1218 | 6a086229e8 | 2026-12-19T00:07 | QUELLEN fix:null_statt_0_1218 (AUS) : fiche Zwilling vue bureau et Regler Fristen disent « nicht gelesen » a |
| ESSAI | reprise/quellen-verboten-1218 | 76659753e6 | 2026-12-19T00:18 | HOTFIX iOS < 16.4 (pose n) : motifs verboten à lookbehind — repli JS (lib/lookbehindErsatz.js) quand new Re |
| ESSAI | reprise/quellen-innen-quellen-1218 | 0638a43359 | 2026-12-19T01:51 | rollen-inventar : ablauf.js:64 reste tor (arbitrage COORD 00:51Z), raison écrite |
| ESSAI | reprise/quellen-a39-1218 | 663250e52f | 2026-12-19T02:21 | A39 fix:planspiel_namen_recht_1219 (AUS = octet) : le droit aux noms du Planspiel vient de role_permissions (h |
| ESSAI | reprise/quellen-a16-a20-1218 | 40ade67b36 | 2026-12-19T02:30 | A42 fix:quellen_widerspruch_1219 branché dans la Lage : Wochenplan « eingeteilt » ≠ Abwesenheiten « abwe |
| ESSAI | reprise/quellen-c22-1219 | 30995a9e36 | 2026-12-19T02:51 | C22 (QUELLEN) : tampon Vertretungsplan de V2MeinZwilling remis sur une ligne existante (204 → 203... ligne a |
| ESSAI | reprise/quellen-a15-1219 | 87096688a2 | 2026-12-19T03:01 | A15 ②③ (QUELLEN) : dépôt par l'hôte hors V2 bestaetigung/hooks.js (clé AN seulement, même Map rendue) |
| ESSAI | reprise/quellen-a61-1219 | ff1328994c | 2026-12-19T03:21 | A61 (QUELLEN) : porte commune kern/appTor.js (sans import) remplie par supabase.js et FaulerBildschirm.jsx (li |
| ESSAI | reprise/quellen-a15-hosts-1219 | 4af95a1f8d | 2026-12-19T03:29 | zeit.test V2_HOSTS : bestaetigung/hooks.js → quellen/bestaetigungVersion.js (A15 #107), supabase.js et Faule |
| ESSAI | reprise/quellen-a61-n-1219 | 1eac85cb73 | 2026-12-19T03:30 | merge A61 (ff1328994c) sur la tête 436faa2846 + V2_HOSTS : SignalMarken, ligne d'import A15 (#107) et A61 (#1 |
| ESSAI | reprise/quellen-a61-eg-pilot-1219 | cead9902aa | 2026-12-19T04:06 | A61 (2) pilot (QUELLEN) : V2Pilot → rechte.js / fixProfileSicht1216.js par la porte (appHatRecht, appMeinePr |
| ESSAI | reprise/quellen-kv-a10-nk-1219 | 2e4301ef04 | 2026-12-19T04:15 | KV-DROITS A10 (QUELLEN) : migration 20261219550000 — state:nichtkonformitaeten = {} lu comme [] sans WARNING |
| ESSAI | reprise/quellen-cliquet-pilot-1219 | 576d7a2adf | 2026-12-19T04:24 | keine-paie cliquet : retire V2Pilot.jsx et pilotHost.jsx de ROUGE_JSX_19_12 (guéris par #167 + #137) |
| ESSAI | reprise/quellen-maquette-tor-1219 | 01174acb04 | 2026-12-19T04:53 | c2-maquette pilot/nutzen : la scène Chromium remplit la porte appTor (rechte, meineProfile, faul) comme l'app |
| ESSAI | reprise/quellen-pilot-plan-paie-jsx-1219 | 0a3c1508a6 | 2026-12-19T05:03 | pilot-profil : le banc remplit la porte appTor comme l'app (rouge de l'essai, effet #167) |
| ESSAI | reprise/quellen-a61-kern-rein-1219 | 926377d969 | 2026-12-19T05:43 | A61 · kern pur et R33 : appFaul sans react (createElement déposé par FaulerBildschirm, ligne complétée) ; |
| ESSAI | reprise/quellen-pilot-final-1219 | 57ba54048d | 2026-12-19T05:47 | #220 final : fusion de 988456ad9d (chaîne pilot -f5 + pilot-fiches #217) sur l'essai d3a0217aac — plan.js = |
| ESSAI | reprise/quellen-warum-teile-1219 | f593aed601 | 2026-12-19T05:51 | warum-1218 : Teile.jsx — les 2 lignes complétées par V2-VISUEL #160 (44379aae8a) défaites mot pour mot av |
| ESSAI | reprise/quellen-c2fichen-titel-1219 | 0e1ad11578 | 2026-12-19T05:53 | c2-fichen pruefen : une ligne « #149 … » n'est pas un titre Markdown (# suivi d'une espace) — le Rückwe |
| ESSAI | reprise/quellen-c2fichen-autor-1219 | 92274a9a74 | 2026-12-19T05:58 | c2-fichen pruefen : compte d'une fiche = auteur du commit de création (git log -m --diff-filter=A ; COMPTE2  |
| ESSAI | reprise/quellen-pilot-ergebnis-echt-1219 | ebec3619fc | 2026-12-19T06:47 | pilot-173-174 17/17 : plan.js — concept:v2_ergebnis_echt_1219 (vorbereitung, LEITUNG, comme v2_ergebnis_1218 |
| ESSAI | reprise/quellen-audit-factice-1219 | e5665e7242 | 2026-12-19T06:54 | AUDIT-FACTICE : banc vert sur prod 0cfa530676 (63/63) ET essai 636e18005b (69/69) — garde V2Krise renommée, |
| ESSAI | reprise/quellen-factice-g1-1219 | 51ed7787b2 | 2026-12-19T06:59 | AUDIT-FACTICE G1 (à poser APRÈS hotfix7 4827b151a4) : datenWahl ne rend jamais la copie sous echte_daten AN  |
| ESSAI | reprise/quellen-t4-lage-1219 | c5af0e6114 | 2026-12-19T08:10 | T4 : _montagesFremd.js régénéré par scripts/c2-montages-fremd.mjs (les 5 blocs T4 de V2LageKopf/V2LageVoll |
| ESSAI | reprise/quellen-archi-1b-1219 | 783ba0d491 | 2026-12-19T08:41 | QUELLEN (19.12) architektur-16-1-2 n°5 : §1b nachgeführt — Kante gedaechtnis → propagation (COMPTE2 I16 |
| ESSAI | reprise/quellen-vertretung-porte-1219 | 921c3eeb29 | 2026-12-19T09:02 | Porte Vertretung ④ (DOSSIER/COORD) : clé AUS, la porte posée au démarrage par supabase.js est INERTE —  |
| ESSAI | reprise/quellen-vertretung-paie-1219 | 76e2f3d41c | 2026-12-19T09:16 | Porte Vertretung (B) : le parcours d'imports écarte la paie par PAIE_NAME de C (copie exacte, + maLohnSicht.j |
| ESSAI | reprise/quellen-r2-kreuz-seul-1219 | 78e397584f | 2026-12-19T09:48 | QUELLEN (19.12) r2-kreuz : + classe CSS (texte de style dans l'innerText : container-name, { … : … }, @med |
| PROD | reprise/quellen-r3e4-1218 | 7541c90954 | 2026-12-18T22:00 | QUELLEN R3+E4 : tampon « Stand hh:mm · Quelle » + 6 états par élément (V2 et Planspiel), date de lecture |
| PROD | reprise/quellen-montage-1218 | 940dd78014 | 2026-12-18T22:13 | QUELLEN montage : tampon « Stand hh:mm · Quelle » + état sur les éléments des écrans V2 (VerdiktBlock = |
| PROD | reprise/audit-quellen-1218 | 120cae8789 | 2026-12-18T22:20 | AUDIT 10.1/10.2/16.5 : rapport (12 écarts classés, 2 corrigés, lots L1–L5 + décision H) ; banc de l'en-t |
| PROD | reprise/quellen-lots-1218 | 2edda2fa8c | 2026-12-18T22:53 | QUELLEN L5 : concept 16.5 prouvé par bancs (lien enregistré rejugé à l'ouverture, fin de suppléance → n |
| PROD | reprise/quellen-l4-montage-1218 | 85aa3b5a67 | 2026-12-18T23:04 | QUELLEN L4 monté (arbitrage COORD 21:55) : Leitstand.jsx l.318 + l.350 complétées (libellé Bedingungen, cl |
| PROD | reprise/quellen-k4-1218 | 9b206245ab | 2026-12-18T23:08 | QUELLEN K4 (audit B, 17.2 ⑤) : la première tranche dans le Vergleich avec la MÊME Kennung que Lage/Wochenp |
| PROD | reprise/quellen-compat-ios-1218 | 8c114b5dda | 2026-12-19T00:33 | QUELLEN compat iOS 15 : scanner du build servi (acorn + sourcemaps), garde sur le build réel, audit COMPAT-IO |

## DOSSIER — 45 branches (PROD 5, ESSAI 36, AUCUN 4)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/dossier-d3-chromium-1219 | 2f0e5ecf3c | 2026-12-19T06:33 | D3 (DOSSIER) : mz-1218-chromium assemble par einSkript (_chromium.js) |
| AUCUN | reprise/dossier-faux-verts-1219 | 18d879649d | 2026-12-19T08:53 | Merge commit 'a103c886b1' into reprise/dossier-faux-verts-1219 |
| AUCUN | reprise/dossier-basis-null-1219 | 8ffd359c93 | 2026-12-19T10:26 | banc basis-km : référence prod 9d0a695fed |
| AUCUN | reprise/dossier-fv-banc-1219 | b87c752ed4 | 2026-12-19T10:44 | banc faux verts suite : Neu in Team ROUGE (useNeuInTeamDaten sans isError), Akte Journal VERT avec réserve, P |
| ESSAI | reprise/dossier-g-n-1218 | 13c3becbed | 2026-12-18T23:41 | Merge remote-tracking branch 'origin/reprise/pose-1218-m' into reprise/dossier-g-n-1218 |
| ESSAI | reprise/dossier-g7-1218 | 35762a32ed | 2026-12-18T23:55 | G7 (AUDIT-16 relu par V2-RACCORD) : relire les sources juste avant d'exécuter un dossier de décision — éc |
| ESSAI | reprise/dossier-signale-sicht-1218 | 92745bcddb | 2026-12-19T00:01 | SIGNALE SICHTBAR : chaque type de signalPlan — qui le reçoit, où il apparaît, quel intérieur, quelle cl |
| ESSAI | reprise/dossier-540300-1218 | db527c919e | 2026-12-19T00:12 | 540300 : une date impossible (« 2026-02-30 ») ne fait plus tomber les ticks R10 et L2 (relecture compte 2 F4 |
| ESSAI | reprise/dossier-signale-alle-1218 | 22ea1e50d6 | 2026-12-19T00:25 | SIGNALE ALLE : libellé corrigé — « Entscheidung der Koordination 19.12 (Auftrag des Chefs: alle Signale s |
| ESSAI | reprise/dossier-wochen-montag-1218 | 3482bb771c | 2026-12-19T00:30 | fix:v2_wochen_montag_1218 : Strategie 30/90 lit le lundi d'une semaine chargée en heure de Berlin (montagVon) |
| ESSAI | reprise/dossier-lage-umfang-fix-1218 | c2ef09a5d2 | 2026-12-19T00:35 | F49 QUELLEN H : useLageUmfang relit le choix du profil quand le profil change (jamais celui du précédent ; u |
| ESSAI | reprise/dossier-k1-zweiter-fix-1218 | 212ce1471f | 2026-12-19T00:35 | 570000 (F49 B K1) : la personne qui a DÉCIDÉ ne peut plus être nommée seconde responsable (22023) |
| ESSAI | reprise/dossier-g5-number-1218 | 74f573379e | 2026-12-19T00:38 | F49 V2 G5 : kostenAbgleich lit chaque montant comme summe (resilienz/kosten.js betragLesen) — plus de fausse |
| ESSAI | reprise/dossier-r6-zwei-tabs-1218 | 50213c418f | 2026-12-19T00:52 | F48 (3) sur G7 (reprise/dossier-g7-1218@35762a32ed) : entscheiden garde relesen ET nein ; 590000 = corps 54020 |
| ESSAI | reprise/dossier-c2-patchs-1218 | da0351a8bd | 2026-12-19T01:16 | Patchs du compte 2 pour le compte 1 (pose m) : C2-PATCHS-SQL 01-05 renumérotés 20261218595000-595400 (F40 S1 |
| ESSAI | reprise/dossier-c2-patchs-n-1218 | 00702d4079 | 2026-12-19T01:17 | Patchs du compte 2 pour le compte 1 (pose n) : C2-PATCHS-SQL 07 (F44) renuméroté 20261218595600 sous clé fi |
| ESSAI | reprise/dossier-migrations-pose-n-1218 | 26de9dcd10 | 2026-12-19T01:39 | audit migrations pose n : 470000 hors SANS_AUCH tranché par g6 (vert sans elle, W4 hors int5/int6) — sectio |
| ESSAI | reprise/dossier-rueckweg-16-6-1218 | 81487c2748 | 2026-12-19T01:57 | A3 (audit final 16-38) : banc 16.6 sur le chemin réel — dossier stocké R6 + ordre de la Vernetzung : AUS = |
| ESSAI | reprise/dossier-a2-entscheidung-1218 | 0bc4298ac0 | 2026-12-19T02:12 | A2 : écran Entscheidung anlegen — créer, pré-vérifier, décider un dossier stocké (clé concept:v2_ents |
| ESSAI | reprise/dossier-lauf-leser-1219 | 1105ac10f8 | 2026-12-19T02:42 | LAUF_LESER : les trois lecteurs hors anschluss nommés avec leur raison (zwilling/echt.js montagVon, vergleich |
| ESSAI | reprise/dossier-a44-garde-1219 | 31f5500351 | 2026-12-19T02:50 | A44 : la garde du RPC frère côté client — speicher.js (buero injecté) et l'écran A2 (zwillingBuero) : s |
| ESSAI | reprise/dossier-a44e-1219 | 0e636dbd78 | 2026-12-19T02:57 | A44-E : l'écran du Lot E passe la garde du bureau sous fix:v2_dossier_garde_1219 (AUS = les appels d'avant) |
| ESSAI | reprise/dossier-a30-glossar-1218 | de2f44248a | 2026-12-19T02:58 | A30 (suite) : glossar.js nomme « Vernetzung#stufeFuer » sans chemin écrit — stufe-v1 ne le compte plus pa |
| ESSAI | reprise/dossier-app-basis-1219 | c20cacb520 | 2026-12-19T03:02 | Grappe (b) RECETTE : ecrans-echt, warum, terrain — base App.jsx = R7-FIX 7c9d345f77 (modèle RACCORD 276014a |
| ESSAI | reprise/dossier-listes-fermees-1219 | 61dce844ca | 2026-12-19T03:07 | Grappe (d) RECETTE : listes fermées — ajouts conformes à la règle de chaque banc, avec leur raison |
| ESSAI | reprise/dossier-lot6-bestaetigung-1219 | 663f9fb9b4 | 2026-12-19T03:14 | lot6-konvergenz : exception nommée bestaetigung/hooks.js → v2/quellen/bestaetigungVersion.js (QUELLEN A15) |
| ESSAI | reprise/dossier-a61-analyse-1219 | 9b47774aa8 | 2026-12-19T03:16 | A61 (DOSSIER) : analyse des coupes EntscheidungAnlegen / V2Ausfuehrung / zweiter avant la porte kern/appTor.js |
| ESSAI | reprise/dossier-a63-garde-1219 | df327dbc57 | 2026-12-19T03:28 | A63 (DOSSIER) : nichtBuero (F50) prend la règle zwillingBuero sous fix:v2_dossier_garde_1219 |
| ESSAI | reprise/dossier-lecteur-pur-1219 | 7384ec9742 | 2026-12-19T04:06 | A61 (DOSSIER) : freigabe1216.js et zwillingRegler/stand.js lisent leurs clés par le lecteur pur lib/schalterK |
| ESSAI | reprise/dossier-a60-zweiter-1219 | 8441930cb9 | 2026-12-19T04:07 | A60 (DOSSIER) : zweiterStand.js sans paie — droit injecté par l'hôte, profils par lib/akteurKarte |
| ESSAI | reprise/dossier-a60-a63-essai-1219 | 15be4f2593 | 2026-12-19T04:12 | Merge commit '8441930cb9' into reprise/dossier-a60-a63-essai-1219 |
| ESSAI | reprise/dossier-a61-porte-1219 | f7ce901c0b | 2026-12-19T05:01 | A61 (DOSSIER) : EntscheidungAnlegen et V2Ausfuehrung par la porte kern/appTor.js — 0 paie |
| ESSAI | reprise/dossier-lage-aus-1219 | 3860bdfab2 | 2026-12-19T07:05 | liste-karte-1219 ② : la base d5ad28b54b reçoit littéralement les deux écarts C1 classés (c) arrivés apr |
| ESSAI | reprise/dossier-p56-anker-1219 | cf63ee70b7 | 2026-12-19T07:06 | P-56 (I155f/02, 49f9aa4f70) : banc-ankertabelle joue toujours — sans K2_ANKER=1 il écrit dans un dossier te |
| ESSAI | reprise/dossier-m590-corps-1219 | 24f064ea05 | 2026-12-19T07:14 | inverse 640000 : zwilling_selbststaendigkeit_zuruecknehmen rendue avec le texte exact de 20261218580000 (sa na |
| ESSAI | reprise/dossier-s7-aus-1219 | 2c287aa957 | 2026-12-19T07:26 | §7 lot 3 : banc AUS de team:entwurf_je_person, unterweisung:nur_eigene, zwilling:material_warum_1213 (an en p |
| ESSAI | reprise/dossier-profil-88-1219 | 12ee534392 | 2026-12-19T07:30 | Plan 1217 : ligne **Profil** sur les 3 fiches SELBST D1/D2/D4 arrivées depuis l'audit (fix-selbst-recht/-eige |
| ESSAI | reprise/dossier-motiv-ort-1219 | d70e5f0300 | 2026-12-19T07:41 | banc « AUCUN MOTIF / AUCUNE VILLE » : D2 = permission (seule la ville propre peut apparaître, aucune ville  |
| ESSAI | reprise/dossier-erfunden-1219 | b46fab2caa | 2026-12-19T07:54 | ERFUNDEN-1219 (rien d'inventé) : Lage complète, Experte — echte_daten AN et source sans « kopie » (lectu |
| ESSAI | reprise/dossier-fiches-pose-n-1219 | 4d76c70d22 | 2026-12-19T10:14 | dossier fiches POSE-N-PLAN : 25 cles DOSSIER — Empfehlung (21 an, ma_suche_ersatz aus = repli, dokumente:blo |
| PROD | reprise/dossier-r6-1218 | 1598970a7a | 2026-12-18T22:21 | R6 : speicher.js ne cite plus le chemin de la Vernetzung en commentaire (liste fermée de stufe-v1 : speicher. |
| PROD | reprise/signal-dossier-1218 | 05c5823585 | 2026-12-18T22:48 | Merge remote-tracking branch 'origin/reprise/ausfuehrung-e-1218' into reprise/signal-dossier-1218 |
| PROD | reprise/dossier-faux-verts-a-1219 | e4371fd176 | 2026-12-19T08:19 | fix:kein_falsches_gruen_1219 (AUS) — lot A : DigZw Ziele/Kalender/Berichte, Lernvorschläge, Mitteilungen :  |
| PROD | reprise/dossier-faux-verts-c-1219 | 42dc6dfa54 | 2026-12-19T09:13 | fix:kein_falsches_gruen_1219 — lot C : Zwilling · Zeitbefund : check-in/LN non lus → Freigabe fermée ave |
| PROD | reprise/dossier-faux-verts-d-1219 | f49eb18f42 | 2026-12-19T09:39 | lot D faux verts : fix:projekte_kein_falsches_gruen_1219 (AUS, le Chef l'allume) — LV & Lose, Projekt-Dokume |

## COMPTE2 — 495 branches (PROD 2, ESSAI 244, AUCUN 249)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/c2-perf-1219 | b233e7a9f3 | 2026-12-18T22:04 | WIP C2-PERF — pour le lot vitesse du compte 1, non livré |
| AUCUN | reprise/c2-solveur-1219 | fb0329a48d | 2026-12-18T22:25 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-solveur-1219 |
| AUCUN | reprise/c2-solveur-schnell-1219 | 059a6eb9b8 | 2026-12-18T22:39 | F13 C2-SOLVEUR-SCHNELL : concept:v2_perf_1219 — kandidatPruefen mis en mémoire (personne × fonction × seg |
| AUCUN | reprise/c2-getestet-1219 | 2bd66f277b | 2026-12-18T22:52 | C2-GETESTET (F27) : critère getestet lu dans registre.mjs, simulation sur fusion c2-integration — aucun ban |
| AUCUN | reprise/c2-zwilling-reel-1219 | ba42524cac | 2026-12-18T23:07 | F28 C2-ZWILLING-REEL : concept 10.3 Unternehmen et Karte du Digitaler Zwilling sur la lecture réelle (appStan |
| AUCUN | reprise/c2-paie-garde-1219 | 855d623a5d | 2026-12-18T23:18 | C2-PAIE-GARDE (I11) : graphe d'import vers la paie sans ouvrir la paie, contrôle des 65 branches c2-*-1219, b |
| AUCUN | reprise/c2-langue-1219 | 6697356a37 | 2026-12-18T23:18 | C2-LANGUE (I10) : contrôle de langue des chaînes affichées + 2 corrections c2 |
| AUCUN | reprise/c2-audit-reste-1219 | 6fc8265c8a | 2026-12-18T23:20 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit |
| AUCUN | reprise/c2-besoins-1219 | 6416bc0060 | 2026-12-18T23:25 | C2-BESOINS (F28) : BESOINS.md + patches 13–16 (13/16 sans décalage de lignes), 14/14b montage Stammqualitä |
| AUCUN | reprise/c2-inverse-reel-1219 | 221143c4ed | 2026-12-18T23:27 | C2-INVERSE-REEL (I9) : concept 8.1 + 8.5 sur le plan réel déjà lu — nuit la plus tendue proposée au mand |
| AUCUN | reprise/c2-pilot-branche-1219 | 00d2f3c3b2 | 2026-12-18T23:28 | C2-PILOT-BRANCHE (F36 = audit §17 K2) : pilote 17.3/17.4 branché sur l'écran Pilot, en lecture, sous concep |
| AUCUN | reprise/c2-zwilling-graphe-1219 | 982d547d1b | 2026-12-18T23:28 | I13 C2-ZWILLING-GRAPHE : concept 10.3 Karte — le graphe SVG local (lieux, Unterkünfte, ressources, dépenda |
| AUCUN | reprise/c2-livraison-1219 | 6d358f42dd | 2026-12-18T23:34 | C2-LIVRAISON (I12) : c2-chat-ereignis seule = à NE PAS fusionner, prendre c2-relecture 9e4af07e67 |
| AUCUN | reprise/c2-relecture-c1-pose-l-1219 | 5bc46b40ed | 2026-12-18T23:35 | F39 C2-RELECTURE-C1-POSE-L : 3 bugs confirmés par bancs it.fails (B1 ueberwachung_stand groupe sans fait invi |
| AUCUN | reprise/c2-pilot-validierung-1219 | e70ee156d4 | 2026-12-18T23:38 | C2-PILOT-VALIDIERUNG : interrompu, doublon de B K1 550000 (aucune migration livrée) |
| AUCUN | reprise/c2-recette-an-1219 | a256184cca | 2026-12-18T23:42 | Merge remote-tracking branch 'origin/reprise/c2-integration-1219' into reprise/c2-recette-an-1219 |
| AUCUN | reprise/c2-relecture-c1-pose-m-1219 | 339e7515dd | 2026-12-18T23:42 | C2-RELECTURE-C1-POSE-M (F40) : relecture de la pose m — 8 bugs confirmés par bancs it.fails (Planspiel inne |
| AUCUN | reprise/c2-kontinuitaet-experte-1219 | 552a36ae5a | 2026-12-18T23:42 | Merge remote-tracking branch 'origin/reprise/pose-1218-m' into reprise/c2-kontinuitaet-experte-1219 |
| AUCUN | reprise/c2-ziel-haus-1219 | 596e2e2bd6 | 2026-12-18T23:42 | V2 C2-ZIEL-HAUS : appelants c2 du jumeau inversé → zielSucheHaus (concept 8.1, mêmes règles), clé concep |
| AUCUN | reprise/c2-bestaetigung-verantwortlich-1219 | ed3e45d052 | 2026-12-18T23:44 | F37 : patch du branchement KriseChronik pour la pose m (pose-1218-m, après P-B : la ligne useMemo a changé) |
| AUCUN | reprise/c2-abwaegung-rang-1219 | 77bbaba382 | 2026-12-18T23:47 | C2-ABWAEGUNG-RANG (I19) : concept 8.2 — un seul ordre (rang82) pour la pesée et le rang affiché, clé conc |
| AUCUN | reprise/c2-relecture-pose-n-1219 | 0697a99276 | 2026-12-18T23:49 | C2-RELECTURE-POSE-N (F49) : 4 bugs prouvés par it.fails (P-A probe plafond Netz, B K1 550000 décideur nommé |
| AUCUN | reprise/c2-relecture-migrations-m-1219 | 92e63d7935 | 2026-12-18T23:49 | F45 C2-RELECTURE-MIGRATIONS-M : relecture SQL des 9 migrations de la pose m, banc pglite (2 bugs d'exploitatio |
| AUCUN | reprise/c2-pilot-p3-1219 | cc7e048099 | 2026-12-18T23:59 | C2-PILOT-P3 (I21) : critère P3 du pilote (concept 17.3 l. 1336, 17.4) branché sur les verdicts réels de rec |
| AUCUN | reprise/c2-montages-1219 | b64f7bc5ef | 2026-12-19T00:03 | I22 (A) QuellenBand : maxAlterFuer() hors du useMemo, dans ses dépendances (remarque QUELLEN, F33) |
| AUCUN | reprise/c2-allumage-ordre-1219 | a1276853ce | 2026-12-19T00:03 | C2-ALLUMAGE-ORDRE (F47) : scripts/c2-allumage/pruefen.mjs contrôle l'ordre d'allumage (a–g) ; rapport docs/ |
| AUCUN | reprise/c2-zwei-tabs-c2-1219 | 3ad87d1cc7 | 2026-12-19T00:04 | C2-ZWEI-TABS-C2 (F44) : méthode deux onglets (recette-r7-1218) sur les écritures c2 — chat → événement |
| AUCUN | reprise/c2-fristen-fragil-1219 | a6f77b358c | 2026-12-19T00:05 | I22 (B) vertretung-pglite : liste NACH réparée (le « ] » final et les commentaires de fin de ligne) |
| AUCUN | reprise/c2-petits-correctifs-1219 | b7684880d0 | 2026-12-19T00:12 | I22 (C) BESOIN COMPTE 1 : patch zielUebung.js → sucheFuer() (+ patch du banc ziel-haus-1219) |
| AUCUN | reprise/c2-audit-10-4-1219 | 4ba33dd918 | 2026-12-19T00:14 | C2-AUDIT-10-4-SUITE (I28) : 4 remarques de la COORDINATION 1 (REPONSES 18.12 23:00) — R1 HeuteZuerst ne gard |
| AUCUN | reprise/c2-sicht-ma-c2-1219 | 6360975adf | 2026-12-19T00:14 | C2-SICHT-MA (I26) : banc de la vue Mitarbeiter sur les ajouts c2 — aucune fuite, aucun correctif |
| AUCUN | reprise/c2-relecture-c2-moteurs-1219 | 2714651643 | 2026-12-19T00:14 | C2-RELECTURE-C2-MOTEURS (I25) : rapport docs/plan-1217/audit/RELECTURE-C2-MOTEURS.md — 2 bugs confirmés et  |
| AUCUN | reprise/c2-relecture-c2-ecrans-ba1-1219 | 80dcd56a6f | 2026-12-19T00:19 | C2-RELECTURE-C2-ECRANS B-A1 (voie relais) : HeuteZuerst.jsx mitFristTag pose datum = jour de Berlin de frist a |
| AUCUN | reprise/c2-relecture-c2-ecrans-1219 | cb443739d7 | 2026-12-19T00:20 | C2-RELECTURE-C2-ECRANS : banc B-A1 déplacé sur reprise/c2-relecture-c2-ecrans-ba1-1219 (voie relais HeuteZue |
| AUCUN | reprise/c2-403-c2-1219 | 7d1e2cfca2 | 2026-12-19T00:23 | F50 : contre-épreuve --branche n-essai --gegen pose m (même conclusion) |
| AUCUN | reprise/c2-zyklus-pur-1219 | 3e786ffbc1 | 2026-12-19T00:26 | C2-ZYKLUS-PUR (2) : events-factures-1219 VERT sans relâcher la garde — propagation/audit12.js n'importait p |
| AUCUN | reprise/c2-langsam-c1-1219 | a585afb311 | 2026-12-19T00:30 | C2-LANGSAM-C1 : re-mesure sur pose m 99486d59bc (9/9 UTC + Berlin, écarts < 6 %), pose m d25b2dccd9 fusionné |
| AUCUN | reprise/c2-langue-patches-1219 | d032535807 | 2026-12-19T00:32 | C2-LANGUE-PATCHES : 5 patchs prouvés sur pose-1218-m (modell, ausfuehren, tore, App.jsx + banc rueckbau), 14  |
| AUCUN | reprise/c2-manifeste-v2-1219 | 2cbe0c2900 | 2026-12-19T00:34 | C2-MANIFESTE-V2 : rejeu sur pose-1218-m @d25b2dccd9 — patchs appliqués, manifeste exact, 22 bancs UTC + Ber |
| AUCUN | reprise/c2-relecture-sql-c2-1219 | c7795625ac | 2026-12-19T00:37 | C2-RELECTURE-SQL-C2 (I35) : relecture adverse du SQL compte 2 |
| AUCUN | reprise/c2-relecture-pose-m-final-1219 | f43681aa06 | 2026-12-19T00:40 | F51 C2-RELECTURE-POSE-M-FINAL : relecture de pose-1218-m @e94a98fb28 (diff contre cea0b203ea) — 1 bug bloqua |
| AUCUN | reprise/c2-controle-pose-n-1219 | ef7fd5e623 | 2026-12-19T00:47 | C2-CONTROLE-POSE-N (I33) : mise à jour 00:50 — pose n de296ca9b4, integration 3fe2e0148c, rouges-base f7855 |
| AUCUN | reprise/c2-patch-nurselbst-1219 | a69aaedfac | 2026-12-19T00:47 | C2-PATCH-NURSELBST : proposition pour PLANSPIEL-3 (le compte 1 décide) ; apply --check refait sur la nouvelle |
| AUCUN | reprise/c2-allumage-pose-n-1219 | 4131c4860a | 2026-12-19T00:50 | C2-ALLUMAGE-POSE-N (I39) : ordre d'allumage des clés c2 après la pose n, prouvé par pruefen.mjs --pose=n |
| AUCUN | reprise/c2-banc-croise-1219 | 43cd2fc7c9 | 2026-12-19T00:51 | V2 C2-BANC-CROISE (I37b) : aiguillage hausSchalter.js → zielSucheKreuz quand concept:v2_banc_croise_1219 est |
| AUCUN | reprise/c2-r10-503600-1219 | e5598fdc15 | 2026-12-19T00:57 | F55 C2-R10-503600 : redéfinition de profile/titel par 20261219503600 déclarée dans R10 (c) et dans g6 SANS_ |
| AUCUN | reprise/c2-patchs-js-1219 | 9822f93cfb | 2026-12-19T00:57 | docs(c2-patchs-js): copies de bancs en .txt (vitest n'exclut pas docs/) |
| AUCUN | reprise/c2-patchs-pose-n-1219 | e038b136e6 | 2026-12-19T00:58 | C2-PATCHS-POSE-N (I38) : patchs prouvés pour le compte 1 — R2, R3, F50 |
| AUCUN | reprise/c2-patchs-sql-1219 | 9e19230f4c | 2026-12-19T00:59 | Merge branch 'reprise/pose-1218-m' of https://github.com/Wilyjames/josan-app into reprise/c2-patchs-sql-1219 |
| AUCUN | reprise/c2-audit-revue-1219 | 3d5b0e770f | 2026-12-19T01:12 | C2-AUDIT-REVUE (I47) : 2e passe de l'audit profond sur c2-integration — 407 « ok » contrôlés (272 relus) |
| AUCUN | reprise/c2-stil-cle-1219 | 3c916207e1 | 2026-12-19T01:15 | C2-STIL-CLE (F53) : LISEZ-MOI et résolution prouvée de la fusion avec c2-zugang-c1-1219 (les deux clés gard |
| AUCUN | reprise/c2-raccords-c1-1219 | 9c68d4e0bc | 2026-12-19T01:18 | C2-RACCORDS-C1 (I46) : 7 raccords du compte 1 pour la pose n, classés par clé (n° 4, 19, 21, 22, 27, 40, 45 |
| AUCUN | reprise/c2-ecran-choix-1219 | a12d5ca8f6 | 2026-12-19T01:20 | C2-FAISABLE-ROUGE (I51) : fiches — Rückweg de concept:v2_faisable_1219 (une porte, une exception nommée),  |
| AUCUN | reprise/c2-rouges-pose-n-1219 | 85864e4dd9 | 2026-12-19T01:20 | F54 suite : warum-fahrten-1218 ③ retire aussi C2-FRISTEN-FRAGIL (intégration c2), paires exactes |
| AUCUN | reprise/c2-rouges-base-1219 | aaa9e835d5 | 2026-12-19T01:20 | C2-ROUGES-POSE-N ma-optionen-1219 ④ : lignes des autres lots retirées en paires exactes (1058-c) ; MaHeute/ |
| AUCUN | reprise/c2-mutation-bancs-1219 | 09c96b00c3 | 2026-12-19T01:23 | C2-MUTATION-BANCS (I44) : 62 mutations, 17 faiblesses de 11 bancs c2 renforcées |
| AUCUN | reprise/c2-maquette-1219 | e0241b4161 | 2026-12-19T01:23 | C2-FAISABLE-ROUGE (I51) : banc c2-maquette-choix — la scène allume aussi concept:v2_faisable_1219 (la carte |
| AUCUN | reprise/c2-solveur-reprise-1219 | 5a385863f5 | 2026-12-19T01:30 | C2-SOLVEUR-REPRISE (I52) : F1 solveur + F13 solveur-schnell + audit-revue fusionnés sur c2-integration |
| AUCUN | reprise/c2-zwei-tabs-c1-1219 | cf6c788c13 | 2026-12-19T01:32 | C2-ZUGANG-ROUGES (I49) : banc dossier-r6 à deux onglets déplacé sous v2/dossier/__tests__ (reinheit vert) |
| AUCUN | reprise/c2-prod-l-chaine-1219 | f6f35ce866 | 2026-12-19T01:34 | C2-PROD-L-CHAINE (I50) : 01, 04, 06, 04l, 05l prouvés ENSEMBLE sur la prod f2434b4a77 (60/60 verts UTC+Berlin |
| AUCUN | reprise/c2-preuves-lignes-1219 | 7e1f4c007c | 2026-12-19T01:34 | C2-PREUVES-LIGNES (I53) 2e passage : 8 références de plus recalées (AUDIT-00-01, 08, 13, 14-15, 18-20) ; ba |
| AUCUN | reprise/c2-fiches-pose-n-1219 | b447f18723 | 2026-12-19T01:34 | C2-FICHES-POSE-N : PRÊT 2 — paie/projets exclus, contrôle de qualité des Rückweg |
| AUCUN | reprise/c2-garde-hotes-1219 | 86f64c17fd | 2026-12-19T01:36 | C2-GARDE-HOTES (I57, consigne corrigée) : build factice avec TOUTES les VITE_SUPABASE_* à faux → 0 hôte r |
| AUCUN | reprise/c2-reprise-mutation-bancs-1219 | c66cbd69e7 | 2026-12-19T01:42 | C2-LOTS-PERDUS-SCAN (I59) : reprise de C2-MUTATION-BANCS (I44) 09c96b00c3 sur c2-integration 0418cfbc29 |
| AUCUN | reprise/c2-einmal-pur-1219 | fc5adecbc5 | 2026-12-19T01:44 | C2-EINMAL-PUR (I56) : einmal-1219 ne charge plus la paie (vi.mock de 3 maillons + garde registre), inventaire  |
| AUCUN | reprise/c2-reprise-profil-double-1219 | e6cbdb62ce | 2026-12-19T01:45 | C2-PROFIL-DOUBLE F56 : concept-v2-modell-1218 — une seule ligne Profil (celle de la pose m, 63d2b5f6df) ; la |
| AUCUN | reprise/c2-bancs-paie-coupe-1219 | 0124fb722e | 2026-12-19T01:50 | C2-BANCS-PAIE-COUPE (I63) : parcours-concept coupé de la paie (+garde, 4 mutations rouges), 39 bancs classés |
| AUCUN | reprise/c2-lots-perdus-1219 | f3a584675a | 2026-12-19T01:50 | C2-LOTS-PERDUS-SCAN (I59) PRÊT 2 : 12 rapports d-R recopiés à l'octet (sha256 + blob identiques) ; zwilling |
| AUCUN | reprise/c2-paie-jsx-1219 | 907ad3d40c | 2026-12-19T01:55 | C2-PAIE-JSX (I40) : PAIE-JSX.md §6, lignes d'import écrites « l. N » (fichiers d'autres têtes) — preuve |
| AUCUN | reprise/c2-zugang-c1-1219 | c6ed9a0a3b | 2026-12-19T01:57 | C2-ZUGANG-ROUGES (I49) : chromium « clé AUS » sans hauteur de la pose ; LISEZ-MOI besoins/zugang-rouges |
| AUCUN | reprise/c2-relecture-delta-n-1219 | 2e03e0c140 | 2026-12-19T02:04 | C2-RELECTURE-DELTA-N (I64) : relecture indépendante du delta c2 de la pose n — 3 bugs confirmés (0 bloquan |
| AUCUN | reprise/c2-essai-n-plus-1219 | 830bb310fd | 2026-12-19T02:07 | C2-ESSAI-N-PLUS (I45) reprise 2 : contrôles — zeit et architektur verts, 16 rouges (c2 15 / compte 1 1), ke |
| AUCUN | reprise/c2-signalplan-cles-1219 | 1ef4e0853e | 2026-12-19T02:08 | C2-SIGNALPLAN-CLES (I65) : règle §2bis vérifiée sur les 51 clés du compte 2 — défaut AUS, fiche, Lohn/ |
| AUCUN | reprise/c2-patch-bloquant-m-1219 | d1805cee7b | 2026-12-19T02:16 | C2-PATCH-BLOQUANT-M : LISEZ-MOI, bancs 03 complets (sicherheit 9/9 UTC et Berlin) + BESOIN COMPTE 1 |
| AUCUN | reprise/c2-403-relance-n2-1219 | 258c99bea4 | 2026-12-19T02:20 | C2-403-RELANCE-N2 (I73) : scan 403 pose n e1a1bffb40 contre 2dabda9b7e — 4 nouveaux refus (compte 1, latents |
| AUCUN | reprise/c2-a-ids-1219 | e8cab19fcc | 2026-12-19T02:27 | C2-A-IDS (I74) : A1–A34 + A37 de CORRECTIONS-AUDIT recherchés par script dans les 146 têtes c2 — 6 OUI,  |
| AUCUN | reprise/c2-integration-1219 | 16d58517dd | 2026-12-19T02:29 | C2-INTEGRATION : final.mjs — raisons des 4 lots « à préciser » (décision COORDINATION 2 : 168-appelant  |
| AUCUN | reprise/c2-f44-variante-l-1219 | cb26896356 | 2026-12-19T02:32 | C2-ESSAI-L-COMPLET (I71) : série pose l (04l, 05l, 07l, js-01, lg-01…05) d'un bloc sur f2434b4a77 — 0 con |
| AUCUN | reprise/c2-a-partiels-1219 | 3d62f89aca | 2026-12-19T02:38 | C2-A-PARTIELS (I81) : A28 — g7_vorpruefung / k1_zweiter dans ALLUMAGE-POSE-N-C2 (après dossier_1218, ordre  |
| AUCUN | reprise/c2-sens-essai-n-1219 | 16a26fc6fb | 2026-12-19T02:39 | C2-DEFAUTS-ESSAI-N (I72) PRÊT 2 : warum-dossier-aus-1218.json remis à l'octet de 7e0e41d19a (zone compte 1)  |
| AUCUN | reprise/c2-recette-pose-n-1219 | 4985ee2517 | 2026-12-19T02:40 | C2-RECETTE-N2 (I82) ①: R1 corrigé, sa ligne retirée de BEKANNT |
| AUCUN | reprise/c2-codiert-getestet-1219 | 51d65fb3bb | 2026-12-19T02:43 | C2-CODIERT-GETESTET (I77) : rapport (17 lots c2, 15 candidats getestet) + preuves --tests pour le registre (be |
| AUCUN | reprise/c2-appelants-a-1219 | 9534a7b60c | 2026-12-19T02:45 | C2-APPELANTS-A (I78) A5 : appelant de mitRahmen — gedaechtnis/rahmenLeser.js mitRahmenLeser (clé concept:v2 |
| AUCUN | reprise/c2-rouges-essai-2-1219 | e13d190143 | 2026-12-19T02:50 | C2-ROUGES-ESSAI-2 (I86) : 4 rouges c2 d'ESSAI-N-PLUS 2 — einmal, ziel-haus, architektur verts ; recette-an c |
| AUCUN | reprise/c2-relecture-vague6-1219 | e319c59dc6 | 2026-12-19T02:50 | C2-V6-QUALIFIER (I88) : V6-1 — patch besoins/vague6/03, les 6 lecteurs sans Ablauf de la pose n, chacun sous |
| AUCUN | reprise/c2-rueckweg-fiches-1219 | 642784811d | 2026-12-19T02:50 | C2-FICHES-EMPFEHLUNG (I89) : règle §2bis complète sur les 62 fiches du compte 2 — 54 → 62 conformes (av |
| AUCUN | reprise/c2-zugang-cle-n-1219 | c269a4e2a3 | 2026-12-19T02:54 | C2-ROUGES-BASE (e) warum-dossier-aus : les cibles 2.75rem de C2-ZUGANG / C2-LANGSAM derrière une clé AUS (co |
| AUCUN | reprise/c2-bancs-uniques-1219 | d6e8e83f61 | 2026-12-19T02:54 | C2-BANCS-UNIQUES (I90) : BANCS-UNIQUES.md (banc · A · B · retenue · pourquoi) |
| AUCUN | reprise/c2-sicht-ma-n-1219 | b781c1299d | 2026-12-19T02:54 | C2-SICHT-MA-N (I91) : vue Mitarbeiter / hors bureau sur la pose n @c66236039a — 0 fuite. Banc sicht-ma-n (5  |
| AUCUN | reprise/c2-rouges-poses-pures-1219 | 2d4293adfa | 2026-12-19T02:56 | C2-ROUGES-N-RESTE (I92) : useC2Quellen.js sans ligne ajoutée (F16/F29, dist identique) ; patchs bancs chiffre |
| AUCUN | reprise/c2-patchs-en-chaine-m-1219 | 3ab7c0b25e | 2026-12-19T02:59 | C2-PATCHS-EN-CHAINE-M (I60) : rapport — 137 bancs sur pose m @271ee913e1 + chaîne (26 étapes), UTC et Berl |
| AUCUN | reprise/c2-sicht-ma-pglite-1219 | 77aec727b6 | 2026-12-19T03:01 | C2-SICHT-MA-PGLITE (I97) : banc PGlite de bout en bout sous JWT Mitarbeiter sur l'arbre entier (pose n) — 11 |
| AUCUN | reprise/c2-patchs-en-chaine-1219 | d22dca66a7 | 2026-12-19T03:04 | C2-EN-CHAINE-N2 (I80) : chaîne rejouée sur la pose n @ e009364b97 — reste 3 patchs (A01, E-n2, 595600 comm |
| AUCUN | reprise/c2-patchs-langsam-1219 | 2afa5af7ce | 2026-12-19T03:07 | C2-PATCHS-LANGSAM (I41) : LISEZ-MOI complété — mesures « tout appliqué », bancs (54 fichiers UTC + Berl |
| AUCUN | reprise/c2-essai-n-plus-2-1219 | 5efb4134d7 | 2026-12-19T03:12 | C2-ESSAI-N-PLUS 2 : fiche zugang-c1 (union Rückweg), vérification build réel init_logic (app saine, banc ca |
| AUCUN | reprise/c2-sicht-ma-delta-1219 | 35f811d2b2 | 2026-12-19T03:16 | C2-SICHT-MA-DELTA (I103) : bancs Mitarbeiter rejoués sur la pose n essai 453bb89053 — 0 fuite. sicht-ma-del |
| AUCUN | reprise/c2-preuves-registre-n-1219 | 70aa71a330 | 2026-12-19T03:19 | C2-PREUVES-REGISTRE-N (I98) : preuves --tests mises à jour (68 bancs verts, 21 lots c2), rapport et registre  |
| AUCUN | reprise/c2-seul-einmal-1219 | d4a4da78dc | 2026-12-19T03:19 | C2-SEUL-EINMAL (I106) : einmal-1219 ne charge ni n'ouvre plus la paie — seul correctif, sur la pose n essai  |
| AUCUN | reprise/c2-seul-ziel-haus-1219 | 51f661bda0 | 2026-12-19T03:20 | C2-SEUL-ZIEL-HAUS (I106) : zielSucheEingestellt reçoit `suche` (défaut zielSuche, sortie identique) — seul |
| AUCUN | reprise/c2-essai-m-sql-1219 | 7c7a71b4b7 | 2026-12-19T03:24 | C2-ESSAI-M-SQL : contre-épreuve 08m — 200000 seul suffit à 7-ereignis ⑥ (16/16) ; 506203 gardé pour l'o |
| AUCUN | reprise/c2-allumage-n-final-1219 | 5cba9945ed | 2026-12-19T03:26 | C2-ALLUMAGE-N-FINAL (I93-ter) : I100 arrêté → condition n° 51/52 et globale = « correctif C1 RACCORD (zw |
| AUCUN | reprise/c2-union-nach-n-1219 | cbe9a0827d | 2026-12-19T03:26 | C2-UNION-NACH-N (I102) : union vide — SQL c2 déjà posée en n (595000–595600, 503600 ; 506205 remplacée |
| AUCUN | reprise/c2-audit-final-reste-1219 | eb48733dba | 2026-12-19T03:29 | I99 AUDIT-FINAL-RESTE : état des lieux de AUDIT-FINAL-V2-12-20 sur la pose n f07082ce10 (228 lignes) |
| AUCUN | reprise/c2-seul-banc-rang-1219 | 66c782d146 | 2026-12-19T03:41 | C2-BANCS-MANQUANTS-N (I111) : banc du lot ansicht/rang (clé concept:v2_abwaegung_rang_1219) + 8 mutations |
| AUCUN | reprise/c2-garde-cycles-1219 | 2befb5fa92 | 2026-12-19T03:43 | C2-SEUL-GARDE-CYCLES (I109) : LISEZ-MOI garde-cycles — base 88ae62f970, cause levée par le compte 1 (b19a24 |
| AUCUN | reprise/c2-annexe-profils-1219 | c225985c2e | 2026-12-19T03:48 | C2-PROFILS-C (I110) : les (C) d'I75 — lecteurs morts (45/49 vivants, défaut de sonde), lues nulle part (12) |
| AUCUN | reprise/c2-patchs-c1-defauts-1219 | 0800c4e915 | 2026-12-19T03:49 | C2-PATCHS-C1-PROUVES (I123) : besoins/defauts-c1 — patch 01 _paieCode.js prouvé (chiffres-einsatz 19/20 → |
| AUCUN | reprise/c2-seul-reinheit-paie-1219 | f1c4cd3d3d | 2026-12-19T03:52 | C2-SEUL-REINHEIT (I117 ①, suite) : maLohnSicht.js dans la liste PAIE de _paieSpur.js (décision C1, REPONSES |
| AUCUN | reprise/c2-saut-m-vers-n-1219 | 68b2b68a71 | 2026-12-19T03:54 | C2-SAUT-EXERCE (I118) : saut m → n exercé avec de vraies lignes en PGlite — RISQUE inverse 581000 (rueckg |
| AUCUN | reprise/c2-besoins-rouges-tete-1219 | 2d2841c7e3 | 2026-12-19T03:55 | compte2 I126 : BESOIN COMPTE 1 rouges-tete — 01 lot6-konvergenz (appTor A61 #121 déclaré comme zeit.test + |
| AUCUN | reprise/c2-rouges-n2-neufs-1219 | 31288db696 | 2026-12-19T03:56 | C2-ROUGES-N2-NEUFS (I101) : causes des rouges neufs de la pose n, patchs 01 (ergebnis) et 02 (PT409) prouvés |
| AUCUN | reprise/c2-essai-n-plus-3-1219 | 5314efe237 | 2026-12-19T03:58 | C2-ESSAI-N-PLUS 3 : build réel (init_logic absent de l'app), contrôles, rouges 21 → 18 |
| AUCUN | reprise/c2-seul-audit-10-4-1219b | 102cf1cfe6 | 2026-12-19T04:01 | C2-SEUL-AUDIT-10-4 bis (I112) : schalterManifest.json régénéré par scripts/messung-schalter-manifest.mjs ( |
| AUCUN | reprise/c2-seul-preuves-n-1219 | b8e7897129 | 2026-12-19T04:03 | C2-BANCS-MANQUANTS-N (I111) : preuves --tests mesurées sur la TÊTE de la pose n (63 verts), 47 bancs classé |
| AUCUN | reprise/c2-seul-warum-liste-karte-1219 | ae0b1acbc7 | 2026-12-19T04:07 | C2-ROUGES-C2-SEULS (I107 ①) liste-karte : « avant » = l'hôte d'aujourd'hui sans les 4 ajouts du lot (chac |
| AUCUN | reprise/c2-index-besoins-1219 | 69d246e4d8 | 2026-12-19T04:09 | C2-INDEX-BESOINS-N (I108) : gc-01 NE PAS POSER (cause levée par C1 b19a244ce1), tête n fixée @82b71f3272, i |
| AUCUN | reprise/c2-seul-epingles-1219 | 63cd7c2ead | 2026-12-19T04:10 | C2-ROUGES-C2-SEULS (I107 ②) épingles montages-c2 ④ : liste nommée _montagesErgaenzungen.js (41 compléme |
| AUCUN | reprise/c2-seul-ma-optionen-maxalter-1219 | ac14b73ca9 | 2026-12-19T04:13 | C2-ROUGES-C2-SEULS (I107 ③) épingles ma-optionen / maxalter-band rebasées sur la pose n 5b7489ad20 : ma-op |
| AUCUN | reprise/c2-int-signalplan-cles-1219 | f56f15ce98 | 2026-12-19T04:14 | C2-SIGNALPLAN-CLES (I65) : règle §2bis vérifiée sur les 51 clés du compte 2 — défaut AUS, fiche, Lohn/ |
| AUCUN | reprise/c2-int-audit-revue-1219 | bc1a56ab21 | 2026-12-19T04:14 | C2-AUDIT-REVUE (I47) : 2e passe de l'audit profond sur c2-integration — 407 « ok » contrôlés (272 relus) |
| AUCUN | reprise/c2-int-maquette-1219 | aba8f1ac7f | 2026-12-19T04:14 | C2-FAISABLE-ROUGE (I51) : banc c2-maquette-choix — la scène allume aussi concept:v2_faisable_1219 (la carte |
| AUCUN | reprise/c2-seul-403-relance-n2-1219b | 5c6445887d | 2026-12-19T04:14 | C2-403-RELANCE-N2 (I73) : scan 403 pose n e1a1bffb40 contre 2dabda9b7e — 4 nouveaux refus (compte 1, latents |
| AUCUN | reprise/c2-int-audit-reste-1219 | bbb7ff732e | 2026-12-19T04:19 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit |
| AUCUN | reprise/c2-besoins-audit-final-1219 | 1c7b0cad03 | 2026-12-19T04:19 | I139 NACH-TETE : besoins/nach-tete/01 (+ 540000 à NACH de vertretung-pglite), variante 01b après la chaîne  |
| AUCUN | reprise/c2-seul-rouges-pose-n-1219b | dfab360023 | 2026-12-19T04:22 | C2-SEUL-ROUGES-POSE-N (I134) : patch besoins maxalter-band-1219 (73c87d6e8e recalé sur n, PROUVÉ 4/4 UTC+Ber |
| AUCUN | reprise/c2-rahmen-importeur-1219 | de3b7d3f55 | 2026-12-19T04:22 | C2-RAHMEN-IMPORTEUR (I133) : banc rahmen-audit08 rouge sur la tête pose n 940486de62 — « aucun importeur  |
| AUCUN | reprise/c2-seul-zeit-hotes-1219 | b9a65e5d69 | 2026-12-19T04:23 | C2-SEUL-ZEIT-HOTES (I140) : zeit.test « hôtes nommés » vert — EinZustand.jsx → a53/schalter.js déclar |
| AUCUN | reprise/c2-seul-rahmen-audit08-1219 | 438332cb79 | 2026-12-19T04:28 | C2-SEUL-RAHMEN-AUDIT08 (I133) : banc rahmen-audit08 rouge sur la tête pose n 940486de62 — « aucun importeu |
| AUCUN | reprise/c2-int-ecran-choix-1219 | c9a22d4af1 | 2026-12-19T04:32 | C2-FAISABLE-ROUGE (I51) : fiches — Rückweg de concept:v2_faisable_1219 (une porte, une exception nommée),  |
| AUCUN | reprise/c2-seul-paie-porte-1219 | 842f15494e | 2026-12-19T04:34 | C2-ROUGES-C2-SEULS (I107 · 5 écrans → paie) : fristenHost et ReelModi par la porte A61 (kern/appFaul.js, k |
| AUCUN | reprise/c2-int-pilot-branche-1219 | b109e9b51e | 2026-12-19T04:37 | C2-PILOT-BRANCHE (F36 = audit §17 K2) : pilote 17.3/17.4 branché sur l'écran Pilot, en lecture, sous concep |
| AUCUN | reprise/c2-seul-keine-paie-jsx-1219 | d5fd5ad957 | 2026-12-19T04:39 | C2-KEINE-PAIE-JSX-TETE (I135) : contre-épreuve — un NOUVEAU .jsx qui atteint la paie reste rouge ; it.fails |
| AUCUN | reprise/c2-besoins-nicht-lohn-1219 | 3961227111 | 2026-12-19T04:40 | I135 · besoins/paie-code-nicht-lohn/01 (patch C1) : /lohn/i gardé, 2 chemins exacts exclus (NICHT_LOHN), ban |
| AUCUN | reprise/c2-int-pilot-p3-1219 | 1bc4e599b6 | 2026-12-19T04:40 | C2-SENS-ESSAI-N (I67) : 4 conflits de sens de l'essai N-PLUS corrigés (pilot-p3 5e motif « nicht gemessen » |
| AUCUN | reprise/c2-int-sens-essai-n-1219 | b6c797dfe7 | 2026-12-19T04:41 | C2-DEFAUTS-ESSAI-N (I72) : n°3 (4 clés au plan pilot) et n°4 (4 fiches c2 complétées) ; 2 patchs compte 1 |
| AUCUN | reprise/c2-int-pilot-plan-1219 | b271e51f76 | 2026-12-19T04:42 | C2-ROUGES-BASE (a) partiel : pilot/plan.js — concept:v2_liste_karte_1219 en phase Pilot (pilot-173-174 « sa |
| AUCUN | reprise/c2-recette-n-plus-1219 | 2f906ad83d | 2026-12-19T04:46 | C2-RECETTE-N2 (I82) ④ : recette 49 étapes sur la tête nue pose-1218-n-essai 436faa2846 et avec audit12-gf  |
| AUCUN | reprise/c2-int-fristen-fragil-1219b | 30497a3ea6 | 2026-12-19T04:53 | C2-INTEGRATION (I143) fristen-fragil : vertretung-pglite, liste NACH remise au dossier de la tête n (reprise  |
| AUCUN | reprise/c2-rouges-tete-2-1219 | f413f54134 | 2026-12-19T04:54 | C2-ROUGES-TETE-2 (I128) : LISEZ-MOI — faisable réglé (I51 cherry-pické, 3 commits), architektur réglé d |
| AUCUN | reprise/c2-seul-pilot-fiches-1219 | 65008aeed5 | 2026-12-19T04:57 | C2-ROUGES-C2-SEULS (I107 ④) fiches §2bis : audit-12, auftrag-ein-fakt (Profil allemand, Rückweg, valeurs p |
| AUCUN | reprise/c2-seul-recette-an-1219 | b1a5d44730 | 2026-12-19T05:02 | C2-ROUGES-C2-SEULS (I107 c) recette-an-chromium : les fiches -1219 « fix- », « perf- », « hotfix- » de l |
| AUCUN | reprise/c2-int-pilot-branche-1219-99 | ddd7bb0fca | 2026-12-19T05:04 | C2-PILOT-BRANCHE (F36 = audit §17 K2) : pilote 17.3/17.4 branché sur l'écran Pilot, en lecture, sous concep |
| AUCUN | reprise/c2-int-zwei-tabs-c2-1219-99 | de15df8d26 | 2026-12-19T05:04 | C2-ZWEI-TABS-C2 (F44) : méthode deux onglets (recette-r7-1218) sur les écritures c2 — chat → événement |
| AUCUN | reprise/c2-int-audit-reste-1219-99 | c4de02cbb0 | 2026-12-19T05:04 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit |
| AUCUN | reprise/c2-int-pilot-plan-1219-99 | 9d1bb88e56 | 2026-12-19T05:09 | C2-ROUGES-BASE (a) partiel : pilot/plan.js — concept:v2_liste_karte_1219 en phase Pilot (pilot-173-174 « sa |
| AUCUN | reprise/c2-int-pilot-p3-1219-99 | ba9fa3e098 | 2026-12-19T05:09 | C2-INT (I145) pilot-p3 sur la tête 99059646f0 : le banc remplit la porte A61 comme l'app |
| AUCUN | reprise/c2-int-sens-essai-n-1219-99 | 7498401325 | 2026-12-19T05:09 | C2-DEFAUTS-ESSAI-N (I72) : n°3 (4 clés au plan pilot) et n°4 (4 fiches c2 complétées) ; 2 patchs compte 1 |
| AUCUN | reprise/c2-int-audit-reste-1219-49 | 5ac60c6b1b | 2026-12-19T05:12 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit |
| AUCUN | reprise/c2-seul-rouges-tete-3-1219 | 755c39bcbb | 2026-12-19T05:12 | c2 seul (I141) : gardes d'importeurs — lecteurs c2 nommés et étroits (audit-18-20 : V2Nutzen/bilanzKontext |
| AUCUN | reprise/c2-besoins-keine-paie-jsx-1219 | 9216dfda83 | 2026-12-19T05:14 | I135 · besoins/keine-paie-jsx/01 (patch C1) : hatRecht par lib/rechteKarte.js (lecteur pur posé par rechte.j |
| AUCUN | reprise/c2-seul-allumage-simulation-1219 | 4c53a73371 | 2026-12-19T05:15 | C2-ALLUMAGE-REJEU (I133) : ALLUMAGE-SIMULATION-N.md généré — tête pose 940486de62, 41/41 OK UTC et Berli |
| AUCUN | reprise/c2-seul-zeit-hotes-1219-tete | 9a4aa7a92e | 2026-12-19T05:20 | C2-SEUL-ZEIT-HOTES (I140) : zeit.test « hôtes nommés » vert — EinZustand.jsx → a53/schalter.js déclar |
| AUCUN | reprise/c2-int-solveur-reprise-1219 | ac84b42b1b | 2026-12-19T05:20 | C2-SOLVEUR-REPRISE (I52) : F1 solveur + F13 solveur-schnell + audit-revue fusionnés sur c2-integration |
| AUCUN | reprise/c2-seul-warum-liste-karte-1219-tete | d0101de91a | 2026-12-19T05:23 | C2-ROUGES-C2-SEULS (I107 ①) liste-karte : « avant » = l'hôte d'aujourd'hui sans les 4 ajouts du lot (chac |
| AUCUN | reprise/c2-seul-aus-octet-global-1219 | 7481e1b39c | 2026-12-19T05:24 | C2-AUS-OCTET-GLOBAL (I132) : alerte I146 — FaulerBildschirm/rechte/fixProfileSicht chargés, scène C (nœud |
| AUCUN | reprise/c2-int-solveur-reprise-1219-tete | 587b637081 | 2026-12-19T05:26 | C2-SOLVEUR-REPRISE (I52) : F1 solveur + F13 solveur-schnell + audit-revue fusionnés sur c2-integration |
| AUCUN | reprise/c2-int-signalplan-cles-1219-tete | a3ef1e25d1 | 2026-12-19T05:29 | C2-SIGNALPLAN-2BIS-TETE (I145b) : liste §2bis re-mesurée sur la tête 50e7fd7b83 — règle écrite, 59 clé |
| AUCUN | reprise/c2-seul-migrations-aller-retour-1219 | 7c628ec2f3 | 2026-12-19T05:38 | I151b suite : contre-épreuve des patchs ABANDONNÉS sur n (gegenprobe/ : sqln-01…05, 07, sql-06 + inverses  |
| AUCUN | reprise/c2-besoins-rouges-tete-4-1219 | fb0bca13fe | 2026-12-19T05:46 | C2-ROUGES-TETE-4 (I150) : besoins/I150 — kern (a) porte A61 vers src/app-tor/ + (b) exemption nommée, pilot |
| AUCUN | reprise/c2-seul-prod-maecht-1219 | ce11361ca6 | 2026-12-19T05:51 | C2-PROD-MAECHT (I150b) : prod 0cfa530676 sans 37181e7807 — Terrain MA plante (reading 'length') si ecran_ter |
| AUCUN | reprise/c2-train-essai-1219 | dfe28f01eb | 2026-12-19T05:55 | C2-TRAIN-SUR-TETE (I129) v3 : train refait sur la tête d3a0217aac (variantes les plus récentes : -1219b-tete |
| AUCUN | reprise/c2-seul-sur-tete-1219b | 1eb6792378 | 2026-12-19T06:04 | C2-SEUL-SUR-TETE (I148b) : (A) chaîne V2Ausfuehrung → paie coupée par A61 sur 229fb3c467 ; (B) epingles :  |
| AUCUN | reprise/c2-seul-fichen-auteur-1219 | 684c565bac | 2026-12-19T06:08 | C2-FICHEN-AUTEUR (I150c) : 4 fiches du compte 2 (-1216) conformes aux règles c2 — **Rückweg** en gras (aut |
| AUCUN | reprise/c2-seul-rouges-anciens-1219 | 432c7e6c8a | 2026-12-19T06:09 | I155b C2-ZUGANG-ECHT : scène lageEcht (echte_daten AN, aucune Kopie) — « nicht gelesen », 0 [data-v2-kopi |
| AUCUN | reprise/c2-int-pilot-liste-1219-tete | 1fbfee022b | 2026-12-19T06:10 | I149b PILOT-PHASES : recalage complet sur QUELLEN #220-final 57ba54048d — pilot_1218, population, audit54, b |
| AUCUN | reprise/c2-index-besoins-1219b | 4b8366e80a | 2026-12-19T06:11 | C2-INDEX-BESOINS-3 (I130c) : INDEX-BESOINS-C1 régénéré (colonne n = 492ef8c0d9, nd = 87de432854) ; 9 hors  |
| AUCUN | reprise/c2-seul-fichen-auteur-sur268-1219 | 69dd20ad12 | 2026-12-19T06:13 | C2-FICHEN-AUTEUR (I150c) : 4 fiches du compte 2 (-1216) conformes aux règles c2 — **Rückweg** en gras (aut |
| AUCUN | reprise/c2-seul-ma-nur-id-1219 | b6f50214cd | 2026-12-19T06:18 | I157 (retour I156, 3 trous sous AN) : quellen.js — le tiroir raccord7 filtre aussi best.faellige/geaenderte/ |
| AUCUN | reprise/c2-seul-ma-nur-id-1219-prod | d676a51701 | 2026-12-19T06:19 | I157 (retour I156, 3 trous sous AN) : quellen.js — le tiroir raccord7 filtre aussi best.faellige/geaenderte/ |
| AUCUN | reprise/c2-seul-403-relance-n2-1219c-39 | 63ff77d453 | 2026-12-19T06:22 | I155c A13-CLE : lektionSchalter.js = la clé et son lecteur seuls (voreinstellung.js reste pur et importé par |
| AUCUN | reprise/c2-seul-ma-nur-id-1219-tete | 7fc159a50d | 2026-12-19T06:25 | I157 C2-HOMONYME-MA (sur la tête 39748265ab, fusion 276) : fix:ma_nur_id_1219 AUS — un Mitarbeiter ne se vo |
| AUCUN | reprise/c2-seul-ma-nur-id-1219-prod2 | ab65da685c | 2026-12-19T06:26 | I157 C2-HOMONYME-MA (sur la tête 39748265ab, fusion 276) : fix:ma_nur_id_1219 AUS — un Mitarbeiter ne se vo |
| AUCUN | reprise/c2-seul-regles-ecran-1219 | 5ca67e91b8 | 2026-12-19T06:30 | C2-REGLES-ECRAN (I158) : rapport — banc AUS-octet I132 rejoué : 5/10 identique sans I158 (référence de la |
| AUCUN | reprise/c2-int-banc-croise-b-1219-tete2 | 4675f9a9c0 | 2026-12-19T06:38 | I155e (c) : c2-cles-2bis à l'octet du patch I145c/00+01 (e6de13c931, déjà sur la tête suivante) — un seu |
| AUCUN | reprise/c2-besoins-rouges-tete-3-1219 | 3c1249ada3 | 2026-12-19T06:39 | C2-ROUGES-TETE-3 (I141) : sur 05c243159a — patchs V2Krise/recette retirés (corrigés par C1 a0dfb4b1a2, 926 |
| AUCUN | reprise/c2-bilan-getestet-1219 | a3ae32a77e | 2026-12-19T06:40 | I154b : fenêtres confirmées par COORD2 dans le tableau des lots, TOP 6 non couverts — docs seuls |
| AUCUN | reprise/c2-seul-tafel-stand-1219 | 437e30c4c5 | 2026-12-19T06:42 | C2-SEUL-TAFEL-STAND (I119) : la Tafel affiche « Stand » en TT.MM.JJJJ |
| AUCUN | reprise/c2-seul-signale-anker-1219 | 49f9aa4f70 | 2026-12-19T06:50 | I155f BESOINS C1 (patchs prouvés, zone interdite / hors c2) : 01 signale-alle-1218 — quelle_veraltet porteu |
| AUCUN | reprise/c2-seul-sicht-1218-1219 | 6a4fac93ea | 2026-12-19T06:51 | COMPTE2 C2-SICHT-1218 (I160b) : zwilling/reel.js karteEcht passe verdiktFuerLeser (même porte que les Dienste |
| AUCUN | reprise/c2-seul-bancs-froids-1219 | c480842cd4 | 2026-12-19T06:57 | I154d suite : retrait de la fiche ma-sicht-nur-ich-1219.md (propriétaire I163) et de la clé ma:sicht_nur_ich |
| AUCUN | reprise/c2-seul-liste-karte-1219 | cd916448cb | 2026-12-19T07:03 | Merge branch 'reprise/pose-1218-n-essai' of https://github.com/Wilyjames/josan-app into reprise/c2-seul-liste- |
| AUCUN | reprise/c2-int-banc-croise-b-1219-tete3 | 4b1c880a52 | 2026-12-19T07:04 | I150f (B) : c2-cles-2bis — l'inventaire des clés V2 ne compte que les fiches c2 concept/zwilling/fix (-1219 |
| AUCUN | reprise/c2-besoins-i154f-1219 | 486d1bc59a | 2026-12-19T07:09 | I154f besoin C1 (garde de paie) : patch — scripts/zwilling-fichen-index.mjs ne lit plus les fiches lohn* ; e |
| AUCUN | reprise/c2-seul-wochen-ordnung-1219 | 281ec5546c | 2026-12-19T07:16 | I154g suite : schalterManifest.json régénéré par scripts/messung-schalter-manifest.mjs patché I154h (0 le |
| AUCUN | reprise/c2-besoins-i154h-1219 | c3e6bf1711 | 2026-12-19T07:16 | I154h besoin C1 (garde de paie) : patch — scripts/messung-schalter-manifest.mjs ne lit plus la paie (src et  |
| AUCUN | reprise/c2-index-besoins-1219d | ceebba0284 | 2026-12-19T07:25 | C2-INDEX-BESOINS-4 (I130d) : INDEX-BESOINS-C1 régénéré (n = 305bf78b0c, 0 hors index) ; LISEZ-MOI §8 (cha |
| AUCUN | reprise/c2-seul-sicht-ma-nur-ich-prod-1219 | cd0879dc71 | 2026-12-19T07:28 | I157c prod : aides de banc absentes de 0cfa530676 (scripts/c2-sicht-ma/pruefen.mjs, v2/ansicht/__tests__/_c2-m |
| AUCUN | reprise/c2-seul-5-fiches-1219 | bfc84e7b16 | 2026-12-19T07:34 | C2-5-FICHES (I163c) : fusion de la tête reprise/pose-1218-n-essai @ 50d9ecb7db — la tête contient déjà I |
| AUCUN | reprise/c2-seul-i161b-1219 | 5bf30f9f5b | 2026-12-19T07:36 | COMPTE2 I161b : patch C1 final (gardes appTor), LISEZ-MOI, rapport I161B |
| AUCUN | reprise/c2-seul-sicht-ma-nur-ich-prod-1219b | 93fc1e247c | 2026-12-19T07:37 | I157c prod b : bancs rejoués avec la carte PROD de 4827b151a4 (concept:v2_echte_daten_1217 et fix:v2_namen_ve |
| AUCUN | reprise/c2-b21-1219 | a323c31add | 2026-12-19T07:39 | I150h : B-21.md — les 21 verdicts §B (18 ALLUMER, 1 DÉJÀ AN, 2 BLEIBEN AUS : fristen_fragil, events_factu |
| AUCUN | reprise/c2-seul-allumage-rejeu-2-1219 | ef2978dfca | 2026-12-19T07:43 | C2-ALLUMAGE-REJEU-2 (I153) : résultats sur la tête 813997e1de — A (tête) principal 49/49 OK UTC+Berlin, p |
| AUCUN | reprise/c2-aus-octet-global-1219-tete3 | aa9eac507e | 2026-12-19T07:48 | C2-AUS-OCTET-TETE (I148d/I148e) : garde c2 durcie, Lage voll sur echte_daten, référence reproductible |
| AUCUN | reprise/c2-seul-constats-repli-1219 | 9469863761 | 2026-12-19T07:52 | C2-CONSTATS-REPLI (I164) : constats I149e tranchés — clé fix:v2_constats_repli_1219 AUS (terrain §5.5 san |
| AUCUN | reprise/c2-seul-sicht-ma-nur-ich-prod-1219c | 0ef73dee69 | 2026-12-19T07:53 | I157c prod c : prod HOTFIX7b 1ec2cda549 + merge COMPTE2 de prod-1219b 93fc1e247c — diff vs 1ec2cda549 = diff |
| AUCUN | reprise/c2-seul-pglite-berlin-1219 | 2145dcf2dc | 2026-12-19T07:57 | merge tête pose-1218-n-essai (bb612c980c) dans c2-seul-pglite-berlin-1219 |
| AUCUN | reprise/c2-seul-wochen-ordnung-1219b | 5d6a3e7612 | 2026-12-19T08:00 | I154g (rebasé, I163c) : concept:v2_wochen_ordnung_1219 (AUS) — schichtenAusWochen lit les semaines par leur |
| AUCUN | reprise/c2-seul-repli-22-1219 | aa23e93b63 | 2026-12-19T08:05 | I166 REPLI-22 : rapport (tableau des 13 exigences, codes nus, BESOIN COMPTE 1) |
| AUCUN | reprise/c2-seul-pilot-173-174-1219 | 229583a884 | 2026-12-19T08:20 | C2-PILOT-173-174 (I146d) : plan.js — concept:v2_rechnungen_echt_1219 au plan pilote (vorbereitung ; chefin,  |
| AUCUN | reprise/c2-seul-faux-vert-a61-1219 | f3a846edb8 | 2026-12-19T08:23 | C2-FAUX-VERT-A61 (I146b) : RELAIS pour la fenêtre suivante (contexte ~425k) — I146e non commencé |
| AUCUN | reprise/c2-seul-constats-repli-1219-b | 4632651875 | 2026-12-19T08:31 | C2-CONSTATS-REPLI (I164) : LISEZ-MOI — relivraison sur a2b2f83018 (diff par fichier, c2-cles-2bis, gardes UT |
| AUCUN | reprise/c2-seul-r25-r44-echt-1219 | 6dc8e48639 | 2026-12-19T08:33 | COMPTE2 I158g : plan du pilote (liste exacte : rechnungen_echt + 2 clés I158g, MOTOR, vorbereitung) ; besoin  |
| AUCUN | reprise/c2-seul-i161f-1219 | 006b40d5c0 | 2026-12-19T08:34 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-i161f-1219 |
| AUCUN | reprise/c2-seul-i161g-1219 | 2f6fcd3256 | 2026-12-19T08:36 | COMPTE2 I161 : RELAIS pour I161g (RECYCLE) |
| AUCUN | reprise/c2-seul-i163d-1219 | 8d26d30218 | 2026-12-19T09:00 | I163d : patch refait sur la tête 3681fcd12c (c2-cles 67 clés après fix:assistent_ma_abwesend_1219 de C1 ; s |
| AUCUN | reprise/c2-seul-i161b-1219b | 225282cb9a | 2026-12-19T09:04 | COMPTE2 I130f : I161b rebasé sur 4a74b6a282 — patch besoins/I161b/01 refait sur la Lage T4 (prop lage), ban |
| AUCUN | reprise/c2-seul-r33-echt-1219b | b1497a8b1a | 2026-12-19T09:08 | echt-r33 (C2) : la paie ni lue ni chargée — PAIE_NAME avant chaque lecture de migration, vi.mock de lib/loh |
| AUCUN | reprise/c2-seul-pilot-kopie-wort-1219-b | 1579e8649e | 2026-12-19T09:17 | I148g-b PAIE (règle C1 07:44Z) : pilot-kopie-wort-1219.test.jsx — filtre PAIE_NAME avant lecture (version R |
| AUCUN | reprise/c2-seul-moteurs-1216-tete-1219-b | 315d57a917 | 2026-12-19T09:17 | I148g-b PAIE (règle C1 07:44Z) : moteurs-1216-tete.test.jsx — filtre PAIE_NAME avant lecture (version REPRI |
| AUCUN | reprise/c2-seul-moteurs-1216-prod-1219-b | 2bbf0d5fdc | 2026-12-19T09:17 | I148g-b PAIE (règle C1 07:44Z) : moteurs-1216-prod.test.jsx — filtre PAIE_NAME avant lecture (version REPRI |
| AUCUN | reprise/c2-seul-i161g2-1219 | 4eb3e4ba3c | 2026-12-19T09:26 | COMPTE2 I161g : « Heute zuerst » droits non lus + en-tête MZ sur lecture incomplète (clé fix:v2_mz_rechte |
| AUCUN | reprise/c2-seul-a61-reste-1219 | e4fa953efb | 2026-12-19T09:26 | I157e : RELAIS (RECYCLE) — reste à faire : bancs sous le vrai paie-garde.wache (vi.mock BUEHNE-KERN, greffo |
| AUCUN | reprise/c2-seul-allumage-21-paie-1219 | 906c964c57 | 2026-12-19T09:32 | I167b · allumage-21 : repart de la version de la TÊTE (8fdffe5641) — même contenu que zwilling-echt-zugan |
| AUCUN | reprise/c2-seul-prevision-glossaire-1219b | bbafdb85fb | 2026-12-19T09:34 | I166b-bis : fusion de la tête 7f29601cca (RACCORD 56c0ca6bb7 : hôte V2ZeitBand admis) — sans conflit ; pro |
| AUCUN | reprise/c2-seul-i161b-1219c | 04a026e38d | 2026-12-19T09:34 | COMPTE2 I130f : I161b rebasé sur 7f29601cca — patch besoins/I161b/01 refait sur la Lage T4 (prop lage), ban |
| AUCUN | reprise/c2-seul-a61-bancs-1219 | f8ac643ced | 2026-12-19T09:35 | I162b A61-BANCS : 165 bancs Chromium atteignant kern/appTor rejoués avec sonde d'exécution — 0 faux vert ( |
| AUCUN | reprise/c2-seul-bancs-sans-paie-1219-d | bc7b2e7c0c | 2026-12-19T09:42 | COMPTE2 I158i lot d : bancs c2 sans paie (recette BUEHNE-KERN : vi.mock lohnKontoProfile/lohnEntscheide1111/lo |
| AUCUN | reprise/c2-seul-bancs-sans-paie-1219-c | 6f82efcdf1 | 2026-12-19T09:42 | COMPTE2 I158i lot c : bancs c2 sans paie (recette BUEHNE-KERN : vi.mock lohnKontoProfile/lohnEntscheide1111/lo |
| AUCUN | reprise/c2-seul-bancs-sans-paie-1219-e | 3f0257f48f | 2026-12-19T09:51 | COMPTE2 I158i : rapport — LOHN intacte (filtre /i ajouté), décision C1 08:00Z, BESOIN sans-kopie / aus-oct |
| AUCUN | reprise/c2-seul-bancs-sans-paie-1219-b | 7c51800992 | 2026-12-19T09:51 | COMPTE2 I158i : schluessel.js — LOHN intacte ; c2Schluessel teste /(^/\/)lohn/i AVANT la lecture (COORD 08:4 |
| AUCUN | reprise/c2-seul-rouges-droits-1219 | 92b939dfd7 | 2026-12-19T09:57 | I146f : rechte-matrix-1215 (banc périmé, porte équivalente clé AUS : patch) ; katalog1217 (gen.json périm |
| AUCUN | reprise/c2-langsam-geteilt-1219 | 079fae2820 | 2026-12-19T10:14 | I170 C2-FICHES-BRANCHES : fiche perf-huelle-ohne-pont-1219 — section « Valeurs par défaut » (audit FICHES |
| AUCUN | reprise/c2-corrige-delta-n-1219 | 054e3b5e0c | 2026-12-19T10:14 | I170 C2-FICHES-BRANCHES : fiche concept-v2-alarm-vorrang-1219 — mention « Lohn/Projekte : manuell, auf Wuns |
| AUCUN | reprise/c2-seul-403-relance-n2-1219c | 4fd7345187 | 2026-12-19T10:14 | I170 C2-FICHES-BRANCHES : ligne concept:v2_lektion_revision_1219 dans pilot/plan.js (Referenz, MOTOR, mots de  |
| AUCUN | reprise/c2-seul-vsk-r45-r58-1219 | 6659768ea0 | 2026-12-19T10:16 | I167e : LISEZ-MOI — hôte FgEcht autorisé par l'architecture (preuves, rouge préexistant règle 5, befehle |
| AUCUN | reprise/c2-seul-heute-zuerst-reste-1219 | b3873747aa | 2026-12-19T10:21 | I169b : audit-10-4 et heute-zuerst-host-chromium vérifiables sous wache sans paie — patchs C1 (bancs REPRIS |
| AUCUN | reprise/c2-seul-modi-echt-1219 | 8e770b4f2a | 2026-12-19T10:24 | C2 I166f : modi-echt-1219 — banc périmé (F12/F17 sortis de V2E_CSS par 9f027c75d4) ; référence moins F12 |
| AUCUN | reprise/c2-seul-empreintes-1219 | 8103a0b46b | 2026-12-19T10:27 | I170b : pilot-profil-1219 et ma-optionen-1219 prouvables sous paie-garde.wache — vi.mock par nom de lohnKont |
| AUCUN | reprise/c2-seul-wache-transitif-1219 | 5be759e566 | 2026-12-19T10:28 | I174b C2 wache-transitif : pilot-kopie-wort et moteurs-1216-prod remis à la version de la tête (f6a860c6f8)  |
| AUCUN | reprise/c2-seul-moteurs-1216-prod-1219-d | e22b4e253d | 2026-12-19T10:29 | I174b C2 banc moteurs-1216-prod : PAIE_NAME en ligne passe en /i (règle reprise/c2-seul-paie-name-i-1219 @ 32 |
| AUCUN | reprise/c2-seul-zugang-daumen-1219 | 05f065336b | 2026-12-19T10:29 | I154p : c2-cles-2bis +1 lecteur fix:v2_daumen_ziel_1219 (73 clés) ; fiche — Rückweg « app identique » (r |
| AUCUN | reprise/c2-bilan-3-1219 | f5f59e6b19 | 2026-12-19T10:31 | I150p : BILAN-3 — rejeu SOUS paie-garde.wache des bancs lancés sans surveillant (pilot-173-174, fristen-ech |
| AUCUN | reprise/c2-seul-repli-22-1219b | 67bf8b58b0 | 2026-12-19T10:32 | COMPTE2 I172c : banc repli-22-echt sous surveillant de paie — doublures vi.mock par nom (fabrique, fichier j |
| AUCUN | reprise/c2-index-besoins-1219h | 4c02e9f80f | 2026-12-19T10:34 | I171b : index -1219h — PRÊTS 08:45→09:23 (26 patchs, 33 branches) ; tête n = f6a860c6f8 ; chaîne : fusi |
| AUCUN | reprise/c2-besoins-i164c-1219 | c551c5ecf2 | 2026-12-19T10:34 | Merge commit 'f6a860c6f8' into reprise/c2-besoins-i164c-1219 |
| AUCUN | reprise/c2-seul-rechte-sans-paie-1219 | 863b1a9d86 | 2026-12-19T10:35 | I163k : _rechte.js sans paie à la source (table relevée 140 lignes + banc de concordance) et 6 bancs REPRISE |
| AUCUN | reprise/c2-seul-pilot-kopie-wort-1219-d | de081b98eb | 2026-12-19T10:36 | I174c C2 banc pilot-kopie-wort : copie locale de PAIE_NAME en /i (règle reprise/c2-seul-paie-name-i-1219 @ 32 |
| AUCUN | reprise/c2-corrige-delta-n-1219b | dbe81d06cb | 2026-12-19T10:38 | I175 C2-GRAPH-UK-ID : fusion de la tête reprise/pose-1218-n-essai (8fcecb0ac3) — fichenIndex régénéré p |
| AUCUN | reprise/c2-seul-modi-echt-1219b | 5e07b717ca | 2026-12-19T10:38 | I163l : modi-echt-1219 (I166f, banc périmé par 9f027c75d4) fusionné avec la tête 8fcecb0ac3, 13/13 UTC+Ber |
| AUCUN | reprise/c2-index-besoins-1219g | fcc2d2796b | 2026-12-19T10:38 | COMPTE2 I130f : index -1219g — I150e/02* REFUSÉ (C1 07:45Z), I163b/02 BLOQUÉ ; bancs sous surveillant de p |
| AUCUN | reprise/c2-seul-rouges-tete-1219 | cbd390a0c0 | 2026-12-19T10:39 | COMPTE2 I164e : REMISE (I164e/f/g livrés, BESOIN woche.js ouvert) — RECYCLE |
| AUCUN | reprise/c2-seul-zwilling-echt-zugang-1219 | c8813ae550 | 2026-12-19T10:39 | COMPTE2 I164g : allumage-21 sous le surveillant — 3 vi.mock par nom (lohnKontoProfile, lohnEntscheide1111, m |
| AUCUN | reprise/c2-seul-ecrans-echt-1218-1219 | 7a9fbf22af | 2026-12-19T10:40 | C2 I176 : ecrans-echt-1218 (vitest + Chromium) sous wache — patchs besoins/I176 (zone anschluss) : droits sa |
| AUCUN | reprise/c2-seul-bancs-wache-tete-1219 | 0dda3a66f9 | 2026-12-19T10:40 | I150r : echt-r25-rechnungen, prognose-echt et sans-kopie prouvés sous paie-garde.wache — _ohnePaie.js en pr |
| AUCUN | reprise/c2-seul-filtre-pupitre-perf-1219 | a5b30e1e3b | 2026-12-19T10:47 | I174d C2 : pupitre-1217 retiré de ce lot (confié à PLANSPIEL-3, COORD2 09:46Z) — patch et relais déplac |
| AUCUN | reprise/c2-seul-zugang-preuve-1219 | 08cb5eab35 | 2026-12-19T10:47 | I177 A : c2-zugang-1219-chromium prouvé sans paie (21+1 xfail UTC+Berlin, wache 0 paie, 0 chargés) ; banc :  |
| AUCUN | reprise/c2-seul-rouges-ecran-1219 | 1e6c76750b | 2026-12-19T10:48 | I168 C2-ROUGES-ECRAN : langsam-daumen sans paie (vi.mock refonte/lohn.js, paieHorsScene pour rolldown, clé zu |
| AUCUN | reprise/c2-seul-wochen-ordnung-1219c | 8a49a184b5 | 2026-12-19T10:48 | fusion de la tête reprise/pose-1218-n-essai @ f6a860c6f8 (I177 B, demande C1 09:45Z) — conflits : c2-cles-2 |
| AUCUN | reprise/c2-besoins-i178-1219 | 9a6494bdf7 | 2026-12-19T10:52 | COMPTE2 I178 C2-ZEIT-ERGEBNIS : patchs zeit (marche src sans paie, PAIE_NAME /i avant lecture) et ergebnis-121 |
| ESSAI | reprise/c2-zeit-1219 | 9e51937e3d | 2026-12-18T21:35 | C2-ZEIT lot 8 : zeit/genau.js — concept 13.1 (Bezugszeit Berlin permanente, plan publié/projet/hypothèses  |
| ESSAI | reprise/c2-lernen-1219 | 5923740ce6 | 2026-12-18T21:36 | C2-LERNEN lot 10 : concept 15.1/15.2 eingestellt — valeurs par défaut sourcées (gedaechtnis/voreinstellung |
| ESSAI | reprise/c2-krise-1219 | 72fe69ad81 | 2026-12-18T21:36 | C2-KRISE (lot 6) : fiches Krise — Einstellung §2bis (Empfehlung: an, Vorgaben mit Quelle concept 9.1–9.6, |
| ESSAI | reprise/c2-nutzen-1219 | ef229142d8 | 2026-12-18T21:37 | C2-NUTZEN lot 14 : v2/messen — concept 18.6, les six indicateurs manquants et les conditions de sortie |
| ESSAI | reprise/c2-modell-1219 | f9482874d2 | 2026-12-18T21:38 | v2 C2-MODELL : niveaux du modèle (5.1), cinq raisons avant décision (3.2), schéma « Warum? » côté moteu |
| ESSAI | reprise/c2-chiffres-1219 | 5324b98867 | 2026-12-18T21:39 | C2-CHIFFRES : fichenIndex.json régénéré par son script (fiche concept-v2-chiffres-1219) |
| ESSAI | reprise/c2-archi-1219 | 6027cc5578 | 2026-12-18T21:39 | C2-ARCHI lot 11 · concept 16.3 : les huit contrats vérifiés sur la sortie réelle des moteurs |
| ESSAI | reprise/c2-faisable-1219 | 253a396eee | 2026-12-18T21:39 | C2-FAISABLE lot 2 (concept 7.1, 7.2, 7.5) : moteur de la demande (szenario/anfrage.js) derrière concept:v2_fa |
| ESSAI | reprise/c2-niveau4-1219 | cf24e9244f | 2026-12-18T21:40 | C2-NIVEAU4 : concept 14.5 (niveau 4 observé par famille) et 14.7 (preuve par ligne, surveillance, suspension) |
| ESSAI | reprise/c2-rueckweg-1219 | d7a1390b49 | 2026-12-18T21:43 | C2-RUECKWEG : fiche gedaechtnis alignée à l'octet sur celle de C2-LERNEN (évite le conflit add/add) |
| ESSAI | reprise/c2-ressources-1219 | bbe5c5d568 | 2026-12-18T21:44 | V2 C2-RESSOURCES 4b : écran Machbarkeitsnachweis (concept 7.9) sous l'écran Krise, clé concept:v2_ressource |
| ESSAI | reprise/c2-equipe-1219 | 2a8daad3a8 | 2026-12-18T21:51 | C2-EQUIPE lot 3 : concept 7.6 et 7.7, ajout seulement, clé concept:v2_equipe_1219 AUS |
| ESSAI | reprise/c2-pilot-1219 | 74f401a856 | 2026-12-18T21:58 | Merge branch 'reprise/pose-1217-l' of https://github.com/Wilyjames/josan-app into reprise/c2-pilot-1219 |
| ESSAI | reprise/c2-citations-1219 | 8eea699907 | 2026-12-18T22:01 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-citations-1219 |
| ESSAI | reprise/c2-signale-1219 | 49d89015b7 | 2026-12-18T22:02 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-signale-1219 |
| ESSAI | reprise/c2-referenzen-1219 | b694b144bd | 2026-12-18T22:02 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-referenzen-1219 |
| ESSAI | reprise/c2-reprise4-1219 | 1b36ab2f71 | 2026-12-18T22:02 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-reprise4-1219 |
| ESSAI | reprise/c2-modes-1219 | 7566af0c65 | 2026-12-18T22:03 | C2-MODES : banc concept 10.3 — les quatre modes du Digitaler Zwilling prouvés sur les écrans et moteurs ex |
| ESSAI | reprise/c2-einstellen-a-1219 | ca8427420b | 2026-12-18T22:03 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-einstellen-a-1219 |
| ESSAI | reprise/c2-ecran-nutzen-1219 | 24083313f5 | 2026-12-18T22:04 | C2-ECRAN-NUTZEN : écran monté DANS pilot/V2Pilot.jsx (arbitrage COORDINATION 2), plus dans V2Selbst.jsx |
| ESSAI | reprise/c2-ecran-tafel-1219 | 4cb488c0ca | 2026-12-18T22:04 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-ecran-tafel-1219 |
| ESSAI | reprise/c2-einstellen-b-1219 | 1fe7773c69 | 2026-12-18T22:04 | Merge branch 'reprise/pose-1217-l' of https://github.com/Wilyjames/josan-app into reprise/c2-einstellen-b-1219 |
| ESSAI | reprise/c2-signale-cycle-1219 | 63d843c1ca | 2026-12-18T22:07 | C2-SIGNALE-CYCLE lot F3 : concept 12.3/14.7 — la trace d'exécution complète le cycle du signal (propagatio |
| ESSAI | reprise/c2-verstehen-1219 | 14185a0fbb | 2026-12-18T22:09 | C2-CITATIONS lot 17b : concept 3.1 (cause avérée avec preuve) et 1.2 (choix argumenté Améliorer l'entrepri |
| ESSAI | reprise/c2-vergleich-1219 | a2d5626186 | 2026-12-18T22:10 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-vergleich-1219 |
| ESSAI | reprise/c2-ecran-zeit-1219 | 1453d20683 | 2026-12-18T22:11 | C2-ECRAN-ZEIT (lot 25) : hôte déplacé sur V2WochenplanBand.jsx (arbitrage COORDINATION 2), V2LageKopf.jsx r |
| ESSAI | reprise/c2-inverse-1219 | 616c4e2638 | 2026-12-18T22:13 | C2-INVERSE (via C2-INTEGRATION) : import mitStrategie posé sur une ligne existante de V2Vergleich.jsx |
| ESSAI | reprise/c2-registre-1219 | 3934b4ad63 | 2026-12-18T22:14 | C2-REGISTRE : REGISTRE-C2.md régénéré (24 branches du bus, 69 sections) |
| ESSAI | reprise/c2-equipes-1219 | 6e9c1e99b9 | 2026-12-18T22:14 | C2-EQUIPES (via C2-INTEGRATION) : profil-lohn.test.js renommé profil-buchhaltung.test.js |
| ESSAI | reprise/c2-events-factures-1219 | 43224592b9 | 2026-12-18T22:21 | C2-EVENTS-FACTURES (F8) : lecture des événements 12.1 « Rechnung » et « Auftrag geändert », clé concep |
| ESSAI | reprise/c2-arbitrages-1219 | 95ceab5b66 | 2026-12-18T22:22 | docs(v2): instruire les 10 arbitrages du concept 19.1 (lot F7, document seulement) |
| ESSAI | reprise/c2-pilot-profil-1219 | 6ac0003512 | 2026-12-18T22:22 | C2-PILOT-PROFIL (F10, R11 pilote, concept 17.3/17.4) : une clé par profil pour les écrans V2 + registre V1/V |
| ESSAI | reprise/c2-maxalter-1219 | f48b35ae09 | 2026-12-18T22:23 | C2-MAXALTER (F6) : proposition par défaut du maxAlter des 15 sources V2 (LISTE-RESTE §H) |
| ESSAI | reprise/c2-rechte-1219 | 34045e5f0e | 2026-12-18T22:28 | C2-RECHTE (E7) : banc des 7 écrans du compte 2 (source épinglée + rendu 16 profils quand fusionnés) |
| ESSAI | reprise/c2-ma-optionen-1219 | 30e53ca546 | 2026-12-18T22:29 | C2-MA-OPTIONEN (F15) : carte MA concept 10.5 — « Verhinderung melden » (Anträge) et « Rückfrage stellen |
| ESSAI | reprise/c2-stammqualitaet-1219 | 8a11ec2b68 | 2026-12-18T22:30 | F14 C2-STAMMDATEN-QUALITAET : liste « vom Büro zu erfassen » (V2, lecture seule, clé AUS concept:v2_stammq |
| ESSAI | reprise/c2-chat-ereignis-1219 | cc0e8ad3db | 2026-12-18T22:38 | V2 F16 : canal chat → événement (concept 12.1/12.2, audit L5), clé zwilling:chat_ereignis_1219 AUS |
| ESSAI | reprise/c2-audit-11-1219 | 86a73951d3 | 2026-12-18T22:46 | C2-AUDIT-11 (F24) : audit profond concept §11 + corrections clé concept:v2_audit11_1219 AUS (rechteAbgleich, |
| ESSAI | reprise/c2-audit-00-01-1219 | c4f18454a4 | 2026-12-18T22:46 | C2-AUDIT-00-01 : audit §00/§01 + moteur versprechen (1.1 cinq questions, 1.2 quatre états, 1.3 amélioré/d |
| ESSAI | reprise/c2-audit-06-1219 | 206b3d17ef | 2026-12-18T22:46 | C2-AUDIT-06 PRÊT 2 : A06-7 (6.6) messbarkeitSatz ; A06-3 branché dans V2Tafel derrière concept:v2_wahrheit0 |
| ESSAI | reprise/c2-audit-07-1219 | a4b2a8a97d | 2026-12-18T22:48 | C2-AUDIT-07 (F22) : audit profond du concept §07 + corrections, clé concept:v2_antwort_1219 AUS |
| ESSAI | reprise/c2-audit-08-1219 | 494af229ab | 2026-12-18T22:49 | C2-AUDIT-08 : audit profond du concept §08 (8.1–8.5) + écarts corrigeables comblés, clé concept:v2_ziel_ |
| ESSAI | reprise/c2-zugang-1219 | d5ad28b54b | 2026-12-18T22:49 | C2-ZUGANG (F12) : accessibilité de tous les écrans V2 — banc chromium sur 19 zones, cibles 2.75rem au tél |
| ESSAI | reprise/c2-audit-14-15-1219 | 7f773f1b30 | 2026-12-18T22:49 | C2-AUDIT-14-15 : audit profond concept §14 et §15 + 3 corrections clé concept:v2_audit_14_15_1219 AUS |
| ESSAI | reprise/c2-audit-13-1219 | 5563575f1d | 2026-12-18T22:53 | C2-AUDIT-13 (F25) : audit profond §13 + correctifs — rapport docs/plan-1217/audit/AUDIT-13.md ; zeit/audit1 |
| ESSAI | reprise/c2-audit-04-05-1219 | abadfc75f1 | 2026-12-18T22:56 | v2 C2-AUDIT-04-05 : retrait du montage dans ansicht/ergebnis (zone interdite, lot 9 COORDINATION 1) — fichie |
| ESSAI | reprise/c2-audit-02-03-1219 | 877d6372e5 | 2026-12-18T22:57 | C2-AUDIT-02-03 : audit §02/§03 + moteur bildschirme (2.1 Abläufe par dossier, 2.1 trois listes MZ, 2.4 Prog |
| ESSAI | reprise/c2-langsam-1219 | ed9d8ce895 | 2026-12-18T22:58 | C2-LANGSAM (F17) : banc « connexion lente + une main » (Fast 3G, CPU ×4, 390, pouce) des écrans MA et V2 ; |
| ESSAI | reprise/c2-fichen-1219 | dcd036ade5 | 2026-12-18T23:02 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-fichen-1219 |
| ESSAI | reprise/c2-relecture-ecrans-1219 | a26280c9bc | 2026-12-18T23:02 | C2-RELECTURE-ECRANS (F30) : Strategie lit l'union des profils ; Pilot relit la carte à chaque rendu |
| ESSAI | reprise/c2-ressource-retour-1219 | cc7122dbab | 2026-12-18T23:05 | F30 C2-RESSOURCE-RETOUR : remise en service d'une ressource (concept 16.2 l.1219, 16.3 l.1234, 16.7 l.1270) |
| ESSAI | reprise/c2-population-1219 | 5dc7987ade | 2026-12-18T23:08 | C2-POPULATION : banc ① — les deux clés maîtres restent AUS pendant la boucle sur toutes les clés |
| ESSAI | reprise/c2-audit-18-20-1219 | 54ec806598 | 2026-12-18T23:11 | C2-AUDIT-18-20 (F34) : audit profond du concept §18 et §20 + corrections R07 (total simulé) et §18.6 (cont |
| ESSAI | reprise/c2-liste-karte-1219 | c1932b05d8 | 2026-12-18T23:13 | C2-LISTE-KARTE : le banc design lit karte/stil.js (ligne existante complétée) |
| ESSAI | reprise/c2-relecture-1219 | 9e4af07e67 | 2026-12-18T23:20 | C2-RELECTURE (F29) : keine-paie VERT — v2/kanal/chatEreignis.js n'importe plus zwillingZustand/assistenten.j |
| ESSAI | reprise/c2-besoins-c1-1218 | 065e192383 | 2026-12-18T23:26 | BESOIN C2 B5 : signalPlan.js — ressource_zurueck sous sa clé C2 (AUS = plan identique, banc ⑪) |
| ESSAI | reprise/c2-audit-12-1219 | 2dec4196a6 | 2026-12-18T23:44 | C2-AUDIT-12 : audit du concept §12 (propagation) + correctifs voisins sous concept:v2_audit_12_1219 (AUS) |
| ESSAI | reprise/c2-403-scan-1219 | 62c3588f92 | 2026-12-18T23:49 | C2-403-SCAN (F46) : outil scripts/c2-403/scan.mjs + banc + docs/plan-1217/audit/AUDIT-403.md |
| ESSAI | reprise/c2-sicht-ma-planspiel-1219 | a6fad1bff8 | 2026-12-19T00:19 | C2-SICHT-MA-PLANSPIEL (F52) : vue Mitarbeiter de lesen/innen/** et lesen/liste.js (méthode F43, lecture seule |
| ESSAI | reprise/c2-sicht-ma-1219 | 4532401f26 | 2026-12-19T00:20 | C2-SICHT-MA : complément F52 — liste.js (L1a, L1b) dans SICHT-MA.md |
| ESSAI | reprise/c2-profil-double-1219 | 54f7db240a | 2026-12-19T01:09 | C2-PROFIL-DOUBLE F56 : concept-v2-modell-1218 — une seule ligne Profil (celle de la pose m, 63d2b5f6df) ; la |
| ESSAI | reprise/c2-168-appelant-1219 | 1e0c4e75f3 | 2026-12-19T01:45 | I55 C2-168-PURETE : LISEZ-MOI — 17 bancs anschluss (14 verts, 3 rouges déjà sur la base c00dfb62e1), build |
| ESSAI | reprise/c2-f55-reste-1219 | 2fd7bb83ec | 2026-12-19T02:17 | C2-F55-RESTE (I66) : besoins/f55 LISEZ-MOI — preuve rouge→vert (pose n + patch, UTC+Berlin), 29 bancs sign |
| ESSAI | reprise/c2-a17-geld-1219 | 6aa6923afe | 2026-12-19T02:21 | A17 C2-A17-GELD : « Auftrag geändert » un seul fait avec le serveur sous clé concept:v2_auftrag_ein_fakt_1 |
| ESSAI | reprise/c2-audit12-gf-1219 | 9430a45e28 | 2026-12-19T02:59 | C2-AUDIT12-GF (I94) : Arbeitsunfall et santé préviennent la GF tout de suite, sous concept:v2_audit_12_1219 |
| ESSAI | reprise/c2-a54-1219 | dc1bca2297 | 2026-12-19T03:22 | C2-A54 (I96) : fermeture audit §00-§11 — 5.3 un seul vocabulaire, A06-5 rouge daté, A06-6 même périmèt |
| ESSAI | reprise/c2-seul-defauts-1219 | 3d3b1fbb41 | 2026-12-19T03:23 | C2-ROUGES-POSE-N (c) chiffres-einsatz-1215 ⑤ : useC2Quellen.js revient à 143 lignes (base 68cdb3a561), sort |
| ESSAI | reprise/c2-seul-garde-cycles-1219 | 7399d46a85 | 2026-12-19T03:24 | C2-SEUL-GARDE-CYCLES (I109) : garde des cycles d'import dans les scènes V2 (cycles-scenes-1219 + _graphe.js + |
| ESSAI | reprise/c2-seul-lookbehind-banc-1219 | 219e2dbe66 | 2026-12-19T03:28 | C2-COUCHES-LOOKBEHIND : banc hf-ios/lookbehind-ersatz-1218 remis au nouvel état — 0 lookbehind dans fiche.g |
| ESSAI | reprise/c2-seul-zyklus-couche-1219 | 7d2cd7fc6b | 2026-12-19T03:29 | C2-COUCHES-LOOKBEHIND : règle de couche 16.1 §1b ④⑤ — NIVEAUX, NIVEAU_TEXT, aktionUndErgebnis déplac |
| ESSAI | reprise/c2-seul-nutzen-bilanz-1219 | cf08a6bb0d | 2026-12-19T03:31 | I99 AUDIT-FINAL-RESTE 18.6b : « Veränderungen im Zeitraum » dans l'écran Nutzen (fix:v2_nutzen_bilanz_1219 |
| ESSAI | reprise/c2-seul-zyklus-traeger-1219 | 668b3b989c | 2026-12-19T03:31 | I99 fiche fix:v2_zyklus_traeger_1219 : rien d'automatisé pour Projekte, noir sur blanc (zyklus.js:14, :41-42, |
| ESSAI | reprise/c2-seul-r33-1219 | 2492304cde | 2026-12-19T03:36 | I115 C2-SEUL-R33 : banc R33 sur 20261218595600 — fermée par sa clé fix:ereignis_frist_vorwaerts_1219, aucu |
| ESSAI | reprise/c2-seul-audit-10-4-1219 | bbe613d570 | 2026-12-19T03:39 | C2-SEUL-AUDIT-10-4 (I112) : HeuteZuerst.jsx = version c2 I28 + B-A1 (R1 pas de doublon rôle/Vertretung/§10.2 |
| ESSAI | reprise/c2-seul-a54-appelants-1219 | ddd6faafd4 | 2026-12-19T03:39 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-a54-appelants-1219 |
| ESSAI | reprise/c2-seul-a06-6-1219 | 502ebd7a4f | 2026-12-19T03:44 | C2-SEUL-A06-6 (I121) : « Gleicher Umfang » sur le tableau de bord V2Tafel (concept 6.6, geste 2) |
| ESSAI | reprise/c2-seul-signal-eintraege-1219 | 983c63cddf | 2026-12-19T03:47 | C2-SEUL-SIGNAL-EINTRAEGE (I101 ⑥) : le banc suit le BESOIN posé par C1 (0ee052d237) |
| ESSAI | reprise/c2-seul-zeitband-1219 | 940368998b | 2026-12-19T03:49 | C2-SEUL-ZEITBAND (I122, audit final 13-09 / 13-32) : V2ZeitBand appelle zeit/audit13.js zeitSchnitt (13.1, la  |
| ESSAI | reprise/c2-seul-rang-1219 | 7b4ab60d2a | 2026-12-19T03:53 | C2-BANCS-MANQUANTS-N (I111) : banc du lot ansicht/rang (clé concept:v2_abwaegung_rang_1219) + 8 mutations |
| ESSAI | reprise/c2-seul-reinheit-paie-1219b | ff3983e6c1 | 2026-12-19T03:53 | C2-SEUL-REINHEIT (I117 ①, suite) : maLohnSicht.js dans la liste PAIE de _paieSpur.js (décision C1, REPONSES |
| ESSAI | reprise/c2-seul-fiches-reste-1219 | 43dace724e | 2026-12-19T03:56 | C2-SEUL-FICHES-RESTE (I125) : 3 fiches c2 au format §2bis ; besoins C1 (18 fiches : 10 -1219, 2 clés fausses |
| ESSAI | reprise/c2-seul-appelants-a-1219b | e30ef5b986 | 2026-12-19T04:10 | C2-APPELANTS-A (I78) A5 : appelant de mitRahmen — gedaechtnis/rahmenLeser.js mitRahmenLeser (clé concept:v2 |
| ESSAI | reprise/c2-int-paie-garde-1219 | 8933ca7705 | 2026-12-19T04:14 | C2-PAIE-GARDE (I11) : graphe d'import vers la paie sans ouvrir la paie, contrôle des 65 branches c2-*-1219, b |
| ESSAI | reprise/c2-int-mutation-bancs-1219 | 19e4b79c04 | 2026-12-19T04:15 | C2-MUTATION-BANCS (I44) : 62 mutations, 17 faiblesses de 11 bancs c2 renforcées |
| ESSAI | reprise/c2-patch-lookbehind-gen-1219 | ffb50cc632 | 2026-12-19T04:16 | P · #149 (1) patch compte 2 lookbehind-gen/01 (régression nameSaeubern « ganz ohne Hebel. » → « gan. » |
| ESSAI | reprise/c2-int-bancs-paie-coupe-1219 | ef2659d5cc | 2026-12-19T04:18 | C2-BANCS-PAIE-COUPE (I63) : parcours-concept coupé de la paie (+garde, 4 mutations rouges), 39 bancs classés |
| ESSAI | reprise/c2-int-einmal-pur-1219 | d01a9746c8 | 2026-12-19T04:18 | C2-INT (I138) einmal-pur sur pose n : garde « zéro lohn » — exception nommée pour ln/digitalOhneDokument |
| ESSAI | reprise/c2-seul-nach-vollstaendig-1219 | 7d164d1d18 | 2026-12-19T04:18 | I139 NACH-TETE : banc c2 nach-vollstaendig — NACH de vertretung-pglite = toutes les migrations après D1 |
| ESSAI | reprise/c2-patch-choix-tor-1219 | aa0c92d489 | 2026-12-19T04:18 | P · #149 (2) patch compte 2 choix-tor/01, option 1 (anfrageTor seule entrée, liste fermée Choix.jsx + choix |
| ESSAI | reprise/c2-int-langue-1219 | 9b2f94d255 | 2026-12-19T04:21 | C2-LANGUE (I10) : contrôle de langue des chaînes affichées + 2 corrections c2 |
| ESSAI | reprise/c2-seul-zugang-c1-1219b | 00dde100b8 | 2026-12-19T04:22 | C2-SEUL-ZUGANG-C1 (I137) : ZUGANG-C1 (F41/I49) sur la tête n 940486de62, un commit — clé concept:v2_zugang |
| ESSAI | reprise/c2-int-montages-1219 | 7cd71a8bd9 | 2026-12-19T04:22 | I22 (A) QuellenBand : maxAlterFuer() hors du useMemo, dans ses dépendances (remarque QUELLEN, F33) |
| ESSAI | reprise/c2-patch-audit-final-01-1219 | 3f95ea3634 | 2026-12-19T04:25 | P · #149 (3) patch compte 2 audit-final-reste/01 (signale : ereignisseRejeu, signaleNachAudit12, abschluss ;  |
| ESSAI | reprise/c2-int-solveur-schnell-1219 | 77b7c5352a | 2026-12-19T04:25 | C2-INT (I136) solveur-schnell : partie de 5a385863f5 (C2-SOLVEUR-REPRISE) nécessaire au lot |
| ESSAI | reprise/c2-patch-audit-final-02-1219 | 7836f988ac | 2026-12-19T04:26 | P · #149 (3) patch compte 2 audit-final-reste/02 : QuellenBand « Zuständig für den Wochenplan: Einsatzleit |
| ESSAI | reprise/c2-int-solveur-1219 | b6513e478f | 2026-12-19T04:27 | C2-INT (I136) solveur : partie de 5a385863f5 (C2-SOLVEUR-REPRISE) nécessaire au lot |
| ESSAI | reprise/c2-patch-rouges-tete-1219 | 0463f7aa3d | 2026-12-19T04:28 | P · #166 patch compte 2 rouges-tete/01 (lot6-konvergenz : supabase.js, FaulerBildschirm.jsx → kern/appTor.j |
| ESSAI | reprise/c2-seul-rang-delai-1219 | f1e05aba45 | 2026-12-19T04:30 | c2 seul : délai explicite 120 s pour « InverseEcht : toute carte AUS → le même HTML » (I141) |
| ESSAI | reprise/c2-int-relecture-c2-moteurs-1219 | 88fec797d0 | 2026-12-19T04:34 | C2-RELECTURE-C2-MOTEURS (I25) : rapport docs/plan-1217/audit/RELECTURE-C2-MOTEURS.md — 2 bugs confirmés et  |
| ESSAI | reprise/c2-int-relecture-sql-c2-1219 | 59e178f261 | 2026-12-19T04:34 | C2-INT relecture-sql-c2 (I138b) : banc — la porte zwilling_ereignis_melden remise après l'essai du patch es |
| ESSAI | reprise/c2-int-garde-hotes-1219 | 522377e158 | 2026-12-19T04:35 | C2-GARDE-HOTES (I57, consigne corrigée) : build factice avec TOUTES les VITE_SUPABASE_* à faux → 0 hôte r |
| ESSAI | reprise/c2-int-zwilling-reel-1219 | 75402d63c0 | 2026-12-19T04:35 | C2-INT (I136) zwilling-reel : ReelModi sans import de supabase.js (keine-paie A61) + fiche au format Rückweg |
| ESSAI | reprise/c2-int-zwilling-graphe-1219 | bfc356b510 | 2026-12-19T04:36 | C2-INT (I136) zwilling-graphe : fiche au format Rückweg (hunk de 6f5dac7f27, C2-INTEGRATION) |
| ESSAI | reprise/c2-int-zwilling-reel-1219-tete | e691ecef34 | 2026-12-19T04:38 | C2-INTEGRATION-ZWILLING (I143) : zwilling-reel sur la tête n — ReelModi par la porte A61, fiche au format c |
| ESSAI | reprise/c2-int-403-c2-1219 | f6f2f9ee3b | 2026-12-19T04:38 | C2-INT (I136) 403-c2 : banc zwilling-403-c2 lit aussi la porte kern/appTor.js de ReelModi |
| ESSAI | reprise/c2-int-zwilling-graphe-1219-tete | b71e1b07a4 | 2026-12-19T04:40 | I13 C2-ZWILLING-GRAPHE : concept 10.3 Karte — le graphe SVG local (lieux, Unterkünfte, ressources, dépenda |
| ESSAI | reprise/c2-int-sicht-ma-c2-1219 | 6621d08f2a | 2026-12-19T04:45 | C2-SICHT-MA (I26) : banc de la vue Mitarbeiter sur les ajouts c2 — aucune fuite, aucun correctif |
| ESSAI | reprise/c2-int-fristen-fragil-1219 | 8ec54390d1 | 2026-12-19T04:47 | C2-INTEGRATION (I143) fristen-fragil : fristenHost par la porte A61 (appFaul), keine-paie vert sur la tête n |
| ESSAI | reprise/c2-int-zyklus-pur-1219 | 4de29a5164 | 2026-12-19T04:47 | C2-ZYKLUS-PUR (2) : events-factures-1219 VERT sans relâcher la garde — propagation/audit12.js n'importait p |
| ESSAI | reprise/c2-int-pilot-branche-1219-f5 | 679c417636 | 2026-12-19T04:48 | C2-PILOT-BRANCHE (F36 = audit §17 K2) : pilote 17.3/17.4 branché sur l'écran Pilot, en lecture, sous concep |
| ESSAI | reprise/c2-int-zwei-tabs-c2-1219 | 953e4d347d | 2026-12-19T04:49 | C2-ZWEI-TABS-C2 (F44) : méthode deux onglets (recette-r7-1218) sur les écritures c2 — chat → événement |
| ESSAI | reprise/c2-int-audit-reste-1219-b5 | a5ebd876d5 | 2026-12-19T04:54 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit |
| ESSAI | reprise/c2-int-zwei-tabs-c2-1219-b5 | 3a768c2466 | 2026-12-19T04:54 | C2-ZWEI-TABS-C2 (F44) : méthode deux onglets (recette-r7-1218) sur les écritures c2 — chat → événement |
| ESSAI | reprise/c2-int-fristen-fragil-1219-b5 | 36ef889534 | 2026-12-19T04:54 | C2-INTEGRATION (I143) fristen-fragil : fristenHost par la porte A61 (appFaul), keine-paie vert sur la tête n |
| ESSAI | reprise/c2-int-pilot-plan-1219-f5 | ae5ba1f405 | 2026-12-19T04:58 | C2-ROUGES-BASE (a) partiel : pilot/plan.js — concept:v2_liste_karte_1219 en phase Pilot (pilot-173-174 « sa |
| ESSAI | reprise/c2-int-pilot-p3-1219-f5 | 781a050f80 | 2026-12-19T04:58 | C2-PILOT-P3 (I142, -f5) : le banc pilot-p3-1219 importe lib/rechte.js et lib/fixProfileSicht1216.js (A61) |
| ESSAI | reprise/c2-int-sens-essai-n-1219-f5 | fb8b7a4244 | 2026-12-19T04:58 | C2-DEFAUTS-ESSAI-N (I72) : n°3 (4 clés au plan pilot) et n°4 (4 fiches c2 complétées) ; 2 patchs compte 1 |
| ESSAI | reprise/c2-seul-choixwelt-repli-1219 | 518f694e9f | 2026-12-19T04:59 | C2-SEUL-CHOIXWELT-REPLI (I145, demande C1 fermeture-1219) : choixWelt.js au compte de la base (85), comporteme |
| ESSAI | reprise/c2-int-ecran-choix-1219-b5 | 08656f3e77 | 2026-12-19T05:00 | C2-FAISABLE-ROUGE (I51) : fiches — Rückweg de concept:v2_faisable_1219 (une porte, une exception nommée),  |
| ESSAI | reprise/c2-int-pilot-liste-1219-f5 | 988456ad9d | 2026-12-19T05:03 | C2-ROUGES-C2-SEULS (I107 ④) fiches §2bis — besoins/I107-fiches-compte1.md seulement (I142) |
| ESSAI | reprise/c2-int-rouges-base-a-1219 | 89098e31c3 | 2026-12-19T05:09 | C2-ROUGES-BASE (a) : pilot/plan.js — 21 clés C2 livrées après la vague 2 ajoutées à SCHLUESSEL (liste e |
| ESSAI | reprise/c2-int-rouges-base-b-1219 | 9ef58bdac2 | 2026-12-19T05:10 | C2-ROUGES-POSE-N ma-optionen-1219 ④ : lignes des autres lots retirées en paires exactes (1058-c) ; MaHeute/ |
| ESSAI | reprise/c2-int-banc-croise-1219 | 27a623fbb8 | 2026-12-19T05:14 | C2-INTEGRATION : fiche banc-croise — Rückweg au format **Rückweg** : (c2-fichen/pruefen), texte inchangé |
| ESSAI | reprise/c2-int-preuves-lignes-1219 | 567d5a5245 | 2026-12-19T05:15 | C2-INT preuves-lignes (I138b) : preuves recalées sur la tête n @492ef8c0d9 — zeit.test +1 ligne (4 refs),  |
| ESSAI | reprise/c2-seul-keine-paie-jsx-492 | 7077bda172 | 2026-12-19T05:16 | C2-KEINE-PAIE-JSX-TETE (I135-492) : banc keine-paie-jsx rétréci sur 492ef8c0d9 — C1_NEU/C1_OFFEN vidées,  |
| ESSAI | reprise/c2-int-relecture-c2-ecrans-a-1219 | 3574b35f5f | 2026-12-19T05:16 | C2-RELECTURE-C2-ECRANS B-P1 : carte Pilot — la comparaison V1/V2 prend le jour de l'écran (même jour que l |
| ESSAI | reprise/c2-int-relecture-c2-ecrans-b-1219 | f0742cb453 | 2026-12-19T05:17 | C2-RELECTURE-C2-ECRANS B-G2 : graphe Zwilling — Entrée sur un voisin ne fait plus tomber le focus sur <body |
| ESSAI | reprise/c2-seul-rouges-tete-3-1219b | 870995f19e | 2026-12-19T05:18 | c2 seul (I141) : gardes d'importeurs — lecteurs c2 nommés et étroits (audit-18-20 : V2Nutzen/bilanzKontext |
| ESSAI | reprise/c2-int-relecture-c2-ecrans-c-1219 | 3828a7a653 | 2026-12-19T05:18 | C2-RELECTURE-C2-ECRANS : banc B-A1 déplacé sur reprise/c2-relecture-c2-ecrans-ba1-1219 (voie relais HeuteZue |
| ESSAI | reprise/c2-int-paie-jsx-1219 | 707a32b281 | 2026-12-19T05:19 | C2-PAIE-JSX (I40) : PAIE-JSX.md §6, lignes d'import écrites « l. N » (fichiers d'autres têtes) — preuve |
| ESSAI | reprise/c2-seul-403-relance-n2-1219b-tete | 735326ab77 | 2026-12-19T05:20 | C2-403-RELANCE-N2 (I73) : scan 403 pose n e1a1bffb40 contre 2dabda9b7e — 4 nouveaux refus (compte 1, latents |
| ESSAI | reprise/c2-seul-fiches-pruefen-1219 | 43cda2aee6 | 2026-12-19T05:20 | I151 C2-FICHES-PRUEFEN : besoin compte 1 — patch des 14 fiches -1219 REPRISE (Profil allemand, Empfehlung: a |
| ESSAI | reprise/c2-int-audit-revue-1219-59 | a28a7b3fdb | 2026-12-19T05:21 | C2-INT (I145) audit-revue sur la tête 5943522338 : les 6 écarts it.fails sont refermés par la tête, .fails |
| ESSAI | reprise/c2-int-banc-croise-b-1219-tete | b9b6b945b1 | 2026-12-19T05:28 | C2-INTEGRATION : 7 fiches arrivées après c2-fichen mises au format de pruefen.mjs (Rückweg) |
| ESSAI | reprise/c2-int-ziel-haus-1219-tete | eec009d603 | 2026-12-19T05:28 | C2-INTEGRATION : ziel-haus-1219 — ansicht/zwilling/zielUebung.js (fichier du compte 1, p-audit-09-10-1218) e |
| ESSAI | reprise/c2-int-signalplan-cles-1219-tete-0f | 2e0c1e36ce | 2026-12-19T05:35 | C2-SIGNALPLAN-2BIS-TETE (I145b) sur 0f3c864504 : banc-croise dans la liste (60 clés) ; garde faisable sans le |
| ESSAI | reprise/c2-seul-aus-octet-global-1219-tete | e43327a4f1 | 2026-12-19T05:35 | C2-SEUL-SUR-TETE (I148) : aus-octet-global — référence réécrite par son banc (AUS_OCTET_SCHREIBEN=1) sur |
| ESSAI | reprise/c2-seul-sicht-ma-tete-1219 | a6581158e4 | 2026-12-19T05:36 | C2-SICHT-MA-TETE (I152) : 4 règles du Chef pour le compte Mitarbeiter, prouvées en Chromium sur la tête f6d |
| ESSAI | reprise/c2-int-solveur-reprise-1219-tete2 | f6c803fcf1 | 2026-12-19T05:37 | C2-SOLVEUR-REPRISE (I52) : F1 solveur + F13 solveur-schnell + audit-revue fusionnés sur c2-integration |
| ESSAI | reprise/c2-seul-assistent-ma-1219 | f083af401d | 2026-12-19T05:48 | I151c : banc — clé AUS à l'octet (réponse d'avant), AN exact (Abwesend seulement, sans compteur Krankmeld |
| ESSAI | reprise/c2-seul-aus-octet-global-1219-essai | 3e8272d8cf | 2026-12-19T05:52 | C2-AUS-OCTET-GLOBAL (I132) : alerte I149 — porte appTor vérifiée (faul fonction) et remplie si vide ; empr |
| ESSAI | reprise/c2-seul-ma-optionen-1219b | 17e2587fd4 | 2026-12-19T05:53 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-ma-optionen-1219b |
| ESSAI | reprise/c2-seul-paie-porte-1219b | 29bc1c7936 | 2026-12-19T05:53 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-paie-porte-1219b |
| ESSAI | reprise/c2-seul-recette-an-1219b | eb0ae112e9 | 2026-12-19T05:53 | I149 recette-an : commentaire de la scène sans backtick (il fermait le gabarit BUEHNE de 72d1016072) ; 24/24  |
| ESSAI | reprise/c2-seul-population-porte-1219 | a2a2e4370d | 2026-12-19T05:57 | I149 population-porte-1219 : cause du rouge 11/12 (bissection cc102efa60..d3a0217aac → fusion 243, C2-ROUGES |
| ESSAI | reprise/c2-seul-epingles-1219-tete | cb60fced42 | 2026-12-19T06:06 | C2-SEUL-EPINGLES (I148c) : générateur scripts/c2-montages-fremd.mjs ; _montagesFremd.js régénéré par lui |
| ESSAI | reprise/c2-seul-sicht-ma-hors-v2-1219 | 4bfd589bbc | 2026-12-19T06:10 | C2-SICHT-MA-HORS-V2 (I156) : rapport (fuite homonyme, inventaire, bancs) |
| ESSAI | reprise/c2-seul-sicht-ma-hors-v2-korrektur-1219 | a274156f9e | 2026-12-19T06:10 | Merge branch 'reprise/c2-seul-sicht-ma-hors-v2-1219' into reprise/c2-seul-sicht-ma-hors-v2-korrektur-1219 |
| ESSAI | reprise/c2-seul-rouges-tete-nue-1219 | 1b1455a863 | 2026-12-19T06:29 | I149c ROUGES-TETE-NUE (tête 94624ae905) : g6-inverse-gardes 9/10 → 10/10 — cause aa05938a83 (I35, COMPTE2 |
| ESSAI | reprise/c2-seul-paie-garde-graphe-1219 | 3b9d270484 | 2026-12-19T06:31 | C2-PAIE-GARDE-GRAPHE (I131b) : quatre bancs C1 de la logique semaine en exception par chemin exact, contre-ép |
| ESSAI | reprise/c2-seul-ma-optionen-1219b-tete | ee3c5031f0 | 2026-12-19T06:32 | I155e (b) ma-optionen -tete sur 94624ae905 : banc ma-optionen-1219 de 17e2587fd4 (I149) — retire NOS deux co |
| ESSAI | reprise/c2-seul-ma-nur-id-quellen-1219 | 79810f27f9 | 2026-12-19T06:32 | I150d : fix:ma_nur_id_1219 — bande Zwilling MA (raccord7, AN en prod) : la liste du circuit de confirmation  |
| ESSAI | reprise/c2-seul-rouges-anciens-1219-tete | 80720db4fd | 2026-12-19T06:32 | I155e (a) rouges-anciens -tete sur 94624ae905 : seulement ce qui manque — praefixliste (zweiTabs merkSchlues |
| ESSAI | reprise/c2-seul-gardes-derivees-1219 | 980fb33f91 | 2026-12-19T06:34 | C2-GARDES-DERIVEES (I158b) : WORTLAUT-ABDECKUNG régénéré par son script (410 : 28→29, REPRISE 765d260e4b |
| ESSAI | reprise/c2-seul-chromium-rendu-1219 | 49fa1c7e93 | 2026-12-19T06:36 | I149d CHROMIUM-NE-REND-PAS (tête 05c243159a) : zwilling-suite-1218-chromium 0/4 → 5/5 — porte A61 vide da |
| ESSAI | reprise/c2-seul-allumage-post-pose-1219 | 85b6c95a49 | 2026-12-19T06:37 | I150d C2-ALLUMAGE-POST-POSE : banc Chromium — carte PROD exacte (214 clés : extrait − 33 V2 éteintes + 4 |
| ESSAI | reprise/c2-seul-sans-kopie-1219 | f2827ad686 | 2026-12-19T06:37 | C2-SANS-KOPIE (I159) : rapport — codes nus UTC/Berlin, STRENG patchs prouvés, build factice |
| ESSAI | reprise/c2-seul-population-fiche-1219 | 68a2765af1 | 2026-12-19T06:43 | c2 seul (I141b d) : fiche concept-v2-population-1219 — une seule ligne « **Profil** : » (la ligne I147 «  |
| ESSAI | reprise/c2-seul-rouges-anciens-3-1219 | 68a2765af1 | 2026-12-19T06:43 | c2 seul (I141b d) : fiche concept-v2-population-1219 — une seule ligne « **Profil** : » (la ligne I147 «  |
| ESSAI | reprise/c2-recette-n-tete-1219 | 8fa6f000ce | 2026-12-19T06:43 | C2-RECETTE-N-TETE (I119) : recette 49 étapes sur la tête pose-1218-n-essai ee81027042, correctif par correct |
| ESSAI | reprise/c2-besoins-i141b-1219 | 6b87cb2392 | 2026-12-19T06:44 | I141b (e) : besoins/I141b/03 zulaessigkeit — banc a23 exclu par son chemin exact (18/18, contre-épreuve) ;  |
| ESSAI | reprise/c2-seul-zugang-echt-1219-tete | 3faefb5845 | 2026-12-19T06:45 | I155e sur la tête 813997e1de : seul manque le banc C2-ZUGANG-ECHT (scène lageEcht, contre-épreuve Kopie, it |
| ESSAI | reprise/c2-seul-echt-2-7-1219 | 7beeed01b9 | 2026-12-19T06:50 | I149e VERT-SUR-KOPIE groupe 2-7 : 10 bancs echt-i149e (echte_daten AN, réel simulé dans le lecteur, source m |
| ESSAI | reprise/c2-seul-referenzen20-1219 | 5007ac108d | 2026-12-19T06:51 | I154c : referenzen20 9/9 (S01 rendu par 765d260e4b, N16 en partie après 0fec36947a, REFERENZEN-20.md régén |
| ESSAI | reprise/c2-seul-echt-13-19-1219 | cca9e0d3b4 | 2026-12-19T06:56 | C2-ECHT-13-19 (I158c) : rapport — base fusionnée 9cceb27ef3 |
| ESSAI | reprise/c2-seul-i150e-1219 | 7bde9f88ac | 2026-12-19T06:56 | I150e : besoins — (a) fix:assistent_ma_abwesend_1219 étendue au bureau (Z1, gruppe-betrieb.js) ; (b) fix:ma |
| ESSAI | reprise/c2-seul-referenzen20-cause-1219 | 9cc2db3e06 | 2026-12-19T06:59 | I154e referenzen20 9/9 : cause de la dérive = deux commits de la tête, pas le script |
| ESSAI | reprise/c2-seul-sicht-ma-nur-ich-tete-1219 | c289c74294 | 2026-12-19T07:07 | I157c : tête d'essai c551ec33fe (HOTFIX7, P-40, P-49) fusionnée dans la fondue — ma-sicht-nur-ich-1219.md  |
| ESSAI | reprise/c2-prod-18-1219 | 352919c37f | 2026-12-19T07:08 | I150g : PROD-18.md — les exigences VERT-PAS-EN-PROD du bilan a3ae32a77e (17 identifiées, la 18e introuvable |
| ESSAI | reprise/c2-seul-regles-ecran-app-1219 | ead9b54180 | 2026-12-19T07:12 | C2-REGLES-ECRAN-APP (I162) : règles d'écran du Chef sur toute l'app — 0 défaut COMPTE2 ; banc permanent ; |
| ESSAI | reprise/c2-seul-sicht-1218-1219b | 725526cc66 | 2026-12-19T07:13 | COMPTE2 C2-SICHT-1218 (I160b) : garde c2-cles-2bis — liste exacte + fix:sicht_reel_leser_1219 (clé de cfd55 |
| ESSAI | reprise/c2-seul-rouges-8-1219 | 736f1d94b5 | 2026-12-19T07:17 | Merge branch 'reprise/pose-1218-n-essai' of https://github.com/Wilyjames/josan-app into reprise/c2-seul-rouges |
| ESSAI | reprise/c2-seul-echt-2-7-hotfix7-1219 | eeb9ef0d40 | 2026-12-19T07:27 | COMPTE2 I160b (P-55) : echt-i149e-bildschirme aligné sur HOTFIX7 — datenWahl, lecteur null/qui lève → da |
| ESSAI | reprise/c2-aus-octet-global-1219-tete2 | 4be5efdd35 | 2026-12-19T07:31 | C2-AUS-OCTET-TETE (I148d) : tête 361449359e — référence inchangée (même sha256), UTC 10/10, Berlin 10/1 |
| ESSAI | reprise/c2-index-besoins-1219e | f05c2425d3 | 2026-12-19T07:34 | C2-INDEX-BESOINS-4 (I130d) : INDEX-BESOINS-C1.md régénéré par index.mjs --ecrire (colonne n = 305bf78b0c,  |
| ESSAI | reprise/c2-seul-datenwahl-repli-1219b | 3dbc90b3c7 | 2026-12-19T07:43 | Merge commit '361449359e' into reprise/c2-seul-datenwahl-repli-1219b |
| ESSAI | reprise/c2-seul-echt-r-serie-1219 | c5cf7d84c2 | 2026-12-19T07:47 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-echt-r-serie-1219 |
| ESSAI | reprise/c2-seul-sicht-ma-nur-ich-tete-1219b | ba7bf41a33 | 2026-12-19T07:48 | I157c tête b : essai aa60adad16 fusionné (merge COMPTE2) — la fondue c289c74294 y est déjà (dbafd239ef)  |
| ESSAI | reprise/c2-seul-sicht-ma-tete-stadt-1219 | 8cff3aea24 | 2026-12-19T07:52 | C2 I150i (1) · c2-sicht-ma-tete ③ : après HOTFIX7, « nicht gelesen » est un rendu légitime ; stadt (cop |
| ESSAI | reprise/c2-seul-pglite-berlin-1219b | 2da6304da7 | 2026-12-19T07:58 | C2-PGLITE-BERLIN (I131) : contenu seul de 2145dcf2dc sur la tête bb612c980c — banc bascules-berlin-pglite 8 |
| ESSAI | reprise/c2-seul-i163b-1219 | df8bed01f6 | 2026-12-19T07:59 | I163c : besoins/I150e/02b (remplace 02 : lecteur littéral schalterAn, clé inscrite dans c2-cles-2bis, 66 cl |
| ESSAI | reprise/c2-seul-echt-rouges-1219 | 858ed99d24 | 2026-12-19T07:59 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-echt-rouges-1219 |
| ESSAI | reprise/c2-besoins-i154j-1219 | c2c9011168 | 2026-12-19T07:59 | I154j : patch c — echtzeit-karte ne lit plus la paie (instantané figé, carte de l'app identique à l'octet |
| ESSAI | reprise/c2-seul-i161d-1219 | 41958d205f | 2026-12-19T07:59 | COMPTE2 I161d : inventaire c2 = union (+ fix:assistent_ma_abwesend_1219, fiche c2 de la tête), 67 clés |
| ESSAI | reprise/c2-aus-octet-global-1219-tete4 | 7cfe0a5415 | 2026-12-19T08:01 | C2-AUS-OCTET-TETE (I148e) : Lage voll du banc aus-octet sur echte_daten, sans Kopie en prop ; contre-épreuve  |
| ESSAI | reprise/c2-seul-r33-echt-1219 | 67bac470d0 | 2026-12-19T08:08 | I160d R33-ECHT : recette rejouée sur le chemin réel (lauf + sicht.js), banc et rapport |
| ESSAI | reprise/c2-seul-i161e-1219 | e810b64385 | 2026-12-19T08:13 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-i161e-1219 |
| ESSAI | reprise/c2-seul-datum-anzeige-1219 | 944d4625f9 | 2026-12-19T08:15 | Merge branch 'reprise/pose-1218-n-essai' of https://github.com/Wilyjames/josan-app into reprise/c2-seul-datum- |
| ESSAI | reprise/c2-seul-moteurs-1216-prod-1219 | f29f061004 | 2026-12-19T08:19 | I148g : rallumage des 6 moteurs 1216 sur la prod 1ec2cda549 — banc moteurs-1216-prod 74/74 UTC+Berlin (stati |
| ESSAI | reprise/c2-seul-moteurs-1216-tete-1219 | 83d694ba82 | 2026-12-19T08:25 | I148h : les 6 moteurs 1216 sur la tête a75a845981 — banc moteurs-1216-tete 82/82 UTC+Berlin ; seul lecteur  |
| ESSAI | reprise/c2-seul-gate-sweep-1219 | 84051cb7c5 | 2026-12-19T08:26 | I154l (C) : inventaire statique des 43 outils de docs/ et tests/ (+ vite.config.js) — relevé engendré (inv |
| ESSAI | reprise/c2-seul-r22-r09-1219 | 1b6d1aced3 | 2026-12-19T08:27 | I160e LISEZ-MOI : contrôle sur la pose dbef794cf1 (patchs 1, 2, 4 OK ; index à régénérer) |
| ESSAI | reprise/c2-seul-prevision-glossaire-1219 | d2ac981fb9 | 2026-12-19T08:28 | I166b §13.4/§19.2 : rapport PREVISION-GLOSSAIRE (BESOIN COMPTE 1), clé au plan pilote, commentaire du lecte |
| ESSAI | reprise/c2-besoins-i157d-1219 | 014d6f0493 | 2026-12-19T08:28 | I157d : besoins/I157d/01-02 — remplace I157/01-02 (branche abandonnée, clé fix:ma_nur_id_1219) ; clé uniq |
| ESSAI | reprise/c2-seul-pilot-kopie-wort-1219 | 733ab79306 | 2026-12-19T08:28 | I148i : fix:pilot_kopie_wort_1219 (AUS) — Pilot : « nur Kopie » / « auf der Kopie » → « nur fiktive D |
| ESSAI | reprise/c2-besoins-i154m-1219 | d2bfeb8743 | 2026-12-19T08:29 | I154m : besoin C1 audit-cles — patch regex PAIE (/i + maLohnSicht : LohnAusgleichHinweis, LohnkostenAblage e |
| ESSAI | reprise/c2-seul-constats-repli-1219-c | 4d09c673c0 | 2026-12-19T08:31 | C2-CONSTATS-REPLI (I164) : LISEZ-MOI — relivraison sur a2b2f83018 (diff par fichier, c2-cles-2bis, gardes UT |
| ESSAI | reprise/c2-bilan-2-1219 | 34cce52ead | 2026-12-19T08:32 | I167 : BILAN-2 — annexe CSS remplacée par un renvoi au rapport I154n (COORD2 07:30Z) — docs seuls |
| ESSAI | reprise/c2-seul-fristen-echt-1219 | aec40b7ccc | 2026-12-19T08:35 | C2 I150i (2) ter · pilot/plan.js : + concept:v2_fristen_echt_1219 (phase vergleich, LEITUNG) — la fiche c2  |
| ESSAI | reprise/c2-index-besoins-1219f | 94a7872c7b | 2026-12-19T08:45 | C2-INDEX-BESOINS-5 (I130e) : tri final sur 643d9432fd — LISEZ-MOI index-chaine-e, INDEX-BESOINS-C1.md régé |
| ESSAI | reprise/c2-besoins-i160g-1219 | 2bf103cb5c | 2026-12-19T08:46 | I160g (C2) : banc Chromium A61 des patchs I160e — EchtWochenplan à l'écran (a-d), docs seulement |
| ESSAI | reprise/c2-seul-reinheit-r25-1219 | 912973fd03 | 2026-12-19T08:48 | COMPTE2 reinheit-r25 : banc gedaechtnis/reinheit vert — les lecteurs réels R25 et §13.4 passent dans ansic |
| ESSAI | reprise/c2-seul-allumage-21-1219 | c2aa7682ce | 2026-12-19T08:51 | I167b (1) : verdict §B des 21 clés sans verdict du BILAN-2 — 16 ALLUMER, 5 BLEIBT AUS (ecran_szenarien, kr |
| ESSAI | reprise/c2-seul-vsk-b-1219 | 6250b803a7 | 2026-12-19T09:00 | I167b (2) : les lignes VERT-SUR-KOPIE §10→fin sur vraies données — §12.2, §14.1, §14.2, §14.4, §14. |
| ESSAI | reprise/c2-seul-datenwahl-repli-1219c | 59db07c5ae | 2026-12-19T09:01 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-datenwahl-repli-1219c |
| ESSAI | reprise/c2-besoins-i148j-1219 | d0e191c1c4 | 2026-12-19T09:06 | I148j : 11 patchs C1 (git am) — dates sans année des fichiers REPRISE (lagekopf, warum/dossier, audit104, r |
| ESSAI | reprise/c2-seul-r33-echt-1219c | de6cee301c | 2026-12-19T09:19 | Fusion de reprise/pose-1218-n-essai (b11f5dfc1a, avec 69a486331e et 10484a8000) dans r33-echt-1219c : banc de  |
| ESSAI | reprise/c2-besoins-i160h-1219 | b538bce972 | 2026-12-19T09:19 | I160H (C2) : base 1219c @ 4a20f09730 (tête c3faf871e2) — R22 déjà posé par C1, R09 + bancs encore utiles |
| ESSAI | reprise/c2-seul-buehne-kern-1219 | 20f62b28ad | 2026-12-19T09:21 | COMPTE2 I158h C2-BUEHNE-KERN : _buehneKern.js (aides pures de _buehne.jsx, 0 import d'app, A61 sur le texte),  |
| ESSAI | reprise/c2-seul-paie-bancs-1219 | a0e9754af6 | 2026-12-19T09:23 | I166d (2) : PATCH ueberwachung-r8 + r8-pglite (zone interdite) — PAIE_NAME/MIGRATION_PAIE avant lecture, con |
| ESSAI | reprise/c2-seul-moteurs-1216-tete-1219-c | b15f1eaaad | 2026-12-19T09:29 | I148k C2 banc moteurs-1216-tete : bouchons vi.mock de paie (lohnEntscheide1111, lohnKontoProfile, lohnGruppeQu |
| ESSAI | reprise/c2-seul-moteurs-1216-prod-1219-c | 40bb5275f8 | 2026-12-19T09:32 | I148k C2 banc moteurs-1216-prod — option (a) COORD2 : partie statique seule (①, portes, datenWahl, PAIE) ; |
| ESSAI | reprise/c2-seul-regles-ecran-1219b | 4c1aa2803e | 2026-12-19T09:34 | COMPTE2 I130f : besoins/I158 — V2LageVoll-stand-datum sans objet (n1-stand/02 dans la tête), R4 par I146c ; |
| ESSAI | reprise/c2-besoins-i166c-1219 | c30181c0bb | 2026-12-19T09:35 | I166c : fusion de la tête 7f29601cca (RACCORD 56c0ca6bb7) — sans conflit ; prognose-echt 16/16 sous le surv |
| ESSAI | reprise/c2-seul-paquet-sans-paie-1219 | 8c18c224a9 | 2026-12-19T09:36 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-paquet-sans-paie-1219 |
| ESSAI | reprise/c2-seul-pilot-kopie-wort-1219-c | c824bdb87d | 2026-12-19T09:37 | I148k C2 banc pilot-kopie-wort : bouchons vi.mock de paie (lohnEntscheide1111, lohnKontoProfile, lohnGruppeQue |
| ESSAI | reprise/c2-seul-scripts-wache-1219 | f79c7654a0 | 2026-12-19T09:39 | I162 SCRIPTS-WACHE : gate-sweep-gesperrt, lauf4-paie-gesperrt, inventar-outils sous paie-garde.wache — 0 pai |
| ESSAI | reprise/c2-seul-datum-anzeige-1219b | 4833e8cb99 | 2026-12-19T09:40 | I163e : fix:datum_anzeige_1219 (I146c, clé existante) étendue aux sept dates sans année des lignes du compt |
| ESSAI | reprise/c2-besoins-i160i-1219 | 7423b8d06b | 2026-12-19T09:44 | COMPTE2 I160i : reclassement DÉCISION PAIE C1 08:00Z — 4 patchs à appliquer (lecture directe), 3 facultati |
| ESSAI | reprise/c2-seul-css-cle-1219 | 9c3ae6a871 | 2026-12-19T09:46 | I154n : banc sous paie-garde (3 modules de paie en vi.mock, jamais ouverts) ; patch lage-f12 refait pour la t |
| ESSAI | reprise/c2-seul-zugang-chromium-1219 | f5aa5ec39d | 2026-12-19T09:46 | I163f (NON PROUVÉ) : c2-zugang-1219-chromium suit deux changements de C1 — clé concept:v2_zugang_c1_1219 A |
| ESSAI | reprise/c2-seul-erfunden-1219 | fe4ac5f130 | 2026-12-19T09:50 | I154o : erfunden-experte-1219 rouge sur la tête nue — cause (49c6f42301 a mis C LANGUE et NULL-STATT-0 sous |
| ESSAI | reprise/c2-seul-bancs-sans-paie-1219-a | b1da3cebe2 | 2026-12-19T09:51 | COMPTE2 I158i : schluessel.js — LOHN intacte ; c2Schluessel teste /(^/\/)lohn/i AVANT la lecture (COORD 08:4 |
| ESSAI | reprise/c2-seul-rouges-herites-1219 | 474c79049d | 2026-12-19T09:52 | I146e : banc k436 sous la règle paie (C1 07:44Z) — PAIE_AUSSCHLUSS + PAIE_NAME avant readFileSync, woche.js |
| ESSAI | reprise/c2-seul-constats-vsk-1219 | 86152c62b9 | 2026-12-19T09:52 | I148l : fusion de la tête ed033a29a9 — fichenIndex.json régénéré par son script (scripts/zwilling-fiche |
| ESSAI | reprise/c2-seul-i161b-1219d | 2fc3c7d024 | 2026-12-19T09:52 | COMPTE2 I130f : I161b rebasé sur ed033a29a9 — patch besoins/I161b/01 refait sur la Lage T4 (prop lage), ban |
| ESSAI | reprise/c2-seul-tafel-a06-1219 | ef91d0caab | 2026-12-19T09:57 | I148m C2 banc tafel-a06-6 : empreinte html de la base rafraîchie a287678b0023a179 → 70f5c506b33932fd — ba |
| ESSAI | reprise/c2-seul-lage-10-2-1219 | cef3340386 | 2026-12-19T09:57 | I150m §10.2 : banc lage-echt-10-2 réancré sur fix:lage_voll_c1_1219 (49c6f42301 V2-SELBST : total « nicht  |
| ESSAI | reprise/c2-seul-i161g-1219c | 0f28f93f8d | 2026-12-19T10:00 | Merge commit '22b7d070c6' into reprise/c2-seul-i161g-1219c |
| ESSAI | reprise/c2-seul-vsk-reste-1219 | af1365ef17 | 2026-12-19T10:00 | I163g VSK-RESTE : R59 niveaux 1–5 sur le chemin réel (Entscheidung anlegen → Vernetzung), 10/10 UTC+Berli |
| ESSAI | reprise/c2-seul-audit-fiches-1219 | ca6530bccf | 2026-12-19T10:01 | I148n C2 audit fiches : rapport docs/plan-1217/compte2/audit/FICHES-1219.md (72 clés de la tête : 4 manques  |
| ESSAI | reprise/c2-seul-vsk-a-1219 | 6868796b28 | 2026-12-19T10:05 | I150o : fusion COMPTE2 de la tête f6a860c6f8 dans vsk-a — fichenIndex régénéré par scripts/zwilling-fic |
| ESSAI | reprise/c2-seul-von-profil-1219 | 6eede1f7b6 | 2026-12-19T10:06 | I146e : remise (RELAIS-I146e) avant RECYCLE |
| ESSAI | reprise/c2-seul-sans-kopie-wache-1219 | b8a533f9ab | 2026-12-19T10:06 | I163h C2-SANS-KOPIE-WACHE : sans-kopie, echt-r25, prognose-echt, fristen-echt vérifiables sous wache (vi.mock |
| ESSAI | reprise/c2-plan-allumage-prod-1219 | 363aeba13e | 2026-12-19T10:07 | COMPTE2 I165b : PLAN-ALLUMAGE-PROD — 74 clés V2, ordre sécurité → dates → reste, état prod 5ad3b1a41 |
| ESSAI | reprise/c2-seul-rolldown-paie-1219 | 82a63e2866 | 2026-12-19T10:12 | I163i : patch greffon rolldown paie-hors-scene pour _chromium.js (BESOIN C1) + LISEZ-MOI ; prouvé sans-kopie  |
| ESSAI | reprise/c2-besoins-i160j-1219 | ec81f27bd9 | 2026-12-19T10:13 | COMPTE2 I160j : rappel PAIE 09:05Z — rejeu des 25 bancs sous paie-garde.wache.mjs ; 12 NON PROUVÉS sous wac |
| ESSAI | reprise/c2-seul-paie-name-i-1219 | 32300e1ecc | 2026-12-19T10:16 | COMPTE2 I160k : PAIE_NAME /i côté c2 — prognose-host-1219, fahrer-echt-r09 (patch I160j/02), scripts/c2-pa |
| ESSAI | reprise/c2-besoins-i166e-1219 | 7e18ee1794 | 2026-12-19T10:20 | C2 I166e : rappel paie 09:05Z — banc du chemin sans _rechte.js (copie _rechteLokal1219), bancs rejoués sous |
| ESSAI | reprise/c2-seul-garde-ausfuehrung-ma-1219 | ac3569d1d9 | 2026-12-19T10:22 | COMPTE2 I172 C2-GARDE-AUSFUEHRUNG-MA : garde serveur de l'écran Ausführung pour un MA — aucune fuite (4 RP |
| ESSAI | reprise/c2-seul-garde-hotes-1219 | 1e9880854d | 2026-12-19T10:22 | C2-GARDE-HOTES (I171) : rapport GARDE-HOTES.md |
| ESSAI | reprise/c2-seul-constats-repli-1219-d | 875a9075fe | 2026-12-19T10:24 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-constats-repli-1219-d |
| ESSAI | reprise/c2-seul-r25-r44-echt-1219b | 06ecfa6582 | 2026-12-19T10:26 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-r25-r44-echt-1219b |
| ESSAI | reprise/c2-prod-r0-controle-1219 | a32219d730 | 2026-12-19T10:27 | I150p : PROD-R0-CONTROLE — section prod 21309d3a82 (HOTFIX PLANSPIEL + 4 clés) : carte R0+R1 7/7 et banc ne |
| PROD | reprise/c2-tel-premium-1217 | ef08af7b43 | 2026-12-17T01:17 | C2 : note docs/plan-1217/C2.md et captures C2 (16, identiques à l'octet à la pose) — TEL-PREMIUM T1 --tp-l |
| PROD | reprise/c2-relecture-planspiel-1219 | 8d21596ce2 | 2026-12-18T23:54 | C2-RELECTURE-PLANSPIEL (F43) : relecture des intérieurs du Planspiel — 5 bugs confirmés par banc (it.fails |

## AUTRE — 145 branches (PROD 93, ESSAI 22, AUCUN 30)

| statut | branche | sha | dernier commit (UTC) | sujet |
|---|---|---|---|---|
| AUCUN | reprise/l-1215 | c78e47779d | 2026-12-15T07:34 | REPRISE-L ② 20261214121100 (cherry-pick de 826c183dc5, corps inchangés) : g6-inverse-gardes ligne 70 compl |
| AUCUN | reprise/tel-premium-t2-1215 | 16c6df195a | 2026-12-16T00:33 | T2 tel-premium : rapport PRÊT À FUSIONNER 40bd708c1d |
| AUCUN | reprise/telefon-premium-t2-1215 | 16c6df195a | 2026-12-16T00:33 | T2 tel-premium : rapport PRÊT À FUSIONNER 40bd708c1d |
| AUCUN | reprise/tel-premium-t3-1215 | 857a1ae4bb | 2026-12-16T00:35 | T3-LV : rapport — prêt à fusionner |
| AUCUN | reprise/telefon-premium-lv-1215 | 1f141b8929 | 2026-12-16T00:37 | T3-LV : rapport — SHA de la branche reconstruite, manifeste régénéré |
| AUCUN | reprise/tel-premium-t1-1215 | 8033465226 | 2026-12-16T00:43 | TEL-PREMIUM T1 : rapport — prêt à fusionner 604bcad792 |
| AUCUN | reprise/telefon-premium-t1-1215 | 8033465226 | 2026-12-16T00:43 | TEL-PREMIUM T1 : rapport — prêt à fusionner 604bcad792 |
| AUCUN | reprise/sync-autre-compte | 5cc2fc4817 | 2026-12-16T01:38 | SYNC : prod 2579066cd7 (tel-premium T1-T4, wochenplan, lv-huelle) |
| AUCUN | reprise/lecture-integrale-1216 | a68592c0bf | 2026-12-16T05:24 | lecture intégrale : registre obligatoire + contrôle (aucune ligne sautée) |
| AUCUN | reprise/fix-audits-1216 | f95b760a51 | 2026-12-16T05:30 | fix 1216 : missions des 5 correcteurs d'audit |
| AUCUN | reprise/fix-vitesse-2-1216 | b1f1d5748e | 2026-12-16T23:58 | stand 1216 : FIX-VITESSE-2 arrêté avant tout lot (rien fait, rien de partiel) |
| AUCUN | reprise/recup-historique-1217 | b2c1fb1b57 | 2026-12-17T00:29 | recup-historique 1217 · V2 T-B vague 2 (session_01XpNVG6FN8dxf1kr5VmNZZt, après 52cf193b35) : extraction bru |
| AUCUN | reprise/hotfix-mein-zwilling-1217 | 2a76e1a9ce | 2026-12-17T07:50 | HOTFIX Mein Zwilling : import signaleAn/meinZwillingSignale rendu (perdu à la fusion 14128992a7) — Referenc |
| AUCUN | reprise/c8-k5-tb-lohn-1217 | 9bccc1724d | 2026-12-17T12:55 | V2 : état de la fenêtre (passation) — 11:05 UTC |
| AUCUN | reprise/c8-k6-signale-katalog-1217 | 788825034c | 2026-12-17T12:58 | V2 : état — heure corrigée (11:58 UTC) |
| AUCUN | reprise/c25-hotfix-antraege-css-1217 | e6cc2de1ff | 2026-12-17T13:16 | état C 12:16Z |
| AUCUN | reprise/etude-v2-1-1218 | 71cf612f39 | 2026-12-18T16:33 | ETUDE-V2-1 : synthèse, ventilation exacte des non vérifiables |
| AUCUN | reprise/etude-v2-2-1218 | ea861c1ee8 | 2026-12-18T16:39 | ÉTUDE-V2-2 : couverture, totaux, 10 manques, liste de ce qui reste en lots |
| AUCUN | reprise/etude-v2-3-1218 | d52687b809 | 2026-12-18T16:52 | ETUDE-V2-3 : couverture complète — couches de la ville et gardes lues en entier ; A.6, D.8, D.9, E1, E5, F  |
| AUCUN | archive/planspiel-1219/wip-innen-1218 | 588540776c | 2026-12-18T22:33 | PLANSPIEL WIP branchement : règle .pl-innen avant le bloc DESIGN PREMIUM (design-1218 ⑤), « le Chef » dan |
| AUCUN | archive/planspiel-1219/wip-zeit-1218 | 3d8576c09f | 2026-12-18T22:43 | PLANSPIEL WIP ZEIT : Zeitregler du Leitstand pour la ville (hôte, barre, ville, lecture seule) — sans bancs |
| AUCUN | archive/planspiel-1219/wip-fil-1218 | 4f2d676692 | 2026-12-18T23:27 | PLANSPIEL WIP FIL E3 (local) : hôte du journal + tampon |
| AUCUN | archive/planspiel-1219/wip-montage-1218 | e35bc5718d | 2026-12-19T00:35 | PLANSPIEL WIP MONTAGES (local) : la feuille des tampons posée avec eux (clé AUS : la feuille de la couche d' |
| AUCUN | archive/planspiel-1219/wip-zeit2-1218 | e924bc35e6 | 2026-12-19T01:40 | PLANSPIEL WIP ZEIT (local) : fiche — « Nur lesen » dit par la ville (p4-blatt.js), aucun geste monté par  |
| AUCUN | archive/planspiel-1219/wip-ablauf-essai-1218 | f05135e948 | 2026-12-19T02:12 | PLANSPIEL WIP ③ (local) : le fil d'un Ablauf est « Stadt › <Ablauf> » — plus le quartier de repli de P |
| AUCUN | reprise/rollen-a35bis-1218 | d83bebe6a0 | 2026-12-19T02:36 | rollen A35-bis: audit12.js:62 MANUELL kein_recht ; LEITUNG_OBEN (4 Stellen) non classées, signalées à COORD |
| AUCUN | archive/planspiel-1219/montage-26e8a7dc57 | 26e8a7dc57 | 2026-12-19T02:44 | PLANSPIEL WIP ④ (local) : banc innen-browser ⑪ — captures de « Südtor » (RELEVES), en-tête ⑩ ⑪ |
| AUCUN | reprise/rollen-inventar-ps3-1219 | 2e7e0cf223 | 2026-12-19T03:16 | rollen-inventar (base planspiel3-sicht-ma 65dd1c8023) : 51 Stellen eingeordnet (30 kein_recht, 15 zuordnung, 6 |
| AUCUN | reprise/vitesse4-1218 | 0bf5ad77a2 | 2026-12-19T04:33 | banc messen.mjs : étape hover:<geste> (la souris sur le bouton avant le clic) — VITESSE 4 · 2 |
| AUCUN | archive/planspiel-1219/fenster-ed02f72820 | ed02f72820 | 2026-12-19T08:47 | HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · 2e hotfix : la marque AVANT planspielStarten (Planspie |
| ESSAI | reprise/c9-v2-1217 | d346e47ce4 | 2026-12-17T07:49 | REPRISE C8.6 : rapport C8 — lots 5, 5b, 6 ; les 43 rouges comparés à la pose 94828dd43d |
| ESSAI | reprise/audit-19-g-1218 | e7277e3c01 | 2026-12-18T23:15 | AUDIT §19 G1/G2/G4/G5 : banc de cohérence ARBITRAGE ⇔ code (aucun moteur recâblé) ; 3 pointeurs du gloss |
| ESSAI | reprise/audit-17-1218 | 2731ac02db | 2026-12-18T23:20 | AUDIT §17 : fiche concept-v2-pilot-1218 — ligne **Profil** en allemand (registre-recette-1218 E1-156) ; 8/8 |
| ESSAI | reprise/besoins-c2-1218 | af7f886ac3 | 2026-12-18T23:46 | Fusion DOSSIER c2-besoins-c1 065e192383 dans besoins-c2 : une seule branche besoins. Doublons : registre = B1  |
| ESSAI | reprise/vitesse3-1218 | 967427600f | 2026-12-19T00:31 | état V2-SELBST : VITESSE 3 vert sur pose m ; urgent selbst-zeit |
| ESSAI | reprise/start-rpc-1218 | b70495d079 | 2026-12-19T01:09 | START-RPC final : fix:nur_hauptprofil_1213 et sicherheit:krank_datum_1217 AN (vérifiées en prod par COORD)  |
| ESSAI | reprise/wochenplan-gleichzeitig-1218 | b688ca6796 | 2026-12-19T01:32 | R7-FIX : rueckbau.js (hotfix-wochenplan-1215 et ses 5 bancs voisins) retire aussi les 3 compléments R7-FIX d' |
| ESSAI | reprise/rollen-a35-1218 | bd80407ab4 | 2026-12-19T02:07 | A35 rollen-inventar (base reprise/pose-1218-n-essai e1a1bffb40) : 31 Stellen classées — tor 15, kein_recht  |
| ESSAI | reprise/zugang-c1-motif-1219 | d3cc25dafe | 2026-12-19T02:47 | zugang-c1-1219-chromium : son assembleur prend le motif MZ ?(url/raw/worker/inline)(&/$) (pdf.js par ?worker&u |
| ESSAI | reprise/rollen-rueck-1219 | 12efe52691 | 2026-12-19T03:08 | rollen : rueckRecht.js:13/:33 (RUECK_BUERO_PROFILE) → tor, recht = zwilling_buero_profile() copié mot pour  |
| ESSAI | reprise/rollen-a35ter-1219 | 4eba6d959b | 2026-12-19T03:13 | rollen A35-ter : audit12.js (après correctif GF I94) — LEITUNG_OBEN :39/:56/:60/:80/:84 empfaenger (GF imm |
| ESSAI | reprise/z1-farbe-regler-1219 | c769b68155 | 2026-12-19T04:22 | Z1 FARBE-R repris sur l'essai 5b7489ad20 (z1/farbe-regler-1213 d57cd0d68d) : zwilling:farbe_premium_1213 AUS  |
| ESSAI | reprise/zeit-audit13-widerspruch-1219 | 575491ec67 | 2026-12-19T04:23 | zeit-audit13-1219 : widerspruchLage.js (QUELLEN A42 #83, fix:quellen_widerspruch_1219 AUS) déclaré importeur |
| ESSAI | reprise/etat-cible-exklusiv-1219 | 51f82f823d | 2026-12-19T06:11 | ETAT-CIBLE : fix:exklusiv_ressource_1219 (lue par 20261219510000_exklusiv_ressource_a4, #170) |
| ESSAI | reprise/lage-null-banc-borne-1219 | 0f1fd1275f | 2026-12-19T06:20 | lage-null-1219 : contrôle de source borné aux seules lignes du lot lageNull (1 import, 2 usages derrière la |
| ESSAI | reprise/audit54-garde-1219 | 70d19e6f12 | 2026-12-19T07:51 | audit54 : le garde des appelants cherche l'import d'audit54Tor/audit54, pas le mot (pilot/plan.js 6ead50f9bf n |
| ESSAI | reprise/paie-garde-a54-faisable-1219 | e615768fb0 | 2026-12-19T08:42 | PAIE : recette.test R33 et rallumage R0 excluent PAIE_NAME AVANT toute lecture ; contre-épreuve fs espionné |
| ESSAI | reprise/paie-bancs-567-1219 | a2f856a71a | 2026-12-19T08:46 | PAIE (COORD 19.12) : bancs 5/6/7 — gedaechtnis/reinheit et lot6 ④ excluent la paie AVANT lecture (fs espio |
| ESSAI | reprise/rallumage-stabil-1219 | de468edd55 | 2026-12-19T09:01 | RALLUMAGE stable (B 19.12, 1/3 en Berlin) : text() redessine jusqu'au texte STABLE (≥6 tours, ≤60) ; la co |
| ESSAI | reprise/paie-bancs-c2-1219 | 6e0e867136 | 2026-12-19T09:06 | echt-r33-i160d rendu à l'essai (COORD 08:03 : corrigé par SELBST 69a486331e) — ce lot ne le touche plus |
| ESSAI | reprise/paie-bancs-c2b-1219 | 8fdffe5641 | 2026-12-19T09:08 | PAIE (COORD 19.12) : allumage-21 (PAIE_NAME avant lecture) et echt-r25-rechnungen (git grep :(exclude,icase) c |
| ESSAI | reprise/f4-fichen-attendu-1219 | a12fcaef1a | 2026-12-19T09:19 | f4-bearbeitet-gerade-fichen : attendu périmé depuis ec622489af (ternaire maAnlage, 2 <BearbeitetGerade art=m |
| PROD | reprise/train-1215 | d79d160223 | 2026-12-15T04:50 | banc correction 11 : le cockpit design avec la clé du module (tagesbericht:modul), comme dans l'app |
| PROD | reprise/k15-1215 | 98e19a50ad | 2026-12-15T04:52 | hotfix:ruhe_wochengrenze_1215 — captures Machbarkeit prüfen (AUS/AN, 390/1440, clair/sombre, Inter ; donné |
| PROD | reprise/k1014-1215 | 08de2a0641 | 2026-12-15T06:02 | REPRISE K10/14 : captures hotfix:hebel_beleg_1215 — clé AN, nouveaux mots (Ausführung nicht belegt) |
| PROD | reprise/v234-1215 | fa448bec33 | 2026-12-15T06:14 | Captures Reste 1 et R43 : Machbarkeit clé AN, clair et sombre, 390 et 1440 (rendu statique des composants ré |
| PROD | reprise/k713-1215 | 08af9dd11f | 2026-12-15T07:14 | captures k713 corrections 7 et 13 : Lage et Vorausblick, AN/AUS, 390/1440, clair/sombre |
| PROD | reprise/k15b-1215 | 6151c1d21f | 2026-12-15T07:23 | hotfix:ruhe_wochengrenze_1215 — suite Z-DST-01 : le créneau de « Diese Woche prüfen » (zeitfenster, paar |
| PROD | reprise/u-1215 | ccd547ac80 | 2026-12-15T07:23 | hotfix:entlasten_1215 — banc navigateur : le prénom inventé reposé deux fois (la semence du monde factice |
| PROD | reprise/k8912-1215 | 429a83a5f6 | 2026-12-15T07:37 | REPRISE K8/9/12 : captures hotfix:lesbar_1215 (R52 cadre, R54 Kraftstoff, R56 catalogue) — Lage, Leitstand-K |
| PROD | reprise/k8912b-1215 | a7490a2172 | 2026-12-15T08:52 | K8/9/12 (hotfix:lesbar_1215) : les trois clics « ausgefuehrt » restants n'écrivent plus rien sous la clé |
| PROD | reprise/z-1215 | a09bfb57f3 | 2026-12-15T08:53 | Z · monde W12 : X est bien planifié dimanche 27.12. 22:00–06:00 (la case était vide, aucun repos à juger |
| PROD | reprise/z2-1215 | 85e9d1a9c1 | 2026-12-15T09:05 | Z2 · captures hotfix:zahlen_1215 sur la tête k8912b : Kalender W8 (« 117 Tage überfällig · 16 heute noch |
| PROD | reprise/k713b-1215 | 8d2921335b | 2026-12-15T09:20 | captures k713b : Lage AN (un seul « zu prüfen », la base de chaque nombre), 390/1440, clair/sombre |
| PROD | reprise/z3-1215 | 4d3560f187 | 2026-12-15T09:25 | Z3 · captures hotfix:zahlen_1215 sur k713b : Lage (« 563,2 Stunden », goulot « unter dem Soll von „Durch |
| PROD | reprise/k8c-1215 | 2de138471b | 2026-12-15T10:08 | Captures K8c (E8) : Lage AN (lesbar) 390/1440 clair/sombre sur le monde W1L du registre Z ; Leitstand-Kette AN |
| PROD | reprise/z4-1215 | fbbaf09671 | 2026-12-15T10:13 | Z4 · captures hotfix:zahlen_1215 sur k8c — AN/AUS, 390/1440, clair/sombre |
| PROD | reprise/gutentag-1215 | 2cff4576a9 | 2026-12-15T11:00 | hotfix:guten_tag_1215 — captures de la Lage, prod d'aujourd'hui / clé AN (390, 1440, clair, sombre) et côt |
| PROD | reprise/gutentag2-1215 | 44cd4f079a | 2026-12-15T11:28 | hotfix:guten_tag_1215 v2 : captures 390/1440 clair/sombre, Mitarbeiter, côte à côte (relues) |
| PROD | reprise/rest-1215 | 616b16f090 | 2026-12-15T14:58 | REPRISE rest-1215 : hotfix:rest_1215, les restes des 15 corrections |
| PROD | reprise/einsatz-ruhig-1215 | 795d3c2758 | 2026-12-15T15:24 | hotfix:einsatz_ruhig_1215 : captures 1440/390 clair/sombre AUS et AN, côte à côte, mesures |
| PROD | reprise/gewohnheit-ruhig-1215 | 68cdb3a561 | 2026-12-15T16:32 | hotfix:gewohnheit_ruhig_1215 : captures 1440/390 clair/sombre AUS et AN, avant / après, mesures |
| PROD | reprise/chiffres-lage-1215 | f3fe7e7c19 | 2026-12-15T17:39 | hotfix:chiffres_lage_1215 — captures Chromium (390/1440, clair/sombre, AN/AUS) |
| PROD | reprise/chiffres-zwilling-1215 | 631be2532c | 2026-12-15T17:47 | hotfix:chiffres_zwilling_1215 — captures Z-11 et Z-12 (Chromium, 390 et 1440, clair et sombre, AN et AUS) |
| PROD | reprise/chiffres-ressourcen-1215 | c365df950c | 2026-12-15T17:49 | capture hotfix:chiffres_ressourcen_1215 R10 — LN-Postfach, clé AN, 1440 clair (monde inventé) |
| PROD | reprise/chiffres-einsatz-1215 | 9069477047 | 2026-12-15T17:50 | hotfix:chiffres_einsatz_1215 : captures de la carte Gewohnheit (gewohnheit_ruhig AN), 1440/390 clair, clé AUS |
| PROD | reprise/chiffres-regler-1215 | e2facaede9 | 2026-12-15T18:57 | hotfix:chiffres_regler_1215 — RegelkreisPremium écrit « Std. » sous la clé ; ordre des mondes PGlite |
| PROD | reprise/uhrzeit-1215 | 0fb2089048 | 2026-12-15T19:03 | hotfix:uhrzeit_lesen_1215 : captures 1440/390 clair, clé AUS et AN, côte à côte, mesures (données invent |
| PROD | reprise/chiffres-train-1215 | 6346443653 | 2026-12-15T19:36 | Bancs du train : égalité à l'octet seulement là où une seule clé complète le fichier |
| PROD | reprise/chiffres-regler-pose-1215 | 975a3c13f0 | 2026-12-15T20:04 | Merge chiffres-regler-1215 sur le train posé 6346443653 ; générés par script |
| PROD | reprise/lager-zuordnen-1215 | e0dabfe9da | 2026-12-15T20:39 | hotfix:lager_zuordnen_1215 : captures 1440/390 clair, clé AUS et AN (liste, recherche, confirmation, Plan-Nam |
| PROD | reprise/meine-schritte-v2-1215 | f3a5952189 | 2026-12-15T21:01 | hotfix:meine_schritte_v2_1215 : les 9 nicht_anwendbar à part, sans profil fixe (correction de la coordination |
| PROD | reprise/lager-pose-1215 | 8483d8f83e | 2026-12-15T21:03 | Merge remote-tracking branch 'origin/reprise/meine-schritte-v2-1215' into reprise/lager-pose-1215 |
| PROD | reprise/telefon-premium-t3-1215 | 043848e6de | 2026-12-16T00:27 | T3 tel-premium : rapport — prêt à fusionner |
| PROD | reprise/tel-premium-t4-1215 | 25329fc59c | 2026-12-16T00:39 | T4 tel-premium : rapport — build factice sans hôte de prod, frontières EinsatzRuhig/Wochenplan/planspiel v |
| PROD | reprise/telefon-premium-t4-1215 | 25329fc59c | 2026-12-16T00:39 | T4 tel-premium : rapport — build factice sans hôte de prod, frontières EinsatzRuhig/Wochenplan/planspiel v |
| PROD | reprise/telefon-premium-pose-1216 | 4af1db21b8 | 2026-12-16T00:41 | Merge remote-tracking branch 'origin/reprise/telefon-premium-t4-1215' into reprise/telefon-premium-pose-1216 |
| PROD | reprise/hotfix-wochenplan-1215 | 3753781a24 | 2026-12-16T00:53 | hotfix-wochenplan-1215 : RAPPORT (code d8e03c9e2f) |
| PROD | reprise/wochenplan-pose-1216 | 264e1b0900 | 2026-12-16T00:54 | Merge hotfix-wochenplan-1215 (3753781a24) sur tel-premium 4af1db21b8 ; générés par script |
| PROD | reprise/hotfix-lv-huelle-1216 | 7f393936dd | 2026-12-16T01:00 | hotfix:lv_huelle_gemessen_1215 — LV-Hülle : « nicht gemessen » au lieu d'un faux 0, « X von N gemessen  |
| PROD | reprise/lv-huelle-pose-1216 | 2579066cd7 | 2026-12-16T01:01 | Merge hotfix-lv-huelle-1216 (7f393936dd) sur wochenplan-pose 264e1b0900 ; générés par script |
| PROD | reprise/audit-jumeau-3-1216 | 786740b341 | 2026-12-16T05:27 | audit 1216 (3) : périmètre de lecture intégrale et outil de contrôle (registre à suivre) |
| PROD | reprise/audit-jumeau-4-1216 | b3d07a6387 | 2026-12-16T05:51 | audit 1216 · 4 : périmètre exact de la lecture intégrale (688 fichiers, 114 537 lignes ; paie exclue) |
| PROD | reprise/audit-jumeau-1-1216 | 180f5d85cc | 2026-12-16T05:53 | audit 1216 · 1 : lecture intégrale — registres partiels en cours (sauvegarde) |
| PROD | reprise/recup-audit-1-1216 | 180f5d85cc | 2026-12-16T05:53 | audit 1216 · 1 : lecture intégrale — registres partiels en cours (sauvegarde) |
| PROD | reprise/audit-jumeau-2-1216 | 4a412e9d75 | 2026-12-16T05:55 | audit 1216 (2) : lecture intégrale — découpage du périmètre en 12 lots et script de fusion du registre |
| PROD | reprise/recup-audit-2-1216 | 4a412e9d75 | 2026-12-16T05:55 | audit 1216 (2) : lecture intégrale — découpage du périmètre en 12 lots et script de fusion du registre |
| PROD | reprise/signale-1216 | fc8a24a170 | 2026-12-16T10:05 | SIGNALE lot 4 : mesure prod en lecture seule (agrégats) — Glocken 30 jours par profil avant/après simulé  |
| PROD | reprise/fix-vitesse-1216 | 356c29b22c | 2026-12-16T10:38 | Merge remote-tracking branch 'origin/reprise/planspiel-korrektur-1216' into reprise/pose-1216-a |
| PROD | reprise/adapt-jumeau-1216 | f66b94a739 | 2026-12-16T11:50 | ADAPT JUMEAU : registre et rapport (correctif signalPlan) |
| PROD | reprise/fix-serveur-1216 | ef3277b74f | 2026-12-16T11:56 | FIX-SERVEUR lot 5 : file:* dans app_state — diagnostic (148 Mo, 20,4 Mo de doublons, déduplication contourn |
| PROD | reprise/adapt-jumeau-2-1216 | 01a239bf66 | 2026-12-16T13:18 | ADAPT-JUMEAU-2 : lot 5 (reglerSimulation sans import, borne par verlauf.nr_max) ; migrations serveur 202612164 |
| PROD | reprise/fix-chiffres-1216 | 776333524e | 2026-12-16T13:21 | FIX-CHIFFRES 16.12 lot 10 : goulot du Leitstand premium = la règle de la source (hotfix:eine_quelle_1216, mod |
| PROD | reprise/fix-profils-1216 | 2dbb830839 | 2026-12-16T13:34 | fix-profils 1216 : lot 1 PARTIEL — clé fix:profile_sicht_1216 AUS (Regler, Vorausblick, Zu den Vorschlägen |
| PROD | reprise/c1-migrations-l-1217 | 546fbaa6cd | 2026-12-17T01:12 | C1 : listes de bancs à jour (vertretung, g6, a16, netz-motor-3 : 300000 et 400000–400200 de la pose, ajout  |
| PROD | reprise/c3-fix-vitesse-1217 | b329aa4cc5 | 2026-12-17T01:52 | C3 : FIX-VITESSE rejoué depuis recup-historique-1217 (points 3, 7, 8, 6), tout sous clé AUS — perf:vendor_ |
| PROD | reprise/c4-wahre-worte-1217 | 68ca6ae63c | 2026-12-17T04:04 | C4 : FIX-COHÉRENCE — lot 1 « mots vrais » rejoué depuis recup-historique-1217 (hotfix:wahre_worte_1216), |
| PROD | reprise/c2b-freigabe-1217 | 94f0495807 | 2026-12-17T04:12 | C2b · freigabe_vorab : la session Mitarbeiter se lit à son profil (drole/rolle « mitarbeiter »), plus à m |
| PROD | reprise/c10-audit-preuves-1217 | 39a4742993 | 2026-12-17T05:10 | C10 : preuves de lecture intégrale des audits 1–4, rapports versés |
| PROD | reprise/c11-constats-c10-1217 | 2f0e0c833e | 2026-12-17T05:27 | C11 : les trois constats de C10 — ① faux constat retiré (le lecteur pose text), ② garde grenze sans cha |
| PROD | reprise/c13-audit2-lecture-1217 | d9837ac8f6 | 2026-12-17T05:59 | C13 : audit 2 — les 81 fichiers restants lus en entier (+ TempoKarte.jsx et reglerPremium/modell.js relus ap |
| PROD | reprise/c6-fix-serveur-1217 | 89c92d9b32 | 2026-12-17T06:02 | C6 fix : regler-messung-1217 — le monde SANS_120800 écarte aussi 20261217200000 (qui refait regler_lesen su |
| PROD | reprise/c8-pose-d-1217 | 12190faef4 | 2026-12-17T08:19 | REPRISE C8 pose-d : 535 Abläufe / 18 ids longs — 400000 régénérée, 201000 aligne la prod, 200800 à 18  |
| PROD | reprise/c14-securite-1217 | 1e5606e920 | 2026-12-17T08:30 | C14 ② rejouable : 410100 sur une base qui porte l'ancienne version (staging, union des profils) — rename d |
| PROD | reprise/c17-manifest-1217 | 4614e658fd | 2026-12-17T09:03 | C17 : référence de production remise à jour, vergleich à 0 |
| PROD | reprise/c19-sperre-1217 | c37e2d6370 | 2026-12-17T09:33 | C19 : konto_gueltig_sperre suit toute table nouvelle (event trigger sous clé), référence prod à jour |
| PROD | reprise/c21-h4-1217 | f58652686a | 2026-12-17T10:39 | C21 : H4 ④ — le Planspiel n'atteint plus src/supabase.js (rpc injecté dans leser.js) |
| PROD | reprise/c8-katalog-waisen-1217 | 4379f8086a | 2026-12-17T10:51 | C8 K1 : orphelins du catalogue en prod — 201400 rattache les 12 renvois du plan au code puis retire les 66 l |
| PROD | reprise/c8-chiffres-ohne-paie-1217 | 4c5eb7ce01 | 2026-12-17T10:53 | C8 K3 : chiffres-einsatz-1215 ne lit plus AbwesenheitenView.jsx (paie) — même garantie par le nom dans git  |
| PROD | reprise/c22-gardes-1217 | cef7795ff9 | 2026-12-17T11:04 | C22 : les gardes 1215 et q9 vertes — fichiers intouchés rendus à l'octet, lignes repliées, polices au jet |
| PROD | reprise/c8-k2-verteilung-1217 | fb15653fe1 | 2026-12-17T11:07 | C8 K2 : distribution décidée — ln_freigabe_ohne_empfaenger à la Chefin (pas 4 LN-Versand), tagesbericht_e |
| PROD | reprise/c23-gardes-1217 | 2ec5962336 | 2026-12-17T11:16 | C23 ③ : design.klassen-existieren — la feuille mzw-* de MaZwilling.jsx lue comme les autres feuilles posé |
| PROD | reprise/c8-k4-tb-buero-1217 | 3e2ba4e058 | 2026-12-17T12:38 | C8 K4 : Lohn relancé pour son Tagesbericht (décision du 17.12) — seul signal de Lohn, rien de la paie |
| PROD | reprise/c8-k6h-signale-katalog-1217 | 2fbee8c452 | 2026-12-17T13:00 | V2 : état — 12:00 UTC, Lohn tranché (pose-1217-h), K6 sur pose-h |
| PROD | reprise/c8-k8-alt-weg-1217 | 24bcc854f2 | 2026-12-17T13:55 | C8 K8b : MA-App — chaque demande reliée à l'Ablauf actuel du catalogue (hotfix:alt_weg_1217) |
| PROD | reprise/sw-assets-1217 | 3b4e648957 | 2026-12-18T14:37 | sw : trois tests de la borne suivent MAX_ASSETS 400 (témoin 12 builds, 430 téléchargements) |
| PROD | reprise/c8-c5-machbarkeit-1217 | 62dcbbfeb2 | 2026-12-18T14:41 | C5 PRÊT : état de la fenêtre B |
| PROD | reprise/hotfix-einladung-1218 | 2916135e6f | 2026-12-18T16:05 | hotfix 18.12 invitation : réépingle AuthGate.jsx (3 lignes hors patch, même nombre de lignes) |
| PROD | reprise/c25-serveur-1218 | 94a0d97436 | 2026-12-18T19:23 | C25 : résultats (152 bancs UTC + Berlin, build 142/400, 0 hôte) |
| PROD | reprise/c27-material-gsmr-1218 | b69fa6c079 | 2026-12-18T20:20 | C27 : rapport (banc, essai staging, essais prod sans écriture) |
| PROD | reprise/rouge-prod-1218 | e462d18e52 | 2026-12-18T20:28 | ROUGE PROD 18.12 : 403 restants (zwilling_schutz_regler_lesen / zwilling_ablauf_stufen_lesen) des comptes MA n |
| PROD | reprise/vitesse-1218 | 1a31b16e24 | 2026-12-18T21:56 | VITESSE : lot 1 (relais du pont) retiré — mesuré sur trois séries, il déplace les octets sans gain net ; |
| PROD | reprise/katalog-l-1218 | bc08d40506 | 2026-12-18T22:04 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/katalog-l-1218 |
| PROD | reprise/fix-geld-sicht-1218 | 9d602cf4fd | 2026-12-18T22:18 | FIX 16.5 : hors GELD_PROFILE, aucun montant à aucune profondeur dans Vergleich/Krise/Josan (kosten, total…  |
| PROD | reprise/abwesenheit-maid-1218 | b2e3c6f6c2 | 2026-12-18T22:21 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/abwesenheit-maid-1218 |
| PROD | reprise/audit-16-1218 | 84d2f0eae9 | 2026-12-18T22:28 | AUDIT-16 : rapport §16.1-16.4, 16.6-16.8 (16.5 chez QUELLEN) ; B1-B2 sous concept:v2_audit16_1218 (AUS) ; ban |
| PROD | reprise/ausfuehrung-e-1218 | 5ad277f3c0 | 2026-12-18T22:47 | LOT E : la garde zeit.test.js (hôtes nommés qui importent v2) connaît l'hôte du Lot E — MeinZwillingD1.j |
| PROD | reprise/audit-19-1218 | 0b824e078d | 2026-12-18T22:49 | AUDIT §19 : rapport docs/plan-1217/audit/AUDIT-19.md (19.1 ↔ F7 cité, 19.2 glossaire 23/23 et 5 pointeurs  |
| PROD | reprise/klassen-nachtrag-1218 | 975579de5c | 2026-12-18T23:07 | KLASSEN-NACHTRAG 1218 : v2_signal_marken et zwilling_melde_puls = betrieb (migration 20261218531000, inverse s |
| PROD | reprise/styles-pin-1218 | 728bd2d8f4 | 2026-12-18T23:21 | styles-pin 1218 : src/styles.js revient à l'octet de 7eb635dc20 ; .ma-name-feld (voie C22) posée par MaNameF |
| PROD | reprise/hotfix-lookbehind-1218 | f2434b4a77 | 2026-12-19T00:09 | HOTFIX iOS < 16.4 : sicht.js NIE sans lookbehind (même verdict, banc d'égalité 3 900 chaînes) — le morce |
| PROD | reprise/hotfix-lookbehind-pose-1218 | 89ca6594d4 | 2026-12-19T00:10 | ROUGES chunk 18.12 : pose-cloud.sh reprend les assets des builds précédents (node scripts/deploy-alte-assets |
| PROD | reprise/hotfix-i165-1219 | a103c886b1 | 2026-12-19T08:43 | HOTFIX I165 (19.12) namenSicht : appStand qui lève / null → « nicht gelesen » (aucun id), jamais un plant |
| PROD | reprise/hotfix-namen-tafel-1219 | a103c886b1 | 2026-12-19T08:43 | HOTFIX I165 (19.12) namenSicht : appStand qui lève / null → « nicht gelesen » (aucun id), jamais un plant |
| PROD | reprise/hotfix-uuid-vide-1219 | cea3d43f3d | 2026-12-19T09:23 | HOTFIX UUID : aucun id visible, état lu ou non (clé existante fix:v2_namen_verdikt_1219 ; « eine Person »  |
