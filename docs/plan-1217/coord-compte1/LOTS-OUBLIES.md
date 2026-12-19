# LOTS OUBLIÉS : inventaire (19.12.2026, ~10:30Z, COORD compte 1)

Référence : prod **dbe9faca83** (PROD-SHA du bus) et essai pose n **b0d7d4449a**. Calcul avec git seulement : ancêtres, `git cherry` et comparaison des fichiers. Aucun fichier de paie n'est lu.

Une branche est « hors prod et hors essai » quand elle n'est l'ancêtre ni de l'une ni de l'autre. Elle reçoit alors une catégorie :
- **INTÉGRÉ autrement** : les mêmes commits (git cherry) ou le même contenu de fichiers sont déjà dans l'essai. Ce n'est pas un oubli.
- **REMPLACÉ par X** : une version plus récente du même lot existe (suffixe b, c, d…). Ce n'est pas un oubli, si X est posé.
- **EN COURS** : la branche a été modifiée après la reprise par le compte 2. Ce n'est pas un oubli.
- **ARCHIVE** : archive/planspiel-1219/*. D'après PLANSPIEL, leur contenu a été livré depuis.
- **REFUSÉ/ÉCARTÉ** : décision COORD écrite.
- **À VÉRIFIER** : aucun des cas ci-dessus. Ce sont **les oublis possibles**. Chaque ligne doit recevoir un verdict : à poser, remplacé par X, ou écarté avec la raison.

La colonne « fichiers ≠ essai » donne, sur les fichiers que la branche change (hors paie), combien diffèrent encore de l'essai. Si tous diffèrent, le contenu n'est sans doute pas arrivé. Si une partie seulement diffère, il a pu arriver en partie, ou avoir été réécrit depuis.

| catégorie | nombre |
|---|---|
| À VÉRIFIER (oubli possible) — COMPTE 1 | 63 |
| À VÉRIFIER (oubli possible) — COMPTE 2 | 172 |
| REMPLACÉ | 29 |
| EN COURS (compte 2, après la reprise) | 48 |
| INTÉGRÉ autrement | 38 |
| ARCHIVE (livré par ailleurs selon son auteur) | 8 |
| REFUSÉ/ÉCARTÉ | 2 |


## À VÉRIFIER (oubli possible) — COMPTE 1 — 63

| branche | sha | dernier commit | auteur | fichiers ≠ essai | sujet / verdict |
|---|---|---|---|---|---|
| b-garde-paie-k-1218 | a4703a3771 | 2026-12-18T19:46 | REPRISE | 1/1 | B : état (correctif gardes paie PRÊT) |
| b-serie-shard-1219 | e36663c9a3 | 2026-12-19T05:06 | REPRISE | 5/5 | série complète c55125635a : listes shard 1/2 (B) et 2/2 (RACCORD) + lanceur s16.sh |
| b53-auto-max-nachzug-1217 | edbfe25f8d | 2026-12-18T14:41 | REPRISE | 1/1 | État de la fenêtre B : réécrit proprement (LOT 53 et C5 livrés) **→ B LOT 53 : vérifier qu'il est livré (le fichier d'état dit « livrés »)** **→ B LOT 53 : vérifier qu'il est livré (le fichier d'état dit « livrés »)** |
| c-fichen-2-1219 | ceb89c8169 | 2026-12-19T02:41 | REPRISE | 6/6 | C c-fichen-2 : 6 fiches du compte 2 complétées (Empfehlung, Profil allemand, Rückweg app/base, Lohn/Projekte, valeurs |
| c-maquette-zeit-1219 | ab454ab2a9 | 2026-12-19T02:33 | REPRISE | 1/1 | C c2-maquette-zeit (b) : harnais _chromium.js — un import .json (hors node_modules) devient un module JS (même conten |
| c24-garde-f-1217 | f31ed7e7e4 | 2026-12-19T03:55 | REPRISE | 16/27 | état C 02:55Z |
| c25-hotfix-antraege-css-1217 | e6cc2de1ff | 2026-12-17T13:16 | REPRISE | 1/1 | état C 12:16Z |
| c8-k5-tb-lohn-1217 | 9bccc1724d | 2026-12-17T12:55 | REPRISE | 12/17 | V2 : état de la fenêtre (passation) — 11:05 UTC |
| c8-k6-signale-katalog-1217 | 788825034c | 2026-12-17T12:58 | REPRISE | 15/21 | V2 : état — heure corrigée (11:58 UTC) |
| c8-k7-trous-1217 | ac83da2c3f | 2026-12-18T16:32 | REPRISE | 5/5 | état V2 15:32 UTC |
| dossier-d3-chromium-1219 | 2f0e5ecf3c | 2026-12-19T06:33 | REPRISE | 1/1 | D3 (DOSSIER) : mz-1218-chromium assemble par einSkript (_chromium.js) |
| dossier-rouges-n2-1219 | 4e967f9385 | 2026-12-19T06:51 | REPRISE | 5/9 | zwilling-suite-1218-chromium : la scène charge FaulerBildschirm.jsx (déposant de faul, kern/appTor A61) comme l'app � |
| etude-v2-1-1218 | 71cf612f39 | 2026-12-18T16:33 | ETUDE-V2-1 | 34/34 | ETUDE-V2-1 : synthèse, ventilation exacte des non vérifiables **→ docs des études (déjà copiées dans coord-compte1/controle/) : à poser comme doc ou à écarter** **→ docs des études (déjà copiées dans coord-compte1/controle/)** |
| etude-v2-2-1218 | ea861c1ee8 | 2026-12-18T16:39 | ETUDE-V2-2 | 34/34 | ÉTUDE-V2-2 : couverture, totaux, 10 manques, liste de ce qui reste en lots **→ docs des études (déjà copiées dans coord-compte1/controle/)** **→ docs des études (déjà copiées dans coord-compte1/controle/)** |
| etude-v2-3-1218 | d52687b809 | 2026-12-18T16:52 | ETUDE-V2-3 | 34/34 | ETUDE-V2-3 : couverture complète — couches de la ville et gardes lues en entier ; A.6, D.8, D.9, E1, E5, F corrigés **→ docs des études (déjà copiées dans coord-compte1/controle/)** **→ docs des études (déjà copiées dans coord-compte1/controle/)** |
| l-1215 | c78e47779d | 2026-12-15T07:34 | REPRISE | 7/22 | REPRISE-L ② 20261214121100 (cherry-pick de 826c183dc5, corps inchangés) : g6-inverse-gardes ligne 70 complétée, SAN |
| mz-audit-noms-1219-v1 | 78075cd048 | 2026-12-19T06:35 | REPRISE | 1/1 | AUDIT-NOMS : « Du » du MA et akteur.maId — sans objet (aucune surface MA ne passe par ce chemin, sonde avec/sans maI |
| mz-faux-verts-1219 | 1dab563b81 | 2026-12-19T08:05 | REPRISE | 2/2 | Audit faux verts (ordre COORD, base essai 1872d2782d) : sonde Chromium 18 écrans V2 × 3 profils × 2 largeurs × 5 ét **→ audit (sonde) : relevé, pas de code à poser a priori** **→ audit (sonde) : relevé, pas de code à poser a priori** |
| mz-kette-bestaetigt-1219 | b4614f2e9c | 2026-12-19T08:21 | REPRISE | 2/2 | F1 côté prod (ordre COORD) : NON — boot-bank + app 1ec2cda549 + carte prod + Chromium, Zusagen retardées (toutes : **→ verdict F1 « NON » (relevé), rien à poser a priori** **→ verdict F1 « NON » (relevé), rien à poser a priori** |
| mz-schnell-1218 | 0d63f6b580 | 2026-12-19T01:56 | REPRISE | 19/28 | VITESSE 4 · MZ (perf:mz_schnell_1218, AUS octet) : la lecture tagesbericht_mein_zwilling_lesen en vol est partagée (é **→ ⚠ perf:mz_schnell_1218 (Mein Zwilling plus rapide) : à POSER, c'est lié à l'ordre « Zwilling ultra rapide »** **→ ⚠ perf:mz_schnell_1218 (Mein Zwilling plus rapide) : à POSER, lié à l'ordre « Zwilling ultra rapide »** |
| p-planspiel-ouverture-1219 | 6604788142 | 2026-12-19T07:06 | REPRISE | 10/10 | perf:planspiel_ouverture_1219 (AUS) — la ville SVG affichée avant l'image de toute la ville : cacheBauen reporté apr **→ CADUQUE (P) : remplacé par p-planspiel-ouverture-2-1219 0a9b80f319** **→ CADUQUE (P) : remplacé par p-planspiel-ouverture-2-1219 0a9b80f319** |
| planspiel-keine-fakezahlen-1219 | 831948eac6 | 2026-12-19T07:00 | PLANSPIEL | 11/11 | HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · banc sur la carte de prod + « 0 erfunden/Kopie » **→ probablement intégré au HOTFIX PLANSPIEL 21309d3a82 (en prod), à confirmer** **→ probablement intégré au HOTFIX PLANSPIEL 21309d3a82 (en prod), à confirmer** |
| planspiel-korrektur-1216 | de39631b80 | 2026-12-17T02:24 | REPRISE | 8/11 | stand 17.12 : SESSION A — A5 posé (10b1daca95), bancs UTC et Berlin 39/39, build 139, O11 AUS vert |
| planspiel-live-1218 | 5e22ba214a | 2026-12-18T18:32 | REPRISE | 23/23 | état V2 17:32 UTC |
| planspiel-maquette-1215 | b9ff2007fb | 2026-12-16T01:03 | Claude | 94/121 | planspiel 1215 : O11 — nettoyage synchrone des textes et étiquettes sans chevauchement dans l'app |
| planspiel-vorladen-2-1219 | 20cf838212 | 2026-12-19T04:42 | REPRISE | 1/1 | rollen-inventar : codeVorladen1219.js:39 BUERO_PROFILE.includes(profil() classée « tor » (zwilling_buero_profile, le  |
| planspiel2-hotfix-final-1219 | 0fb6eacd32 | 2026-12-19T07:47 | REPRISE | 308/340 | banc hotfix-final : clé fix:planspiel_keine_fakezahlen_1219 AN par défaut ; « (erfunden) » dans un intérieur = ROUG **→ probablement intégré au HOTFIX PLANSPIEL 21309d3a82 (39289e771c), à confirmer** **→ probablement intégré au HOTFIX PLANSPIEL 21309d3a82 (39289e771c), à confirmer** |
| planspiel2-innen-visuel-1219 | f8c2e03643 | 2026-12-19T09:58 | REPRISE | 2/2 | PLANSPIEL-2 VERDICTS-CLES : relevé CSS des intérieurs AN/AUS (MD seulement, relevés bruts hors dépôt) **→ MD seul (VERDICTS) : à poser comme doc ou à écarter** **→ MD seul (VERDICTS) : à poser comme doc ou à écarter** |
| planspiel3-cles-1219 | e40f0a9e05 | 2026-12-19T08:07 | REPRISE | 267/277 | PLANSPIEL-3 §B pupitre (COORD 06:25 ouvre Pupitre.jsx l.151/161) : « Abläufe am Maximum » et onglets de Bereich — **→ REMPLACÉ par planspiel3-cles-essai-2-1219 (PLANSPIEL-3)** **→ REMPLACÉ par planspiel3-cles-essai-2-1219 (PLANSPIEL-3)** |
| planspiel3-cles-essai-1219 | 82b50fed20 | 2026-12-19T08:13 | REPRISE | 6/17 | PLANSPIEL-3 : reprise/planspiel3-cles-1219 (VISUEL 1219 + A62 + §B jumeau_live + Pupitre « nicht gemessen ») portée **→ REMPLACÉ par planspiel3-cles-essai-2-1219 (PLANSPIEL-3)** **→ REMPLACÉ par planspiel3-cles-essai-2-1219 (PLANSPIEL-3)** |
| pose-m-rollen-1218 | c7874cccb6 | 2026-12-19T00:40 | REPRISE | 3/3 | pose m · rollen-inventar ① : 40 stellen des intérieurs du Planspiel rangées (filtres d'affichage derrière planspie |
| pose-m-rollen-mz-1218 | 45481e7282 | 2026-12-19T00:32 | REPRISE | 1/1 | rollen-inventar : V2-MZ modell.js VOLLER_BLICK ×2 eingeordnet (kein_recht, Anzeige-Filter) — pose m |
| quellen-null-2-1218 | fcea52f8a2 | 2026-12-18T23:59 | REPRISE | 3/3 | QUELLEN audit null 2 : écrans du jumeau et pupitre (2 720 rendus, 5 constats, 2 propriétaires) ; script paramétrable  |
| quellen-r2-kreuz-1219 | f489f5e9f1 | 2026-12-19T09:07 | REPRISE | 22/26 | QUELLEN (19.12) banc r2-kreuz : croisement « rien d'inventé » V2 R2 dans Chromium — carte R2 de V2 intégrée, 5 pr |
| quellen-r35-cron-1219 | 5c2e60654f | 2026-12-19T06:36 | REPRISE | 1/1 | M13 R35 : banc PGlite — jobs pg_cron V2 rejoués sans aucun client, échéance passée ; clés AUS = indisponibilité  |
| quellen-reponses-1219 | d2bbaef3e3 | 2026-12-19T04:09 | REPRISE | 91/108 | REPONSES (QUELLEN) : patch 01-paie-code-casse REFUSÉ (couverture réduite) + variante à chemins exacts ; info A61 pilo |
| recup-historique-1217 | b2c1fb1b57 | 2026-12-17T00:29 | REPRISE | 57/57 | recup-historique 1217 · V2 T-B vague 2 (session_01XpNVG6FN8dxf1kr5VmNZZt, après 52cf193b35) : extraction brute (action |
| rollen-a35bis-1218 | d83bebe6a0 | 2026-12-19T02:36 | REPRISE | 1/1 | rollen A35-bis: audit12.js:62 MANUELL kein_recht ; LEITUNG_OBEN (4 Stellen) non classées, signalées à COORD (Arbeitsu |
| rollen-inventar-ps3-1219 | 2e7e0cf223 | 2026-12-19T03:16 | REPRISE | 1/1 | rollen-inventar (base planspiel3-sicht-ma 65dd1c8023) : 51 Stellen eingeordnet (30 kein_recht, 15 zuordnung, 6 Anzeige-T |
| rouges-planspiel-null-hotfix-1219 | e07bc4deec | 2026-12-19T06:39 | REPRISE | 6/10 | HOTFIX Planspiel P1 fix:planspiel_laufend_null_1219 (AUS) sur prod 0cfa530676 + fix:planspiel_null_1218 (cherry-pick 667 **→ probablement intégré au HOTFIX PLANSPIEL 21309d3a82 (4ce58c5a4b ROUGES), à confirmer** **→ probablement intégré au HOTFIX PLANSPIEL 21309d3a82 (4ce58c5a4b ROUGES), à confirmer** |
| rouges-probe-fest-1219 | 76c580d24f | 2026-12-19T06:50 | REPRISE | 6/6 | ROUGES ④ fix:planspiel_probe_fest_1219 (AUS) : app-pruefung « chaque ligne réglable : Probe » — 4 lignes netz.sig **→ probablement intégré au HOTFIX PLANSPIEL (probe_fest AN en prod), à confirmer** **→ probablement intégré au HOTFIX PLANSPIEL (probe_fest AN en prod), à confirmer** |
| selbst-audit12-garde-1219 | 810169697e | 2026-12-19T05:23 | REPRISE | 1/1 | état V2-SELBST : garde audit12 |
| selbst-d1-recht-1219 | a295d2a157 | 2026-12-19T06:02 | REPRISE | 9/9 | AUDIT-SELBST D1 : 20261219630000 — droit nommé sonder.zwilling_selbst_einstellen (chefin + master, 1:1) ; clé serveu **→ ⚠ contient la MIGRATION 20261219630000 : vérifier qu'elle est dans POSE-N-PLAN** **→ ⚠ contient la MIGRATION 20261219630000 : vérifier qu'elle est dans POSE-N-PLAN** |
| selbst-d2-stopp-deckel-1219 | d9b3d27627 | 2026-12-19T06:20 | REPRISE | 15/15 | état V2-SELBST : D1–D5 **→ ⚠ lot D1–D5 de SELBST : vérifier qu'il est dans l'essai** **→ ⚠ lot D1–D5 de SELBST : vérifier qu'il est dans l'essai** |
| selbst-d4-eigene-1219 | 6dc5a6266f | 2026-12-19T06:08 | REPRISE | 9/9 | AUDIT-SELBST D4 : 20261219640000 — lignes « eigene » suivent leur Bereich puis le global (clé serveur fix:selbst_ei **→ ⚠ contient la MIGRATION 20261219640000 : vérifier qu'elle est dans POSE-N-PLAN** **→ ⚠ contient la MIGRATION 20261219640000 : vérifier qu'elle est dans POSE-N-PLAN** |
| selbst-vertretung-ende-a56-1219 | 1d469e04d3 | 2026-12-19T05:16 | REPRISE | 1/1 | état V2-SELBST : A56 n°29 |
| tel-premium-t1-1215 | 8033465226 | 2026-12-16T00:43 | REPRISE | 1/2 | TEL-PREMIUM T1 : rapport — prêt à fusionner 604bcad792 **→ lot 15.12 « prêt à fusionner » : vérifier si le doublon telefon-premium-* l'a remplacé** **→ lot 15.12 : ⚠ à vérifier (doublon telefon-premium-* ?)** |
| tel-premium-t2-1215 | 16c6df195a | 2026-12-16T00:33 | REPRISE | 1/8 | T2 tel-premium : rapport PRÊT À FUSIONNER 40bd708c1d **→ lot 15.12 : ⚠ à vérifier** **→ lot 15.12 : ⚠ à vérifier** |
| tel-premium-t3-1215 | 857a1ae4bb | 2026-12-16T00:35 | REPRISE | 6/6 | T3-LV : rapport — prêt à fusionner **→ lot 15.12 : ⚠ à vérifier** **→ lot 15.12 : ⚠ à vérifier** |
| telefon-premium-lv-1215 | 1f141b8929 | 2026-12-16T00:37 | REPRISE | 7/7 | T3-LV : rapport — SHA de la branche reconstruite, manifeste régénéré **→ lot 15.12 LV : ⚠ à vérifier** **→ lot 15.12 LV : ⚠ à vérifier** |
| telefon-premium-t1-1215 | 8033465226 | 2026-12-16T00:43 | REPRISE | 1/2 | TEL-PREMIUM T1 : rapport — prêt à fusionner 604bcad792 **→ lot 15.12 « prêt à fusionner » : ⚠ à vérifier** **→ lot 15.12 « prêt à fusionner » : ⚠ à vérifier** |
| telefon-premium-t2-1215 | 16c6df195a | 2026-12-16T00:33 | REPRISE | 1/8 | T2 tel-premium : rapport PRÊT À FUSIONNER 40bd708c1d **→ lot 15.12 : ⚠ à vérifier** **→ lot 15.12 : ⚠ à vérifier** |
| terrain-app-reelle-1218 | 9d80f12be3 | 2026-12-19T01:50 | REPRISE | 10/10 | pose m : app réelle Verwaltung (Konten + Personalakte) — build factice servi + double r33, 390/1280, pose m et prod v |
| terrain-aus-octet-banc-f17-1219 | b6e9605869 | 2026-12-19T08:10 | REPRISE | 1/1 | TERRAIN · aus-octet 4/19 (voie 2, banc seul) : l'écart nommé par c2-aus-octet-global PROD_ABWEICHUNGEN (F12/F17 2 rè |
| terrain-namen-1219 | fcff095a6b | 2026-12-19T03:04 | REPRISE | 12/12 | NAMEN : preuve en app réelle (build factice servi + double r33, clés prod + Planspiel/terrain/A25) — 15 BUERO (role_ |
| v2-einstellung-1218 | 1d5cce59b4 | 2026-12-18T21:48 | REPRISE | 20/20 | EINSTELLUNG 1218 : les 5 émetteurs ramenés à leur job réel (waechter-uhr, netz-vorschlaege ; enquête V2-TERRAIN f36 **→ ⚠ EINSTELLUNG : les 5 émetteurs ramenés à leur vrai job, à vérifier** **→ ⚠ EINSTELLUNG : les 5 émetteurs ramenés à leur vrai job, à vérifier** |
| v2-mz-d1-1218 | 04a67f68d9 | 2026-12-18T20:55 | REPRISE | 2/2 | Merge remote-tracking branch 'origin/reprise/v2-d2-banc-1218' into reprise/v2-mz-d1-1218 |
| v2-raccord-l6-1218 | ee056bbba6 | 2026-12-18T15:32 | REPRISE | 9/9 | V2-RACCORD LOT 6 : convergence 16.1-16.2/16.7 — un calcul mémorisé (lauf) pour écrans, Meine Signale et Josan, enve **→ ⚠ V2-RACCORD LOT 6 (calcul mémorisé) : à vérifier, oubli probable** **→ ⚠ V2-RACCORD LOT 6 (calcul mémorisé) : oubli probable** |
| v2-raccord-l7-1218 | b4d6821fb0 | 2026-12-18T15:44 | REPRISE | 28/29 | V2-RACCORD LOT 7 : 16.4 — calcul par étapes à l'écran (progression, Abbrechen/Weiter), mesure p50/p95 générée, b **→ ⚠ V2-RACCORD LOT 7 (calcul par étapes, Abbrechen) : à vérifier, oubli probable** **→ ⚠ V2-RACCORD LOT 7 (calcul par étapes, Abbrechen) : oubli probable** |
| v2-raccord-ma-recette-1218 | 70b925367d | 2026-12-18T21:48 | REPRISE | 4/4 | état V2-RACCORD : recette staging MA PRÊT |
| v2-visuel-1219 | 0d782d31c9 | 2026-12-19T09:30 | REPRISE | 2/2 | visuel V2 : détecteurs « CSS sichtbar » et « Kennung v2· » ; contexte élargi (VISUEL_KONTEXT) ; avertissement : s **→ outil de banc V2 (détecteurs) : à poser avec les bancs ou à écarter** **→ outil de banc V2 (détecteurs) : à poser avec les bancs ou à écarter** |
| v2-warum-1218 | 16b3b8ec31 | 2026-12-18T19:02 | REPRISE | 22/22 | état V2 18:02 UTC |
| vitesse4-1218 | 0bf5ad77a2 | 2026-12-19T04:33 | REPRISE | 21/22 | banc messen.mjs : étape hover:<geste> (la souris sur le bouton avant le clic) — VITESSE 4 · 2 **→ outil de mesure de vitesse (banc messen.mjs) : à poser avec les outils** **→ outil de mesure de vitesse (messen.mjs) : à poser avec les outils** |

## À VÉRIFIER (oubli possible) — COMPTE 2 — 172

| branche | sha | dernier commit | auteur | fichiers ≠ essai | sujet / verdict |
|---|---|---|---|---|---|
| c2-403-c2-1219 | 7d1e2cfca2 | 2026-12-19T00:23 | COMPTE2 | 70/135 | F50 : contre-épreuve --branche n-essai --gegen pose m (même conclusion) |
| c2-403-relance-n2-1219 | 258c99bea4 | 2026-12-19T02:20 | COMPTE2 | 192/500 | C2-403-RELANCE-N2 (I73) : scan 403 pose n e1a1bffb40 contre 2dabda9b7e — 4 nouveaux refus (compte 1, latents) ; outil  |
| c2-a-ids-1219 | e8cab19fcc | 2026-12-19T02:27 | COMPTE2 | 91/108 | C2-A-IDS (I74) : A1–A34 + A37 de CORRECTIONS-AUDIT recherchés par script dans les 146 têtes c2 — 6 OUI, 6 PARTIEL, |
| c2-a-partiels-1219 | 3d62f89aca | 2026-12-19T02:38 | COMPTE2 | 12/12 | C2-A-PARTIELS (I81) : A28 — g7_vorpruefung / k1_zweiter dans ALLUMAGE-POSE-N-C2 (après dossier_1218, ordre de C fait  |
| c2-abwaegung-rang-1219 | 77bbaba382 | 2026-12-18T23:47 | COMPTE2 | 119/231 | C2-ABWAEGUNG-RANG (I19) : concept 8.2 — un seul ordre (rang82) pour la pesée et le rang affiché, clé concept:v2_abw |
| c2-allumage-n-final-1219 | 5cba9945ed | 2026-12-19T03:26 | COMPTE2 | 13/13 | C2-ALLUMAGE-N-FINAL (I93-ter) : I100 arrêté → condition n° 51/52 et globale = « correctif C1 RACCORD (zweiterStand |
| c2-allumage-ordre-1219 | a1276853ce | 2026-12-19T00:03 | COMPTE2 | 5/5 | C2-ALLUMAGE-ORDRE (F47) : scripts/c2-allumage/pruefen.mjs contrôle l'ordre d'allumage (a–g) ; rapport docs/plan-1217/ |
| c2-allumage-pose-n-1219 | 4131c4860a | 2026-12-19T00:50 | COMPTE2 | 10/10 | C2-ALLUMAGE-POSE-N (I39) : ordre d'allumage des clés c2 après la pose n, prouvé par pruefen.mjs --pose=n |
| c2-annexe-profils-1219 | c225985c2e | 2026-12-19T03:48 | COMPTE2 | 24/24 | C2-PROFILS-C (I110) : les (C) d'I75 — lecteurs morts (45/49 vivants, défaut de sonde), lues nulle part (12), sans cl� |
| c2-audit-10-4-1219 | 4ba33dd918 | 2026-12-19T00:14 | COMPTE2 | 8/16 | C2-AUDIT-10-4-SUITE (I28) : 4 remarques de la COORDINATION 1 (REPONSES 18.12 23:00) — R1 HeuteZuerst ne garde que l'ob |
| c2-audit-final-reste-1219 | eb48733dba | 2026-12-19T03:29 | COMPTE2 | 6/10 | I99 AUDIT-FINAL-RESTE : état des lieux de AUDIT-FINAL-V2-12-20 sur la pose n f07082ce10 (228 lignes) |
| c2-audit-reste-1219 | 6fc8265c8a | 2026-12-18T23:20 | COMPTE2 | 6/11 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit_reste_121 |
| c2-audit-revue-1219 | 3d5b0e770f | 2026-12-19T01:12 | COMPTE2 | 184/448 | C2-AUDIT-REVUE (I47) : 2e passe de l'audit profond sur c2-integration — 407 « ok » contrôlés (272 relus), 6 tombé |
| c2-aus-octet-global-1219-tete3 | aa9eac507e | 2026-12-19T07:48 | COMPTE2 | 4/5 | C2-AUS-OCTET-TETE (I148d/I148e) : garde c2 durcie, Lage voll sur echte_daten, référence reproductible |
| c2-b21-1219 | a323c31add | 2026-12-19T07:39 | COMPTE2 | 2/2 | I150h : B-21.md — les 21 verdicts §B (18 ALLUMER, 1 DÉJÀ AN, 2 BLEIBEN AUS : fristen_fragil, events_factures), 79 b |
| c2-banc-croise-1219 | 43cd2fc7c9 | 2026-12-19T00:51 | COMPTE2 | 185/452 | V2 C2-BANC-CROISE (I37b) : aiguillage hausSchalter.js → zielSucheKreuz quand concept:v2_banc_croise_1219 est « an »  |
| c2-bancs-paie-coupe-1219 | 0124fb722e | 2026-12-19T01:50 | COMPTE2 | 191/473 | C2-BANCS-PAIE-COUPE (I63) : parcours-concept coupé de la paie (+garde, 4 mutations rouges), 39 bancs classés droits/st |
| c2-bancs-uniques-1219 | d6e8e83f61 | 2026-12-19T02:54 | COMPTE2 | 117/206 | C2-BANCS-UNIQUES (I90) : BANCS-UNIQUES.md (banc · A · B · retenue · pourquoi) |
| c2-besoins-1219 | 6416bc0060 | 2026-12-18T23:25 | COMPTE2 | 19/19 | C2-BESOINS (F28) : BESOINS.md + patches 13–16 (13/16 sans décalage de lignes), 14/14b montage Stammqualität |
| c2-besoins-audit-final-1219 | 1c7b0cad03 | 2026-12-19T04:19 | COMPTE2 | 11/11 | I139 NACH-TETE : besoins/nach-tete/01 (+ 540000 à NACH de vertretung-pglite), variante 01b après la chaîne I101-02 � |
| c2-besoins-i154f-1219 | 486d1bc59a | 2026-12-19T07:09 | COMPTE2 | 2/2 | I154f besoin C1 (garde de paie) : patch — scripts/zwilling-fichen-index.mjs ne lit plus les fiches lohn* ; entrées fi |
| c2-besoins-i154h-1219 | c3e6bf1711 | 2026-12-19T07:16 | COMPTE2 | 2/2 | I154h besoin C1 (garde de paie) : patch — scripts/messung-schalter-manifest.mjs ne lit plus la paie (src et fiches loh |
| c2-besoins-keine-paie-jsx-1219 | 9216dfda83 | 2026-12-19T05:14 | COMPTE2 | 4/7 | I135 · besoins/keine-paie-jsx/01 (patch C1) : hatRecht par lib/rechteKarte.js (lecteur pur posé par rechte.js), zweite |
| c2-besoins-nicht-lohn-1219 | 3961227111 | 2026-12-19T04:40 | COMPTE2 | 2/2 | I135 · besoins/paie-code-nicht-lohn/01 (patch C1) : /lohn/i gardé, 2 chemins exacts exclus (NICHT_LOHN), banc + contre |
| c2-besoins-rouges-tete-1219 | 2d2841c7e3 | 2026-12-19T03:55 | COMPTE2 | 3/3 | compte2 I126 : BESOIN COMPTE 1 rouges-tete — 01 lot6-konvergenz (appTor A61 #121 déclaré comme zeit.test + useC2Quel |
| c2-besoins-rouges-tete-3-1219 | 3c1249ada3 | 2026-12-19T06:39 | COMPTE2 | 3/3 | C2-ROUGES-TETE-3 (I141) : sur 05c243159a — patchs V2Krise/recette retirés (corrigés par C1 a0dfb4b1a2, 926377d969) ; |
| c2-besoins-rouges-tete-4-1219 | fb0bca13fe | 2026-12-19T05:46 | COMPTE2 | 12/12 | C2-ROUGES-TETE-4 (I150) : besoins/I150 — kern (a) porte A61 vers src/app-tor/ + (b) exemption nommée, pilot-profil r� |
| c2-bestaetigung-verantwortlich-1219 | ed3e45d052 | 2026-12-18T23:44 | COMPTE2 | 7/8 | F37 : patch du branchement KriseChronik pour la pose m (pose-1218-m, après P-B : la ligne useMemo a changé) |
| c2-bilan-getestet-1219 | a3ae32a77e | 2026-12-19T06:40 | COMPTE2 | 1/1 | I154b : fenêtres confirmées par COORD2 dans le tableau des lots, TOP 6 non couverts — docs seuls |
| c2-codiert-getestet-1219 | 51d65fb3bb | 2026-12-19T02:43 | COMPTE2 | 10/11 | C2-CODIERT-GETESTET (I77) : rapport (17 lots c2, 15 candidats getestet) + preuves --tests pour le registre (besoins/regi |
| c2-controle-pose-n-1219 | ef7fd5e623 | 2026-12-19T00:47 | COMPTE2 | 57/59 | C2-CONTROLE-POSE-N (I33) : mise à jour 00:50 — pose n de296ca9b4, integration 3fe2e0148c, rouges-base f7855771c0 : 7  |
| c2-ecran-choix-1219 | a12d5ca8f6 | 2026-12-19T01:20 | COMPTE2 | 7/7 | C2-FAISABLE-ROUGE (I51) : fiches — Rückweg de concept:v2_faisable_1219 (une porte, une exception nommée), dépendanc |
| c2-einmal-pur-1219 | fc5adecbc5 | 2026-12-19T01:44 | COMPTE2 | 192/471 | C2-EINMAL-PUR (I56) : einmal-1219 ne charge plus la paie (vi.mock de 3 maillons + garde registre), inventaire des 88 ban |
| c2-essai-m-sql-1219 | 7c7a71b4b7 | 2026-12-19T03:24 | COMPTE2 | 7/7 | C2-ESSAI-M-SQL : contre-épreuve 08m — 200000 seul suffit à 7-ereignis ⑥ (16/16) ; 506203 gardé pour l'ordre inver |
| c2-essai-n-plus-1219 | 830bb310fd | 2026-12-19T02:07 | COMPTE2 | 361/1336 | C2-ESSAI-N-PLUS (I45) reprise 2 : contrôles — zeit et architektur verts, 16 rouges (c2 15 / compte 1 1), keine-paie,  |
| c2-essai-n-plus-2-1219 | 5efb4134d7 | 2026-12-19T03:12 | COMPTE2 | 130/276 | C2-ESSAI-N-PLUS 2 : fiche zugang-c1 (union Rückweg), vérification build réel init_logic (app saine, banc cassé), rou |
| c2-essai-n-plus-3-1219 | 5314efe237 | 2026-12-19T03:58 | COMPTE2 | 140/275 | C2-ESSAI-N-PLUS 3 : build réel (init_logic absent de l'app), contrôles, rouges 21 → 18 |
| c2-f44-variante-l-1219 | cb26896356 | 2026-12-19T02:32 | COMPTE2 | 18/18 | C2-ESSAI-L-COMPLET (I71) : série pose l (04l, 05l, 07l, js-01, lg-01…05) d'un bloc sur f2434b4a77 — 0 conflit, cha� |
| c2-fiches-pose-n-1219 | b447f18723 | 2026-12-19T01:34 | COMPTE2 | 9/9 | C2-FICHES-POSE-N : PRÊT 2 — paie/projets exclus, contrôle de qualité des Rückweg |
| c2-fristen-fragil-1219 | a6f77b358c | 2026-12-19T00:05 | COMPTE2 | 7/14 | I22 (B) vertretung-pglite : liste NACH réparée (le « ] » final et les commentaires de fin de ligne) |
| c2-garde-cycles-1219 | 2befb5fa92 | 2026-12-19T03:43 | COMPTE2 | 3/5 | C2-SEUL-GARDE-CYCLES (I109) : LISEZ-MOI garde-cycles — base 88ae62f970, cause levée par le compte 1 (b19a244ce1), pat |
| c2-garde-hotes-1219 | 86f64c17fd | 2026-12-19T01:36 | COMPTE2 | 195/466 | C2-GARDE-HOTES (I57, consigne corrigée) : build factice avec TOUTES les VITE_SUPABASE_* à faux → 0 hôte réel exig� |
| c2-getestet-1219 | 2bd66f277b | 2026-12-18T22:52 | COMPTE2 | 9/22 | C2-GETESTET (F27) : critère getestet lu dans registre.mjs, simulation sur fusion c2-integration — aucun banc manquant |
| c2-int-audit-reste-1219 | bbb7ff732e | 2026-12-19T04:19 | COMPTE2 | 4/10 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit_reste_121 |
| c2-int-audit-reste-1219-49 | 5ac60c6b1b | 2026-12-19T05:12 | COMPTE2 | 3/10 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit_reste_121 |
| c2-int-audit-reste-1219-99 | c4de02cbb0 | 2026-12-19T05:04 | COMPTE2 | 3/10 | v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit_reste_121 |
| c2-int-banc-croise-b-1219-tete3 | 4b1c880a52 | 2026-12-19T07:04 | COMPTE2 | 1/1 | I150f (B) : c2-cles-2bis — l'inventaire des clés V2 ne compte que les fiches c2 concept/zwilling/fix (-1219) ; ma-sic |
| c2-int-ecran-choix-1219 | c9a22d4af1 | 2026-12-19T04:32 | COMPTE2 | 7/8 | C2-FAISABLE-ROUGE (I51) : fiches — Rückweg de concept:v2_faisable_1219 (une porte, une exception nommée), dépendanc |
| c2-int-fristen-fragil-1219b | 30497a3ea6 | 2026-12-19T04:53 | COMPTE2 | 4/10 | C2-INTEGRATION (I143) fristen-fragil : vertretung-pglite, liste NACH remise au dossier de la tête n (reprise de a6f77b3 |
| c2-int-maquette-1219 | aba8f1ac7f | 2026-12-19T04:14 | COMPTE2 | 1/1 | C2-FAISABLE-ROUGE (I51) : banc c2-maquette-choix — la scène allume aussi concept:v2_faisable_1219 (la carte 7.5 passe |
| c2-int-pilot-branche-1219 | b109e9b51e | 2026-12-19T04:37 | COMPTE2 | 6/8 | C2-PILOT-BRANCHE (F36 = audit §17 K2) : pilote 17.3/17.4 branché sur l'écran Pilot, en lecture, sous concept:v2_pilot |
| c2-int-pilot-liste-1219-tete | 1fbfee022b | 2026-12-19T06:10 | COMPTE2 | 3/3 | I149b PILOT-PHASES : recalage complet sur QUELLEN #220-final 57ba54048d — pilot_1218, population, audit54, buero_liste |
| c2-int-pilot-p3-1219 | 1bc4e599b6 | 2026-12-19T04:40 | COMPTE2 | 8/15 | C2-SENS-ESSAI-N (I67) : 4 conflits de sens de l'essai N-PLUS corrigés (pilot-p3 5e motif « nicht gemessen », pilot-12 |
| c2-int-pilot-p3-1219-99 | ba9fa3e098 | 2026-12-19T05:09 | COMPTE2 | 8/15 | C2-INT (I145) pilot-p3 sur la tête 99059646f0 : le banc remplit la porte A61 comme l'app |
| c2-int-pilot-plan-1219 | b271e51f76 | 2026-12-19T04:42 | COMPTE2 | 10/21 | C2-ROUGES-BASE (a) partiel : pilot/plan.js — concept:v2_liste_karte_1219 en phase Pilot (pilot-173-174 « saut » : 10 |
| c2-int-pilot-plan-1219-99 | 9d1bb88e56 | 2026-12-19T05:09 | COMPTE2 | 10/21 | C2-ROUGES-BASE (a) partiel : pilot/plan.js — concept:v2_liste_karte_1219 en phase Pilot (pilot-173-174 « saut » : 10 |
| c2-int-sens-essai-n-1219 | b6c797dfe7 | 2026-12-19T04:41 | COMPTE2 | 9/20 | C2-DEFAUTS-ESSAI-N (I72) : n°3 (4 clés au plan pilot) et n°4 (4 fiches c2 complétées) ; 2 patchs compte 1 (fiches p |
| c2-int-sens-essai-n-1219-99 | 7498401325 | 2026-12-19T05:09 | COMPTE2 | 9/20 | C2-DEFAUTS-ESSAI-N (I72) : n°3 (4 clés au plan pilot) et n°4 (4 fiches c2 complétées) ; 2 patchs compte 1 (fiches p |
| c2-int-signalplan-cles-1219-tete | a3ef1e25d1 | 2026-12-19T05:29 | COMPTE2 | 4/6 | C2-SIGNALPLAN-2BIS-TETE (I145b) : liste §2bis re-mesurée sur la tête 50e7fd7b83 — règle écrite, 59 clés, 3 en at |
| c2-int-solveur-reprise-1219 | ac84b42b1b | 2026-12-19T05:20 | COMPTE2 | 1/3 | C2-SOLVEUR-REPRISE (I52) : F1 solveur + F13 solveur-schnell + audit-revue fusionnés sur c2-integration |
| c2-int-zwei-tabs-c2-1219-99 | de15df8d26 | 2026-12-19T05:04 | COMPTE2 | 3/8 | C2-ZWEI-TABS-C2 (F44) : méthode deux onglets (recette-r7-1218) sur les écritures c2 — chat → événement (zwilling |
| c2-integration-1219 | 16d58517dd | 2026-12-19T02:29 | COMPTE2 | 191/501 | C2-INTEGRATION : final.mjs — raisons des 4 lots « à préciser » (décision COORDINATION 2 : 168-appelant remplacée |
| c2-inverse-reel-1219 | 221143c4ed | 2026-12-18T23:27 | COMPTE2 | 150/272 | C2-INVERSE-REEL (I9) : concept 8.1 + 8.5 sur le plan réel déjà lu — nuit la plus tendue proposée au mandat, clé c |
| c2-kontinuitaet-experte-1219 | 552a36ae5a | 2026-12-18T23:42 | COMPTE2 | 8/8 | Merge remote-tracking branch 'origin/reprise/pose-1218-m' into reprise/c2-kontinuitaet-experte-1219 |
| c2-langsam-c1-1219 | a585afb311 | 2026-12-19T00:30 | COMPTE2 | 5/5 | C2-LANGSAM-C1 : re-mesure sur pose m 99486d59bc (9/9 UTC + Berlin, écarts < 6 %), pose m d25b2dccd9 fusionnée (CSS seu |
| c2-langue-1219 | 6697356a37 | 2026-12-18T23:18 | COMPTE2 | 1/6 | C2-LANGUE (I10) : contrôle de langue des chaînes affichées + 2 corrections c2 |
| c2-langue-patches-1219 | d032535807 | 2026-12-19T00:32 | COMPTE2 | 6/6 | C2-LANGUE-PATCHES : 5 patchs prouvés sur pose-1218-m (modell, ausfuehren, tore, App.jsx + banc rueckbau), 14 fautes éc |
| c2-livraison-1219 | 6d358f42dd | 2026-12-18T23:34 | COMPTE2 | 3/3 | C2-LIVRAISON (I12) : c2-chat-ereignis seule = à NE PAS fusionner, prendre c2-relecture 9e4af07e67 |
| c2-lots-perdus-1219 | f3a584675a | 2026-12-19T01:50 | COMPTE2 | 85/102 | C2-LOTS-PERDUS-SCAN (I59) PRÊT 2 : 12 rapports d-R recopiés à l'octet (sha256 + blob identiques) ; zwilling-echt-1218 |
| c2-manifeste-v2-1219 | 2cbe0c2900 | 2026-12-19T00:34 | COMPTE2 | 4/4 | C2-MANIFESTE-V2 : rejeu sur pose-1218-m @d25b2dccd9 — patchs appliqués, manifeste exact, 22 bancs UTC + Berlin 44/44  |
| c2-maquette-1219 | e0241b4161 | 2026-12-19T01:23 | COMPTE2 | 1/1 | C2-FAISABLE-ROUGE (I51) : banc c2-maquette-choix — la scène allume aussi concept:v2_faisable_1219 (la carte 7.5 passe |
| c2-mutation-bancs-1219 | 09c96b00c3 | 2026-12-19T01:23 | COMPTE2 | 180/449 | C2-MUTATION-BANCS (I44) : 62 mutations, 17 faiblesses de 11 bancs c2 renforcées |
| c2-paie-jsx-1219 | 907ad3d40c | 2026-12-19T01:55 | COMPTE2 | 184/455 | C2-PAIE-JSX (I40) : PAIE-JSX.md §6, lignes d'import écrites « l. N » (fichiers d'autres têtes) — preuves-lignes-1 |
| c2-patch-bloquant-m-1219 | d1805cee7b | 2026-12-19T02:16 | COMPTE2 | 5/5 | C2-PATCH-BLOQUANT-M : LISEZ-MOI, bancs 03 complets (sicherheit 9/9 UTC et Berlin) + BESOIN COMPTE 1 |
| c2-patch-nurselbst-1219 | a69aaedfac | 2026-12-19T00:47 | COMPTE2 | 13/13 | C2-PATCH-NURSELBST : proposition pour PLANSPIEL-3 (le compte 1 décide) ; apply --check refait sur la nouvelle pose n es |
| c2-patchs-c1-defauts-1219 | 0800c4e915 | 2026-12-19T03:49 | COMPTE2 | 2/2 | C2-PATCHS-C1-PROUVES (I123) : besoins/defauts-c1 — patch 01 _paieCode.js prouvé (chiffres-einsatz 19/20 → 20/20), p |
| c2-patchs-en-chaine-1219 | d22dca66a7 | 2026-12-19T03:04 | COMPTE2 | 17/17 | C2-EN-CHAINE-N2 (I80) : chaîne rejouée sur la pose n @ e009364b97 — reste 3 patchs (A01, E-n2, 595600 commentaire),  |
| c2-patchs-en-chaine-m-1219 | 3ab7c0b25e | 2026-12-19T02:59 | COMPTE2 | 5/5 | C2-PATCHS-EN-CHAINE-M (I60) : rapport — 137 bancs sur pose m @271ee913e1 + chaîne (26 étapes), UTC et Berlin, tous a |
| c2-patchs-js-1219 | 9822f93cfb | 2026-12-19T00:57 | COMPTE2 | 16/16 | docs(c2-patchs-js): copies de bancs en .txt (vitest n'exclut pas docs/) |
| c2-patchs-langsam-1219 | 2afa5af7ce | 2026-12-19T03:07 | COMPTE2 | 49/49 | C2-PATCHS-LANGSAM (I41) : LISEZ-MOI complété — mesures « tout appliqué », bancs (54 fichiers UTC + Berlin, 0 roug |
| c2-patchs-pose-n-1219 | e038b136e6 | 2026-12-19T00:58 | COMPTE2 | 5/5 | C2-PATCHS-POSE-N (I38) : patchs prouvés pour le compte 1 — R2, R3, F50 |
| c2-patchs-sql-1219 | 9e19230f4c | 2026-12-19T00:59 | COMPTE2 | 10/10 | Merge branch 'reprise/pose-1218-m' of https://github.com/Wilyjames/josan-app into reprise/c2-patchs-sql-1219 |
| c2-petits-correctifs-1219 | b7684880d0 | 2026-12-19T00:12 | COMPTE2 | 73/133 | I22 (C) BESOIN COMPTE 1 : patch zielUebung.js → sucheFuer() (+ patch du banc ziel-haus-1219) |
| c2-pilot-branche-1219 | 00d2f3c3b2 | 2026-12-18T23:28 | COMPTE2 | 12/17 | C2-PILOT-BRANCHE (F36 = audit §17 K2) : pilote 17.3/17.4 branché sur l'écran Pilot, en lecture, sous concept:v2_pilot |
| c2-pilot-p3-1219 | cc7e048099 | 2026-12-18T23:59 | COMPTE2 | 71/131 | C2-PILOT-P3 (I21) : critère P3 du pilote (concept 17.3 l. 1336, 17.4) branché sur les verdicts réels de recette, sous |
| c2-pilot-validierung-1219 | e70ee156d4 | 2026-12-18T23:38 | COMPTE2 | 13/18 | C2-PILOT-VALIDIERUNG : interrompu, doublon de B K1 550000 (aucune migration livrée) |
| c2-preuves-lignes-1219 | 7e1f4c007c | 2026-12-19T01:34 | COMPTE2 | 190/463 | C2-PREUVES-LIGNES (I53) 2e passage : 8 références de plus recalées (AUDIT-00-01, 08, 13, 14-15, 18-20) ; balayage de  |
| c2-preuves-registre-n-1219 | 70aa71a330 | 2026-12-19T03:19 | COMPTE2 | 121/210 | C2-PREUVES-REGISTRE-N (I98) : preuves --tests mises à jour (68 bancs verts, 21 lots c2), rapport et registre à blanc |
| c2-prod-l-chaine-1219 | f6f35ce866 | 2026-12-19T01:34 | COMPTE2 | 2/2 | C2-PROD-L-CHAINE (I50) : 01, 04, 06, 04l, 05l prouvés ENSEMBLE sur la prod f2434b4a77 (60/60 verts UTC+Berlin), chaîne |
| c2-r10-503600-1219 | e5598fdc15 | 2026-12-19T00:57 | COMPTE2 | 68/141 | F55 C2-R10-503600 : redéfinition de profile/titel par 20261219503600 déclarée dans R10 (c) et dans g6 SANS_AUCH |
| c2-raccords-c1-1219 | 9c68d4e0bc | 2026-12-19T01:18 | COMPTE2 | 8/8 | C2-RACCORDS-C1 (I46) : 7 raccords du compte 1 pour la pose n, classés par clé (n° 4, 19, 21, 22, 27, 40, 45) — 3 ne |
| c2-rahmen-importeur-1219 | de3b7d3f55 | 2026-12-19T04:22 | COMPTE2 | 1/1 | C2-RAHMEN-IMPORTEUR (I133) : banc rahmen-audit08 rouge sur la tête pose n 940486de62 — « aucun importeur » faux dep |
| c2-recette-an-1219 | a256184cca | 2026-12-18T23:42 | Claude | 69/122 | Merge remote-tracking branch 'origin/reprise/c2-integration-1219' into reprise/c2-recette-an-1219 |
| c2-recette-n-plus-1219 | 2f906ad83d | 2026-12-19T04:46 | COMPTE2 | 201/282 | C2-RECETTE-N2 (I82) ④ : recette 49 étapes sur la tête nue pose-1218-n-essai 436faa2846 et avec audit12-gf + zugang-c |
| c2-recette-pose-n-1219 | 4985ee2517 | 2026-12-19T02:40 | COMPTE2 | 2/3 | C2-RECETTE-N2 (I82) ①: R1 corrigé, sa ligne retirée de BEKANNT |
| c2-relecture-c1-pose-l-1219 | 5bc46b40ed | 2026-12-18T23:35 | COMPTE2 | 3/3 | F39 C2-RELECTURE-C1-POSE-L : 3 bugs confirmés par bancs it.fails (B1 ueberwachung_stand groupe sans fait invisible ; B2 |
| c2-relecture-c1-pose-m-1219 | 339e7515dd | 2026-12-18T23:42 | COMPTE2 | 3/3 | C2-RELECTURE-C1-POSE-M (F40) : relecture de la pose m — 8 bugs confirmés par bancs it.fails (Planspiel innen B1-B5, d |
| c2-relecture-c2-ecrans-1219 | cb443739d7 | 2026-12-19T00:20 | COMPTE2 | 72/143 | C2-RELECTURE-C2-ECRANS : banc B-A1 déplacé sur reprise/c2-relecture-c2-ecrans-ba1-1219 (voie relais HeuteZuerst) ; rap |
| c2-relecture-c2-ecrans-ba1-1219 | 80dcd56a6f | 2026-12-19T00:19 | COMPTE2 | 9/17 | C2-RELECTURE-C2-ECRANS B-A1 (voie relais) : HeuteZuerst.jsx mitFristTag pose datum = jour de Berlin de frist avant erste |
| c2-relecture-c2-moteurs-1219 | 2714651643 | 2026-12-19T00:14 | COMPTE2 | 174/407 | C2-RELECTURE-C2-MOTEURS (I25) : rapport docs/plan-1217/audit/RELECTURE-C2-MOTEURS.md — 2 bugs confirmés et corrigés, |
| c2-relecture-delta-n-1219 | 2e03e0c140 | 2026-12-19T02:04 | COMPTE2 | 108/189 | C2-RELECTURE-DELTA-N (I64) : relecture indépendante du delta c2 de la pose n — 3 bugs confirmés (0 bloquant, 2 majeu |
| c2-relecture-migrations-m-1219 | 92e63d7935 | 2026-12-18T23:49 | COMPTE2 | 2/2 | F45 C2-RELECTURE-MIGRATIONS-M : relecture SQL des 9 migrations de la pose m, banc pglite (2 bugs d'exploitation en it.fa |
| c2-relecture-pose-m-final-1219 | f43681aa06 | 2026-12-19T00:40 | COMPTE2 | 3/3 | F51 C2-RELECTURE-POSE-M-FINAL : relecture de pose-1218-m @e94a98fb28 (diff contre cea0b203ea) — 1 bug bloquant (V2E_CS |
| c2-relecture-pose-n-1219 | 0697a99276 | 2026-12-18T23:49 | COMPTE2 | 5/6 | C2-RELECTURE-POSE-N (F49) : 4 bugs prouvés par it.fails (P-A probe plafond Netz, B K1 550000 décideur nommé second, Q |
| c2-relecture-sql-c2-1219 | c7795625ac | 2026-12-19T00:37 | COMPTE2 | 180/441 | C2-RELECTURE-SQL-C2 (I35) : relecture adverse du SQL compte 2 |
| c2-relecture-vague6-1219 | e319c59dc6 | 2026-12-19T02:50 | COMPTE2 | 196/506 | C2-V6-QUALIFIER (I88) : V6-1 — patch besoins/vague6/03, les 6 lecteurs sans Ablauf de la pose n, chacun sous sa clé ( |
| c2-reprise-mutation-bancs-1219 | c66cbd69e7 | 2026-12-19T01:42 | COMPTE2 | 190/469 | C2-LOTS-PERDUS-SCAN (I59) : reprise de C2-MUTATION-BANCS (I44) 09c96b00c3 sur c2-integration 0418cfbc29 |
| c2-reprise-profil-double-1219 | e6cbdb62ce | 2026-12-19T01:45 | COMPTE2 | 192/465 | C2-PROFIL-DOUBLE F56 : concept-v2-modell-1218 — une seule ligne Profil (celle de la pose m, 63d2b5f6df) ; la ligne C2- |
| c2-rouges-base-1219 | aaa9e835d5 | 2026-12-19T01:20 | COMPTE2 | 183/427 | C2-ROUGES-POSE-N ma-optionen-1219 ④ : lignes des autres lots retirées en paires exactes (1058-c) ; MaHeute/App : rien |
| c2-rouges-essai-2-1219 | e13d190143 | 2026-12-19T02:50 | COMPTE2 | 132/270 | C2-ROUGES-ESSAI-2 (I86) : 4 rouges c2 d'ESSAI-N-PLUS 2 — einmal, ziel-haus, architektur verts ; recette-an chargé (re |
| c2-rouges-n2-neufs-1219 | 31288db696 | 2026-12-19T03:56 | COMPTE2 | 3/3 | C2-ROUGES-N2-NEUFS (I101) : causes des rouges neufs de la pose n, patchs 01 (ergebnis) et 02 (PT409) prouvés |
| c2-rouges-pose-n-1219 | 85864e4dd9 | 2026-12-19T01:20 | COMPTE2 | 9/10 | F54 suite : warum-fahrten-1218 ③ retire aussi C2-FRISTEN-FRAGIL (intégration c2), paires exactes |
| c2-rouges-poses-pures-1219 | 2d4293adfa | 2026-12-19T02:56 | COMPTE2 | 8/8 | C2-ROUGES-N-RESTE (I92) : useC2Quellen.js sans ligne ajoutée (F16/F29, dist identique) ; patchs bancs chiffres-einsatz  |
| c2-rouges-tete-2-1219 | f413f54134 | 2026-12-19T04:54 | COMPTE2 | 9/10 | C2-ROUGES-TETE-2 (I128) : LISEZ-MOI — faisable réglé (I51 cherry-pické, 3 commits), architektur réglé dans la tê |
| c2-rueckweg-fiches-1219 | 642784811d | 2026-12-19T02:50 | COMPTE2 | 12/16 | C2-FICHES-EMPFEHLUNG (I89) : règle §2bis complète sur les 62 fiches du compte 2 — 54 → 62 conformes (avec patch 0 |
| c2-saut-m-vers-n-1219 | 68b2b68a71 | 2026-12-19T03:54 | COMPTE2 | 16/16 | C2-SAUT-EXERCE (I118) : saut m → n exercé avec de vraies lignes en PGlite — RISQUE inverse 581000 (rueckgaengig_lae |
| c2-sens-essai-n-1219 | 16a26fc6fb | 2026-12-19T02:39 | COMPTE2 | 108/197 | C2-DEFAUTS-ESSAI-N (I72) PRÊT 2 : warum-dossier-aus-1218.json remis à l'octet de 7e0e41d19a (zone compte 1) ; même r� |
| c2-seul-403-relance-n2-1219c-39 | 63ff77d453 | 2026-12-19T06:22 | COMPTE2 | 9/9 | I155c A13-CLE : lektionSchalter.js = la clé et son lecteur seuls (voreinstellung.js reste pur et importé par aucun fic |
| c2-seul-a61-reste-1219 | e4fa953efb | 2026-12-19T09:26 | COMPTE2 | 10/10 | I157e : RELAIS (RECYCLE) — reste à faire : bancs sous le vrai paie-garde.wache (vi.mock BUEHNE-KERN, greffon paieHors |
| c2-seul-allumage-21-paie-1219 | 906c964c57 | 2026-12-19T09:32 | COMPTE2 | 1/1 | I167b · allumage-21 : repart de la version de la TÊTE (8fdffe5641) — même contenu que zwilling-echt-zugang ffe39241 |
| c2-seul-allumage-rejeu-2-1219 | ef2978dfca | 2026-12-19T07:43 | COMPTE2 | 23/23 | C2-ALLUMAGE-REJEU-2 (I153) : résultats sur la tête 813997e1de — A (tête) principal 49/49 OK UTC+Berlin, profils UTC |
| c2-seul-allumage-simulation-1219 | 4c53a73371 | 2026-12-19T05:15 | COMPTE2 | 14/14 | C2-ALLUMAGE-REJEU (I133) : ALLUMAGE-SIMULATION-N.md généré — tête pose 940486de62, 41/41 OK UTC et Berlin ; profil |
| c2-seul-audit-10-4-1219b | 102cf1cfe6 | 2026-12-19T04:01 | COMPTE2 | 2/2 | C2-SEUL-AUDIT-10-4 bis (I112) : schalterManifest.json régénéré par scripts/messung-schalter-manifest.mjs (clé conce |
| c2-seul-aus-octet-global-1219 | 7481e1b39c | 2026-12-19T05:24 | COMPTE2 | 2/2 | C2-AUS-OCTET-GLOBAL (I132) : alerte I146 — FaulerBildschirm/rechte/fixProfileSicht chargés, scène C (nœuds + ancres |
| c2-seul-bancs-froids-1219 | c480842cd4 | 2026-12-19T06:57 | COMPTE2 | 2/2 | I154d suite : retrait de la fiche ma-sicht-nur-ich-1219.md (propriétaire I163) et de la clé ma:sicht_nur_ich_1219 dans |
| c2-seul-einmal-1219 | d4a4da78dc | 2026-12-19T03:19 | COMPTE2 | 2/2 | C2-SEUL-EINMAL (I106) : einmal-1219 ne charge ni n'ouvre plus la paie — seul correctif, sur la pose n essai f07082ce10 |
| c2-seul-epingles-1219 | 63cd7c2ead | 2026-12-19T04:10 | COMPTE2 | 2/2 | C2-ROUGES-C2-SEULS (I107 ②) épingles montages-c2 ④ : liste nommée _montagesErgaenzungen.js (41 compléments des au |
| c2-seul-faux-vert-a61-1219 | f3a846edb8 | 2026-12-19T08:23 | COMPTE2 | 5/5 | C2-FAUX-VERT-A61 (I146b) : RELAIS pour la fenêtre suivante (contexte ~425k) — I146e non commencé |
| c2-seul-i161g2-1219 | 4eb3e4ba3c | 2026-12-19T09:26 | COMPTE2 | 15/17 | COMPTE2 I161g : « Heute zuerst » droits non lus + en-tête MZ sur lecture incomplète (clé fix:v2_mz_rechte_ungelesen |
| c2-seul-i163d-1219 | 8d26d30218 | 2026-12-19T09:00 | COMPTE2 | 2/2 | I163d : patch refait sur la tête 3681fcd12c (c2-cles 67 clés après fix:assistent_ma_abwesend_1219 de C1 ; sha AUS rem |
| c2-seul-keine-paie-jsx-1219 | d5fd5ad957 | 2026-12-19T04:39 | COMPTE2 | 2/5 | C2-KEINE-PAIE-JSX-TETE (I135) : contre-épreuve — un NOUVEAU .jsx qui atteint la paie reste rouge ; it.fails = chemins |
| c2-seul-liste-karte-1219 | cd916448cb | 2026-12-19T07:03 | COMPTE2 | 2/2 | Merge branch 'reprise/pose-1218-n-essai' of https://github.com/Wilyjames/josan-app into reprise/c2-seul-liste-karte-1219 |
| c2-seul-ma-nur-id-1219 | b6f50214cd | 2026-12-19T06:18 | Claude | 6/6 | I157 (retour I156, 3 trous sous AN) : quellen.js — le tiroir raccord7 filtre aussi best.faellige/geaenderte/abgelehnte |
| c2-seul-ma-nur-id-1219-prod | d676a51701 | 2026-12-19T06:19 | Claude | 18/19 | I157 (retour I156, 3 trous sous AN) : quellen.js — le tiroir raccord7 filtre aussi best.faellige/geaenderte/abgelehnte |
| c2-seul-ma-nur-id-1219-prod2 | ab65da685c | 2026-12-19T06:26 | Claude | 20/22 | I157 C2-HOMONYME-MA (sur la tête 39748265ab, fusion 276) : fix:ma_nur_id_1219 AUS — un Mitarbeiter ne se voit attribu |
| c2-seul-ma-nur-id-1219-tete | 7fc159a50d | 2026-12-19T06:25 | Claude | 15/16 | I157 C2-HOMONYME-MA (sur la tête 39748265ab, fusion 276) : fix:ma_nur_id_1219 AUS — un Mitarbeiter ne se voit attribu |
| c2-seul-ma-optionen-maxalter-1219 | ac14b73ca9 | 2026-12-19T04:13 | COMPTE2 | 1/2 | C2-ROUGES-C2-SEULS (I107 ③) épingles ma-optionen / maxalter-band rebasées sur la pose n 5b7489ad20 : ma-optionen = v |
| c2-seul-migrations-aller-retour-1219 | 7c628ec2f3 | 2026-12-19T05:38 | COMPTE2 | 19/19 | I151b suite : contre-épreuve des patchs ABANDONNÉS sur n (gegenprobe/ : sqln-01…05, 07, sql-06 + inverses figés ; a |
| c2-seul-pilot-173-174-1219 | 229583a884 | 2026-12-19T08:20 | COMPTE2 | 1/1 | C2-PILOT-173-174 (I146d) : plan.js — concept:v2_rechnungen_echt_1219 au plan pilote (vorbereitung ; chefin, statistike |
| c2-seul-pilot-fiches-1219 | 65008aeed5 | 2026-12-19T04:57 | COMPTE2 | 8/10 | C2-ROUGES-C2-SEULS (I107 ④) fiches §2bis : audit-12, auftrag-ein-fakt (Profil allemand, Rückweg, valeurs par défaut |
| c2-seul-preuves-n-1219 | b8e7897129 | 2026-12-19T04:03 | COMPTE2 | 6/6 | C2-BANCS-MANQUANTS-N (I111) : preuves --tests mesurées sur la TÊTE de la pose n (63 verts), 47 bancs classés, registr |
| c2-seul-prod-maecht-1219 | ce11361ca6 | 2026-12-19T05:51 | COMPTE2 | 2/2 | C2-PROD-MAECHT (I150b) : prod 0cfa530676 sans 37181e7807 — Terrain MA plante (reading 'length') si ecran_terrain + ech |
| c2-seul-rahmen-audit08-1219 | 438332cb79 | 2026-12-19T04:28 | COMPTE2 | 2/2 | C2-SEUL-RAHMEN-AUDIT08 (I133) : banc rahmen-audit08 rouge sur la tête pose n 940486de62 — « aucun importeur de ziel/ |
| c2-seul-rouges-anciens-1219 | 432c7e6c8a | 2026-12-19T06:09 | COMPTE2 | 1/1 | I155b C2-ZUGANG-ECHT : scène lageEcht (echte_daten AN, aucune Kopie) — « nicht gelesen », 0 [data-v2-kopie], porte  |
| c2-seul-rouges-droits-1219 | 92b939dfd7 | 2026-12-19T09:57 | COMPTE2 | 4/4 | I146f : rechte-matrix-1215 (banc périmé, porte équivalente clé AUS : patch) ; katalog1217 (gen.json périmé : consi |
| c2-seul-rouges-pose-n-1219b | dfab360023 | 2026-12-19T04:22 | COMPTE2 | 2/2 | C2-SEUL-ROUGES-POSE-N (I134) : patch besoins maxalter-band-1219 (73c87d6e8e recalé sur n, PROUVÉ 4/4 UTC+Berlin) ; war |
| c2-seul-sicht-ma-nur-ich-prod-1219c | 0ef73dee69 | 2026-12-19T07:53 | COMPTE2 | 10/33 | I157c prod c : prod HOTFIX7b 1ec2cda549 + merge COMPTE2 de prod-1219b 93fc1e247c — diff vs 1ec2cda549 = diff 4827b151a |
| c2-seul-signale-anker-1219 | 49f9aa4f70 | 2026-12-19T06:50 | COMPTE2 | 3/3 | I155f BESOINS C1 (patchs prouvés, zone interdite / hors c2) : 01 signale-alle-1218 — quelle_veraltet porteur ④ JEDE |
| c2-seul-sur-tete-1219b | 1eb6792378 | 2026-12-19T06:04 | COMPTE2 | 1/1 | C2-SEUL-SUR-TETE (I148b) : (A) chaîne V2Ausfuehrung → paie coupée par A61 sur 229fb3c467 ; (B) epingles : banc non v |
| c2-seul-tafel-stand-1219 | 437e30c4c5 | 2026-12-19T06:42 | COMPTE2 | 2/2 | C2-SEUL-TAFEL-STAND (I119) : la Tafel affiche « Stand » en TT.MM.JJJJ |
| c2-seul-warum-liste-karte-1219 | ae0b1acbc7 | 2026-12-19T04:07 | COMPTE2 | 14/14 | C2-ROUGES-C2-SEULS (I107 ①) liste-karte : « avant » = l'hôte d'aujourd'hui sans les 4 ajouts du lot (chacun trouvé |
| c2-seul-warum-liste-karte-1219-tete | d0101de91a | 2026-12-19T05:23 | COMPTE2 | 2/2 | C2-ROUGES-C2-SEULS (I107 ①) liste-karte : « avant » = l'hôte d'aujourd'hui sans les 4 ajouts du lot (chacun trouvé |
| c2-seul-zeit-hotes-1219 | b9a65e5d69 | 2026-12-19T04:23 | COMPTE2 | 1/1 | C2-SEUL-ZEIT-HOTES (I140) : zeit.test « hôtes nommés » vert — EinZustand.jsx → a53/schalter.js déclaré étroit |
| c2-seul-zeit-hotes-1219-tete | 9a4aa7a92e | 2026-12-19T05:20 | COMPTE2 | 1/1 | C2-SEUL-ZEIT-HOTES (I140) : zeit.test « hôtes nommés » vert — EinZustand.jsx → a53/schalter.js déclaré étroit |
| c2-sicht-ma-c2-1219 | 6360975adf | 2026-12-19T00:14 | COMPTE2 | 68/128 | C2-SICHT-MA (I26) : banc de la vue Mitarbeiter sur les ajouts c2 — aucune fuite, aucun correctif |
| c2-sicht-ma-delta-1219 | 35f811d2b2 | 2026-12-19T03:16 | COMPTE2 | 5/5 | C2-SICHT-MA-DELTA (I103) : bancs Mitarbeiter rejoués sur la pose n essai 453bb89053 — 0 fuite. sicht-ma-delta (A25 ke |
| c2-sicht-ma-n-1219 | b781c1299d | 2026-12-19T02:54 | COMPTE2 | 3/3 | C2-SICHT-MA-N (I91) : vue Mitarbeiter / hors bureau sur la pose n @c66236039a — 0 fuite. Banc sicht-ma-n (5 lecteurs i |
| c2-sicht-ma-pglite-1219 | 77aec727b6 | 2026-12-19T03:01 | COMPTE2 | 4/4 | C2-SICHT-MA-PGLITE (I97) : banc PGlite de bout en bout sous JWT Mitarbeiter sur l'arbre entier (pose n) — 11 RPC des m |
| c2-signalplan-cles-1219 | 1ef4e0853e | 2026-12-19T02:08 | COMPTE2 | 194/496 | C2-SIGNALPLAN-CLES (I65) : règle §2bis vérifiée sur les 51 clés du compte 2 — défaut AUS, fiche, Lohn/Projekte,  |
| c2-solveur-reprise-1219 | 5a385863f5 | 2026-12-19T01:30 | COMPTE2 | 192/477 | C2-SOLVEUR-REPRISE (I52) : F1 solveur + F13 solveur-schnell + audit-revue fusionnés sur c2-integration |
| c2-solveur-schnell-1219 | 059a6eb9b8 | 2026-12-18T22:39 | COMPTE2 | 5/10 | F13 C2-SOLVEUR-SCHNELL : concept:v2_perf_1219 — kandidatPruefen mis en mémoire (personne × fonction × segment × Ba |
| c2-stil-cle-1219 | 3c916207e1 | 2026-12-19T01:15 | COMPTE2 | 14/14 | C2-STIL-CLE (F53) : LISEZ-MOI et résolution prouvée de la fusion avec c2-zugang-c1-1219 (les deux clés gardées) |
| c2-train-essai-1219 | dfe28f01eb | 2026-12-19T05:55 | COMPTE2 | 27/80 | C2-TRAIN-SUR-TETE (I129) v3 : train refait sur la tête d3a0217aac (variantes les plus récentes : -1219b-tete, -99, -te |
| c2-union-nach-n-1219 | cbe9a0827d | 2026-12-19T03:26 | COMPTE2 | 5/5 | C2-UNION-NACH-N (I102) : union vide — SQL c2 déjà posée en n (595000–595600, 503600 ; 506205 remplacée par 57000 |
| c2-ziel-haus-1219 | 596e2e2bd6 | 2026-12-18T23:42 | COMPTE2 | 113/253 | V2 C2-ZIEL-HAUS : appelants c2 du jumeau inversé → zielSucheHaus (concept 8.1, mêmes règles), clé concept:v2_ziel_ |
| c2-zugang-c1-1219 | c6ed9a0a3b | 2026-12-19T01:57 | COMPTE2 | 10/16 | C2-ZUGANG-ROUGES (I49) : chromium « clé AUS » sans hauteur de la pose ; LISEZ-MOI besoins/zugang-rouges |
| c2-zugang-cle-n-1219 | c269a4e2a3 | 2026-12-19T02:54 | COMPTE2 | 12/12 | C2-ROUGES-BASE (e) warum-dossier-aus : les cibles 2.75rem de C2-ZUGANG / C2-LANGSAM derrière une clé AUS (concept:v2_z |
| c2-zwei-tabs-c1-1219 | cf6c788c13 | 2026-12-19T01:32 | COMPTE2 | 5/6 | C2-ZUGANG-ROUGES (I49) : banc dossier-r6 à deux onglets déplacé sous v2/dossier/__tests__ (reinheit vert) |
| c2-zwei-tabs-c2-1219 | 3ad87d1cc7 | 2026-12-19T00:04 | COMPTE2 | 64/118 | C2-ZWEI-TABS-C2 (F44) : méthode deux onglets (recette-r7-1218) sur les écritures c2 — chat → événement (zwilling |
| c2-zwilling-graphe-1219 | 982d547d1b | 2026-12-18T23:28 | COMPTE2 | 25/44 | I13 C2-ZWILLING-GRAPHE : concept 10.3 Karte — le graphe SVG local (lieux, Unterkünfte, ressources, dépendances), mis |
| c2-zwilling-reel-1219 | ba42524cac | 2026-12-18T23:07 | COMPTE2 | 23/39 | F28 C2-ZWILLING-REEL : concept 10.3 Unternehmen et Karte du Digitaler Zwilling sur la lecture réelle (appStand → ansc |
| c2-zyklus-pur-1219 | 3e786ffbc1 | 2026-12-19T00:26 | COMPTE2 | 184/421 | C2-ZYKLUS-PUR (2) : events-factures-1219 VERT sans relâcher la garde — propagation/audit12.js n'importait pas geldAuf |

## REMPLACÉ — 29

| branche | sha | dernier commit | auteur | fichiers ≠ essai | sujet / verdict |
|---|---|---|---|---|---|
| c2-index-besoins-1219 | 69d246e4d8 | 2026-12-19T04:09 | COMPTE2 | 76/106 | c2-index-besoins-1219h — C2-INDEX-BESOINS-N (I108) : gc-01 NE PAS POSER (cause levée par C1 b19a244ce1), tête n fixée @82b71f3272, index rég� |
| c2-index-besoins-1219b | 4b8366e80a | 2026-12-19T06:11 | COMPTE2 | 77/123 | c2-index-besoins-1219h — C2-INDEX-BESOINS-3 (I130c) : INDEX-BESOINS-C1 régénéré (colonne n = 492ef8c0d9, nd = 87de432854) ; 9 hors index list |
| c2-index-besoins-1219d | ceebba0284 | 2026-12-19T07:25 | COMPTE2 | 78/133 | c2-index-besoins-1219h — C2-INDEX-BESOINS-4 (I130d) : INDEX-BESOINS-C1 régénéré (n = 305bf78b0c, 0 hors index) ; LISEZ-MOI §8 (chaîne 0 con |
| c2-seul-403-relance-n2-1219b | 5c6445887d | 2026-12-19T04:14 | COMPTE2 | 7/7 | c2-seul-403-relance-n2-1219c — C2-403-RELANCE-N2 (I73) : scan 403 pose n e1a1bffb40 contre 2dabda9b7e — 4 nouveaux refus (compte 1, latents) ; outil  |
| c2-seul-bancs-sans-paie-1219-b | 7c51800992 | 2026-12-19T09:51 | COMPTE2 | 10/10 | c2-seul-bancs-sans-paie-1219-e — COMPTE2 I158i : schluessel.js — LOHN intacte ; c2Schluessel teste /(^/\/)lohn/i AVANT la lecture (COORD 08:41Z, 0 lign |
| c2-seul-bancs-sans-paie-1219-c | 6f82efcdf1 | 2026-12-19T09:42 | COMPTE2 | 10/10 | c2-seul-bancs-sans-paie-1219-e — COMPTE2 I158i lot c : bancs c2 sans paie (recette BUEHNE-KERN : vi.mock lohnKontoProfile/lohnEntscheide1111/lohnGruppeQu |
| c2-seul-bancs-sans-paie-1219-d | bc7b2e7c0c | 2026-12-19T09:42 | COMPTE2 | 9/9 | c2-seul-bancs-sans-paie-1219-e — COMPTE2 I158i lot d : bancs c2 sans paie (recette BUEHNE-KERN : vi.mock lohnKontoProfile/lohnEntscheide1111/lohnGruppeQu |
| c2-seul-bancs-sans-paie-1219-e | 3f0257f48f | 2026-12-19T09:51 | COMPTE2 | 6/6 | c2-seul-bancs-sans-paie-1219-b — COMPTE2 I158i : rapport — LOHN intacte (filtre /i ajouté), décision C1 08:00Z, BESOIN sans-kopie / aus-octet-global  |
| c2-seul-constats-repli-1219-b | 4632651875 | 2026-12-19T08:31 | COMPTE2 | 5/18 | c2-seul-constats-repli-1219-d — C2-CONSTATS-REPLI (I164) : LISEZ-MOI — relivraison sur a2b2f83018 (diff par fichier, c2-cles-2bis, gardes UTC/Berlin,  |
| c2-seul-i161b-1219 | 5bf30f9f5b | 2026-12-19T07:36 | COMPTE2 | 5/8 | c2-seul-i161b-1219d — COMPTE2 I161b : patch C1 final (gardes appTor), LISEZ-MOI, rapport I161B |
| c2-seul-i161b-1219b | 225282cb9a | 2026-12-19T09:04 | COMPTE2 | 3/8 | c2-seul-i161b-1219d — COMPTE2 I130f : I161b rebasé sur 4a74b6a282 — patch besoins/I161b/01 refait sur la Lage T4 (prop lage), banc à lageE |
| c2-seul-i161b-1219c | 04a026e38d | 2026-12-19T09:34 | COMPTE2 | 2/8 | c2-seul-i161b-1219d — COMPTE2 I130f : I161b rebasé sur 7f29601cca — patch besoins/I161b/01 refait sur la Lage T4 (prop lage), banc à lageE |
| c2-seul-i161g-1219 | 2f6fcd3256 | 2026-12-19T08:36 | COMPTE2 | 10/10 | c2-seul-i161g-1219c — COMPTE2 I161 : RELAIS pour I161g (RECYCLE) |
| c2-seul-moteurs-1216-prod-1219-b | 2bbf0d5fdc | 2026-12-19T09:17 | COMPTE2 | 1/1 | c2-seul-moteurs-1216-prod-1219-d — I148g-b PAIE (règle C1 07:44Z) : moteurs-1216-prod.test.jsx — filtre PAIE_NAME avant lecture (version REPRISE 10484a8 |
| c2-seul-moteurs-1216-tete-1219-b | 315d57a917 | 2026-12-19T09:17 | COMPTE2 | 1/1 | c2-seul-moteurs-1216-tete-1219-c — I148g-b PAIE (règle C1 07:44Z) : moteurs-1216-tete.test.jsx — filtre PAIE_NAME avant lecture (version REPRISE 10484a8 |
| c2-seul-paie-porte-1219 | 842f15494e | 2026-12-19T04:34 | COMPTE2 | 117/207 | c2-seul-paie-porte-1219b — C2-ROUGES-C2-SEULS (I107 · 5 écrans → paie) : fristenHost et ReelModi par la porte A61 (kern/appFaul.js, kern/appTor |
| c2-seul-pilot-kopie-wort-1219-b | 1579e8649e | 2026-12-19T09:17 | COMPTE2 | 1/1 | c2-seul-pilot-kopie-wort-1219-d — I148g-b PAIE (règle C1 07:44Z) : pilot-kopie-wort-1219.test.jsx — filtre PAIE_NAME avant lecture (version REPRISE 104 |
| c2-seul-r25-r44-echt-1219 | 6dc8e48639 | 2026-12-19T08:33 | COMPTE2 | 12/12 | c2-seul-r25-r44-echt-1219b — COMPTE2 I158g : plan du pilote (liste exacte : rechnungen_echt + 2 clés I158g, MOTOR, vorbereitung) ; besoin C1 registr |
| c2-seul-r33-echt-1219b | b1497a8b1a | 2026-12-19T09:08 | COMPTE2 | 1/1 | c2-seul-r33-echt-1219c — echt-r33 (C2) : la paie ni lue ni chargée — PAIE_NAME avant chaque lecture de migration, vi.mock de lib/lohnKontoProf |
| c2-seul-recette-an-1219 | b1a5d44730 | 2026-12-19T05:02 | COMPTE2 | 117/206 | c2-seul-recette-an-1219b — C2-ROUGES-C2-SEULS (I107 c) recette-an-chromium : les fiches -1219 « fix- », « perf- », « hotfix- » de la pose n o |
| c2-seul-regles-ecran-1219 | 5ca67e91b8 | 2026-12-19T06:30 | COMPTE2 | 7/10 | c2-seul-regles-ecran-1219b — C2-REGLES-ECRAN (I158) : rapport — banc AUS-octet I132 rejoué : 5/10 identique sans I158 (référence de la tête pé |
| c2-seul-repli-22-1219 | aa23e93b63 | 2026-12-19T08:05 | COMPTE2 | 3/14 | c2-seul-repli-22-1219b — I166 REPLI-22 : rapport (tableau des 13 exigences, codes nus, BESOIN COMPTE 1) |
| c2-seul-rouges-tete-3-1219 | 755c39bcbb | 2026-12-19T05:12 | COMPTE2 | 4/4 | c2-seul-rouges-tete-3-1219b — c2 seul (I141) : gardes d'importeurs — lecteurs c2 nommés et étroits (audit-18-20 : V2Nutzen/bilanzKontext ; rahmen- |
| c2-seul-sicht-1218-1219 | 6a4fac93ea | 2026-12-19T06:51 | COMPTE2 | 2/2 | c2-seul-sicht-1218-1219b — COMPTE2 C2-SICHT-1218 (I160b) : zwilling/reel.js karteEcht passe verdiktFuerLeser (même porte que les Dienste) ; banc r |
| c2-seul-sicht-ma-nur-ich-prod-1219 | cd0879dc71 | 2026-12-19T07:28 | COMPTE2 | 8/33 | c2-seul-sicht-ma-nur-ich-prod-1219c — I157c prod : aides de banc absentes de 0cfa530676 (scripts/c2-sicht-ma/pruefen.mjs, v2/ansicht/__tests__/_c2-maquette-ge |
| c2-seul-sicht-ma-nur-ich-prod-1219b | 93fc1e247c | 2026-12-19T07:37 | COMPTE2 | 10/33 | c2-seul-sicht-ma-nur-ich-prod-1219c — I157c prod b : bancs rejoués avec la carte PROD de 4827b151a4 (concept:v2_echte_daten_1217 et fix:v2_namen_verdikt_1219 |
| c2-seul-wochen-ordnung-1219 | 281ec5546c | 2026-12-19T07:16 | COMPTE2 | 6/6 | c2-seul-wochen-ordnung-1219c — I154g suite : schalterManifest.json régénéré par scripts/messung-schalter-manifest.mjs patché I154h (0 lecture de p |
| c2-seul-wochen-ordnung-1219b | 5d6a3e7612 | 2026-12-19T08:00 | COMPTE2 | 6/6 | c2-seul-wochen-ordnung-1219c — I154g (rebasé, I163c) : concept:v2_wochen_ordnung_1219 (AUS) — schichtenAusWochen lit les semaines par leur lundi (be |
| pose-1216-c | 02bb76aa1f | 2026-12-16T10:02 | REPRISE | 4/12 | pose-1216-e — pose 1216-c : prod sans ABL lot 1 (design + FIX-SERVEUR) ; générés par script |

## EN COURS (compte 2, après la reprise) — 48

| branche | sha | dernier commit | auteur | fichiers ≠ essai | sujet / verdict |
|---|---|---|---|---|---|
| c-paie-optin-1219 | e71a3b2b14 | 2026-12-19T10:34 | REPRISE | 3/3 | WIP ARRÊT 1219 : bouchon vite opt-in (PAIE_BOUCHON=an/streng ; par défaut chargement transitif), autorisé par le prop |
| c2-besoins-i178-1219 | 9a6494bdf7 | 2026-12-19T10:52 | COMPTE2 | 3/3 | COMPTE2 I178 C2-ZEIT-ERGEBNIS : patchs zeit (marche src sans paie, PAIE_NAME /i avant lecture) et ergebnis-1218 (liste � |
| c2-corrige-delta-n-1219 | 054e3b5e0c | 2026-12-19T10:14 | COMPTE2 | 116/195 | I170 C2-FICHES-BRANCHES : fiche concept-v2-alarm-vorrang-1219 — mention « Lohn/Projekte : manuell, auf Wunsch des Che |
| c2-corrige-delta-n-1219b | dbe81d06cb | 2026-12-19T10:38 | COMPTE2 | 14/15 | I175 C2-GRAPH-UK-ID : fusion de la tête reprise/pose-1218-n-essai (8fcecb0ac3) — fichenIndex régénéré par son scr |
| c2-index-besoins-1219g | fcc2d2796b | 2026-12-19T10:38 | COMPTE2 | 5/5 | COMPTE2 I130f : index -1219g — I150e/02* REFUSÉ (C1 07:45Z), I163b/02 BLOQUÉ ; bancs sous surveillant de paie (NON P |
| c2-index-besoins-1219h | 7b9dc25b17 | 2026-12-19T11:05 | COMPTE2 | 5/5 | I171b : index-chaine-h §6 — tête bougée pendant le lot (d3e69bbf24) : 26/37 branches dedans, mesure rapide des rest |
| c2-langsam-geteilt-1219 | 079fae2820 | 2026-12-19T10:14 | COMPTE2 | 12/12 | I170 C2-FICHES-BRANCHES : fiche perf-huelle-ohne-pont-1219 — section « Valeurs par défaut » (audit FICHES-1219) |
| c2-seul-403-relance-n2-1219c | 4fd7345187 | 2026-12-19T10:14 | COMPTE2 | 10/10 | I170 C2-FICHES-BRANCHES : ligne concept:v2_lektion_revision_1219 dans pilot/plan.js (Referenz, MOTOR, mots de la fiche ; |
| c2-seul-a61-bancs-1219 | 7b78db61e0 | 2026-12-19T10:58 | COMPTE2 | 1/1 | I162b A61-BANCS : fusion de la tête d3e69bbf24 — c2-recette-an = version de la tête (I157c « ma », règles A61 I15 |
| c2-seul-a61-final-1219 | 90c1e68a62 | 2026-12-19T10:57 | COMPTE2 | 1/1 | I162b A61-FINAL (tête 7f29601cca) : 169 bancs (165 I162b + 12 À FAIRE I146b) sous sonde porte + surveillant de paie di |
| c2-seul-audit-parcours-paie-1219 | b78db49308 | 2026-12-19T11:12 | COMPTE2 | 46/46 | I173 C2-AUDIT-PARCOURS-PAIE : rapport audit/PARCOURS-PAIE.md (97 parcours c2, 45 bancs prouvés UTC = Berlin, 0 lecture  |
| c2-seul-ecrans-echt-1218-1219 | 7a9fbf22af | 2026-12-19T10:40 | COMPTE2 | 3/3 | C2 I176 : ecrans-echt-1218 (vitest + Chromium) sous wache — patchs besoins/I176 (zone anschluss) : droits sans paie +  |
| c2-seul-empreintes-1219 | 8103a0b46b | 2026-12-19T10:27 | COMPTE2 | 5/5 | I170b : pilot-profil-1219 et ma-optionen-1219 prouvables sous paie-garde.wache — vi.mock par nom de lohnKontoProfile.j |
| c2-seul-filtre-pupitre-perf-1219 | a5b30e1e3b | 2026-12-19T10:47 | COMPTE2 | 2/2 | I174d C2 : pupitre-1217 retiré de ce lot (confié à PLANSPIEL-3, COORD2 09:46Z) — patch et relais déplacés vers re |
| c2-seul-heute-zuerst-reste-1219 | b3873747aa | 2026-12-19T10:21 | COMPTE2 | 13/21 | I169b : audit-10-4 et heute-zuerst-host-chromium vérifiables sous wache sans paie — patchs C1 (bancs REPRISE) : filtr |
| c2-seul-planspiel-wache-1219 | 4daf10b3a1 | 2026-12-19T11:10 | COMPTE2 | 4/4 | I170c : besoins/I170c — 4 bancs Planspiel de la prod prouvables sous paie-garde.wache (patchs C1 : _ohnePaie en premie |
| c2-seul-repli-22-ids-1219 | 0cd99e7ae1 | 2026-12-19T11:16 | COMPTE2 | 14/14 | COMPTE2 I172e : refus SELBST de repli-22 + réserve r25-r44 — jamais d'id ni de code brut à l'écran (sous les clés  |
| c2-seul-rouges-ecran-1219 | 1e6c76750b | 2026-12-19T10:48 | COMPTE2 | 8/8 | I168 C2-ROUGES-ECRAN : langsam-daumen sans paie (vi.mock refonte/lohn.js, paieHorsScene pour rolldown, clé zugang_c1 +  |
| c2-seul-vsk-r45-r58-1219 | 6659768ea0 | 2026-12-19T10:16 | COMPTE2 | 16/18 | I167e : LISEZ-MOI — hôte FgEcht autorisé par l'architecture (preuves, rouge préexistant règle 5, befehle NON PROUV |
| c2-seul-wochen-ordnung-1219c | 4184ff637c | 2026-12-19T10:51 | COMPTE2 | 6/7 | fusion de la tête reprise/pose-1218-n-essai @ 3bacf4b2ad (I177b, COORD2) — 2bis = tête 85 + clé du lot = 86 ; fiche |
| c2-seul-zugang-preuve-1219 | 61754e8d81 | 2026-12-19T10:56 | COMPTE2 | 4/11 | I177b : banc c2-zugang-1219-chromium recompile (backticks d'I163f dans le gabarit BUEHNE → « lage ») ; 21+1 xfail UT |
| dossier-basis-null-1219 | 8ffd359c93 | 2026-12-19T10:26 | REPRISE | 67/107 | banc basis-km : référence prod 9d0a695fed |
| dossier-fv-banc-1219 | b87c752ed4 | 2026-12-19T10:44 | REPRISE | 6/6 | banc faux verts suite : Neu in Team ROUGE (useNeuInTeamDaten sans isError), Akte Journal VERT avec réserve, Plan-Wirkun |
| hotfix-planspiel-boden-1219 | 7a8562f345 | 2026-12-19T11:17 | REPRISE | 70/110 | Merge commit '8620c8d7e9' into reprise/hotfix-planspiel-boden-1219 |
| hotfix-planspiel-quartiere-null-1219 | 4c2035c61d | 2026-12-19T10:54 | REPRISE | 69/109 | Merge commit 'e975655dc8' into reprise/hotfix-planspiel-quartiere-null-1219 |
| hotfix-planspiel-tor2-1219 | 113db4e0a8 | 2026-12-19T11:17 | REPRISE | 71/111 | Merge commit '8620c8d7e9' into reprise/hotfix-planspiel-tor2-1219 |
| mz-namen-r0-1219 | c8adf9bfaf | 2026-12-19T10:56 | REPRISE | 4/4 | Banc des noms --anonym (ordre COORD2) : la forme « ressource sans anzeige » construite dans le banc |
| p-planspiel-blatt-layout-1219 | b47d36e306 | 2026-12-19T10:42 | REPRISE | 57/97 | WIP perf:planspiel_blatt_layout_1219 (AUS) sur hotfix-planspiel-1219 0dcde1d995 — einsatz et caméra (karteFuer, inSic |
| p-planspiel-ouverture-2-1219 | 0a9b80f319 | 2026-12-19T10:28 | REPRISE | 61/101 | perf:planspiel_ouverture_1219 (AUS) sur hotfix-planspiel-1219 0dcde1d995 — la ville SVG affichée avant l'image de tou |
| plan-1217 | c1b5c3a79e | 2026-12-19T11:20 | COMPTE2 | 203/221 | COORD2 : PROD = dbe9faca83 (Planspiel lesbar) + clé fix:planspiel_einstellen_lesbar_1219 an |
| planspiel-relais-1219 | 0bc5be1488 | 2026-12-19T10:47 | PLANSPIEL | 75/115 | PLANSPIEL RELAIS 19.12. 09:45Z : état, outils et sondes pour la fenêtre qui reprend (à ne pas fusionner) |
| planspiel2-innen-texte-1219 | cf8b0b5b1c | 2026-12-19T10:03 | REPRISE | 326/366 | PLANSPIEL-2 TEXTE : source non lue sans mot → « Eine weitere Quelle » (clé AN) + banc innen-ids-1219 (6 domaines, 0 |
| planspiel2-innen-texte-prod-1219 | 6fa429174c | 2026-12-19T10:09 | REPRISE | 60/100 | TEXTE sur prod 21309d3a82 : schalterManifest régénéré par script (fix:planspiel_texte_1219 compté) |
| planspiel2-texte-prod2-1219 | c83bf42213 | 2026-12-19T11:19 | REPRISE | 77/115 | Merge ROUGES hotfix-prod-lesbar dbe9faca83 dans PLANSPIEL-2 TEXTE prod2 ; fichenIndex et schalterManifest régénérés  |
| planspiel3-antraege-tuer-1219 | 2917af73be | 2026-12-19T11:05 | REPRISE | 70/110 | PLANSPIEL-3 · Anträge : une porte peinte dans la ville (PLANSPIEL-2 → COORD), clé fix:planspiel_antraege_tuer_1219  |
| planspiel3-cles-essai-2-1219 | 83679a98f6 | 2026-12-19T10:25 | REPRISE | 3/3 | PLANSPIEL-3 §B quartiere_echt_1218 (forme, sans clé : :has(.pl-wk.quartiere) n'agit que si le bouton existe) : au tél |
| planspiel3-pupitre-paie-1219 | 309c5d3c6d | 2026-12-19T11:05 | REPRISE | 68/108 | PLANSPIEL-3 · pupitre-1217 ② : garde de paie — les migrations de paie (PAIE_NAME /i ou « lohn » dans le nom) sont |
| quellen-etat-1219 | 72a1becc9f | 2026-12-19T10:44 | REPRISE | 1/1 | QUELLEN : état de relais (arrêt demandé par la propriétaire) — à reprendre : chasse stricte Planspiel prod 21309d |
| raccord-c2-patchs-js-1218 | 2a98d36e4c | 2026-12-19T10:35 | REPRISE | 1/1 | état V2-RACCORD 09:50Z |
| raccord-signaletor-barrel-1219 | 7a56460c68 | 2026-12-19T11:15 | REPRISE | 11/11 | raccord : registre régénéré (script, --check à jour) après fusion terrain-abwesend-barrel d91fcc8ef6 |
| rollen-recht2-1219 | 00ee32a1cb | 2026-12-19T10:35 | REPRISE | 11/22 | WIP ARRÊT 1219 : brouillon rollen-recht2 (04:23), probablement remplacé par reprise/rollen-recht3-1219 @ 851bcfdac6 � |
| rouges-1218 | e0553769f0 | 2026-12-19T10:41 | REPRISE | 1/1 | etat(ROUGES): 09:41Z — lesbar v2, demo netzVerlauf |
| rouges-netzverlauf-ehrlich-1219 | 4bccfd8ba7 | 2026-12-19T11:19 | REPRISE | 75/113 | HOTFIX ROUGES fix:planspiel_netzverlauf_ehrlich_1219 (AUS) : Probe des 13 lignes netz.signal.* (geste netz) sans vrai Ve |
| terrain-abwesend-barrel-1219 | d91fcc8ef6 | 2026-12-19T11:02 | REPRISE | 7/7 | terrain abwesend barrel : registre régénéré (script, sous wache 0 paie) |
| terrain-klick-r2-1219 | 1821246d4b | 2026-12-19T10:36 | REPRISE | 2/2 | TERRAIN · klick-r2 : HOSTS complets (ecran_terrain, zwilling_echt, leitung_kennung, bestaetigt_ungelesen, audit_terrain |
| v2-modell-1218 | 2458fa2d14 | 2026-12-19T10:46 | REPRISE | 1/1 | état V2 09:46 UTC |
| v2-nachprod-r2-1219 | a5c07f5e75 | 2026-12-19T10:12 | REPRISE | 31/35 | V2 · vérification après prod R2 (ordre COORD) : node scripts/nachprod-r2/nachprod-r2.mjs --prod <sha> — arbre jetab |
| v2-r2-fix-1219 | 9c2278089b | 2026-12-19T11:17 | REPRISE | 98/142 | V2 R2 · revue SELBST (refus 10:05Z) : plan-posten-r6 l.66/l.82 attend « angezeigt », plus « Stand » |

## INTÉGRÉ autrement — 38

| branche | sha | dernier commit | auteur | fichiers ≠ essai | sujet / verdict |
|---|---|---|---|---|---|
| b-garde-paie-1218 | e27ce30743 | 2026-12-18T19:25 | REPRISE | 0 | Correctif gardes paie : renommer ce qui n'est pas de la paie (vernetzung wirkung/paie.js, paieReprise.js, bancs, migrati |
| b57-pont-res-1218 | 71a7763f27 | 2026-12-18T18:03 | REPRISE | 0 | état B : sha du LOT 57 |
| b58-pont-plan-1218 | ef63301812 | 2026-12-18T19:08 | REPRISE | 0 | état B : sha du LOT 58 |
| b59-pont-netz-1218 | 78f8a7c2f6 | 2026-12-18T19:12 | REPRISE | 0 | B59 WIP : rapport, état |
| c-audit-cles-1219 | 1e3fdd341d | 2026-12-19T06:31 | REPRISE | 0 | AUDIT-CLÉS (C, 19.12, COORD) : docs/plan-1217/AUDIT-CLES.md généré par docs/plan-1217/outils/audit-cles.mjs (--check |
| c-paie-scripts-1219 | 6389f71fe3 | 2026-12-19T08:37 | REPRISE | 0 | C · garde de paie : toute magie d'exclusion reconnue (:(exclude,glob), :(top,exclude), :!, :^) ; NODE_OPTIONS hérité  |
| c-paie-scripts-1219b | e6cbfc83ea | 2026-12-19T09:27 | REPRISE | 0 | C · garde de paie des scripts : liens (a) relevé SANS paie (LIENS-LAUF-4 + LIENS-PLAN régénérés sous surveillant,  |
| c2-appelants-a-1219 | 9534a7b60c | 2026-12-19T02:45 | COMPTE2 | 0 | C2-APPELANTS-A (I78) A5 : appelant de mitRahmen — gedaechtnis/rahmenLeser.js mitRahmenLeser (clé concept:v2_audit_14_ |
| c2-int-audit-revue-1219 | bc1a56ab21 | 2026-12-19T04:14 | COMPTE2 | 0 | C2-AUDIT-REVUE (I47) : 2e passe de l'audit profond sur c2-integration — 407 « ok » contrôlés (272 relus), 6 tombé |
| c2-int-banc-croise-b-1219-tete2 | 4675f9a9c0 | 2026-12-19T06:38 | COMPTE2 | 0 | I155e (c) : c2-cles-2bis à l'octet du patch I145c/00+01 (e6de13c931, déjà sur la tête suivante) — un seul git log, |
| c2-int-pilot-branche-1219-99 | ddd7bb0fca | 2026-12-19T05:04 | COMPTE2 | 0 | C2-PILOT-BRANCHE (F36 = audit §17 K2) : pilote 17.3/17.4 branché sur l'écran Pilot, en lecture, sous concept:v2_pilot |
| c2-int-signalplan-cles-1219 | f56f15ce98 | 2026-12-19T04:14 | COMPTE2 | 0 | C2-SIGNALPLAN-CLES (I65) : règle §2bis vérifiée sur les 51 clés du compte 2 — défaut AUS, fiche, Lohn/Projekte,  |
| c2-int-solveur-reprise-1219-tete | 587b637081 | 2026-12-19T05:26 | COMPTE2 | 0 | C2-SOLVEUR-REPRISE (I52) : F1 solveur + F13 solveur-schnell + audit-revue fusionnés sur c2-integration |
| c2-montages-1219 | b64f7bc5ef | 2026-12-19T00:03 | COMPTE2 | 0 | I22 (A) QuellenBand : maxAlterFuer() hors du useMemo, dans ses dépendances (remarque QUELLEN, F33) |
| c2-paie-garde-1219 | 855d623a5d | 2026-12-18T23:18 | COMPTE2 | 0 | C2-PAIE-GARDE (I11) : graphe d'import vers la paie sans ouvrir la paie, contrôle des 65 branches c2-*-1219, banc --chec |
| c2-perf-1219 | b233e7a9f3 | 2026-12-18T22:04 | COMPTE2 | 0 | WIP C2-PERF — pour le lot vitesse du compte 1, non livré |
| c2-seul-5-fiches-1219 | bfc84e7b16 | 2026-12-19T07:34 | COMPTE2 | 0 | C2-5-FICHES (I163c) : fusion de la tête reprise/pose-1218-n-essai @ 50d9ecb7db — la tête contient déjà I163 (87f8e |
| c2-seul-banc-rang-1219 | 66c782d146 | 2026-12-19T03:41 | COMPTE2 | 0 | C2-BANCS-MANQUANTS-N (I111) : banc du lot ansicht/rang (clé concept:v2_abwaegung_rang_1219) + 8 mutations |
| c2-seul-constats-repli-1219 | 9469863761 | 2026-12-19T07:52 | COMPTE2 | 0 | C2-CONSTATS-REPLI (I164) : constats I149e tranchés — clé fix:v2_constats_repli_1219 AUS (terrain §5.5 sans faux «  |
| c2-seul-fichen-auteur-1219 | 684c565bac | 2026-12-19T06:08 | COMPTE2 | 0 | C2-FICHEN-AUTEUR (I150c) : 4 fiches du compte 2 (-1216) conformes aux règles c2 — **Rückweg** en gras (autonomie, l0 |
| c2-seul-fichen-auteur-sur268-1219 | 69dd20ad12 | 2026-12-19T06:13 | COMPTE2 | 0 | C2-FICHEN-AUTEUR (I150c) : 4 fiches du compte 2 (-1216) conformes aux règles c2 — **Rückweg** en gras (autonomie, l0 |
| c2-seul-pglite-berlin-1219 | 2145dcf2dc | 2026-12-19T07:57 | Claude | 0/5 | merge tête pose-1218-n-essai (bb612c980c) dans c2-seul-pglite-berlin-1219 |
| c2-seul-prevision-glossaire-1219b | bbafdb85fb | 2026-12-19T09:34 | COMPTE2 | 0 | I166b-bis : fusion de la tête 7f29601cca (RACCORD 56c0ca6bb7 : hôte V2ZeitBand admis) — sans conflit ; prognose-echt |
| c2-seul-reinheit-paie-1219 | f1c4cd3d3d | 2026-12-19T03:52 | COMPTE2 | 0 | C2-SEUL-REINHEIT (I117 ①, suite) : maLohnSicht.js dans la liste PAIE de _paieSpur.js (décision C1, REPONSES 02:48) |
| c2-seul-ziel-haus-1219 | 51f661bda0 | 2026-12-19T03:20 | COMPTE2 | 0 | C2-SEUL-ZIEL-HAUS (I106) : zielSucheEingestellt reçoit `suche` (défaut zielSuche, sortie identique) — seul correctif |
| c2-solveur-1219 | fb0329a48d | 2026-12-18T22:25 | Claude | 0 | Merge remote-tracking branch 'origin/reprise/pose-1217-l' into reprise/c2-solveur-1219 |
| dossier-faux-verts-1219 | 18d879649d | 2026-12-19T08:53 | REPRISE | 0 | Merge commit 'a103c886b1' into reprise/dossier-faux-verts-1219 |
| fix-audits-1216 | f95b760a51 | 2026-12-16T05:30 | REPRISE | 0/7 | fix 1216 : missions des 5 correcteurs d'audit |
| fix-vitesse-2-1216 | b1f1d5748e | 2026-12-16T23:58 | REPRISE | 0/1 | stand 1216 : FIX-VITESSE-2 arrêté avant tout lot (rien fait, rien de partiel) |
| hotfix-mein-zwilling-1217 | 2a76e1a9ce | 2026-12-17T07:50 | REPRISE | 0 | HOTFIX Mein Zwilling : import signaleAn/meinZwillingSignale rendu (perdu à la fusion 14128992a7) — ReferenceError à  |
| hotfix-planspiel-reiter-1216 | 61ed12d12d | 2026-12-16T09:48 | REPRISE | 0/1 | hotfix planspiel 1216 · design : fin du RAPPORT (bancs ; le rouge « motif interdit » vient de la fusion ABL lot 1, pa |
| lecture-integrale-1216 | a68592c0bf | 2026-12-16T05:24 | REPRISE | 0 | lecture intégrale : registre obligatoire + contrôle (aucune ligne sautée) |
| planspiel-contrat-1215 | b09d041c6e | 2026-12-15T20:29 | REPRISE | 0/7 | Planspiel 1215 : lots O5–O8 |
| planspiel-o11-pruefung-1215 | e231256c28 | 2026-12-16T00:03 | REPRISE | 0/1 | planspiel 1215 · O11 : rapport (prod 92a029a9c9 : 108 tenues, 12 rouges avec leur cause) |
| planspiel-o7-fiche-1215 | d0c0d5edb8 | 2026-12-15T23:03 | REPRISE | 0/1 | Planspiel 1215 · O7 : rapport — banc de sécurité de H1 vert sur mon lot (UTC et Berlin) |
| recette-echt-bancs-1219 | 55c3f014de | 2026-12-19T07:04 | REPRISE | 0 | V2-RECETTE · rallumage R0–R2 : banc « AN + lecteur réel » et « aucun € » (montant piégé), sur hotfix7 4827b1 |
| sync-autre-compte | 5cc2fc4817 | 2026-12-16T01:38 | REPRISE | 0/1 | SYNC : prod 2579066cd7 (tel-premium T1-T4, wochenplan, lv-huelle) |
| v2-banc-kopie-1219 | 3f83bf39ad | 2026-12-19T06:08 | REPRISE | 0/1 | V2 : banc de revue du hotfix7 (incident Kopie) — echte_daten AN, tous les écrans AN, état non lu / lu mais cassé, 3 |

## ARCHIVE (livré par ailleurs selon son auteur) — 8

| branche | sha | dernier commit | auteur | fichiers ≠ essai | sujet / verdict |
|---|---|---|---|---|---|
| archive/planspiel-1219/fenster-ed02f72820 | ed02f72820 | 2026-12-19T08:47 | PLANSPIEL | 21/21 | HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · 2e hotfix : la marque AVANT planspielStarten (PlanspielTor, acco |
| archive/planspiel-1219/montage-26e8a7dc57 | 26e8a7dc57 | 2026-12-19T02:44 | PLANSPIEL | 35/92 | PLANSPIEL WIP ④ (local) : banc innen-browser ⑪ — captures de « Südtor » (RELEVES), en-tête ⑩ ⑪ |
| archive/planspiel-1219/wip-ablauf-essai-1218 | f05135e948 | 2026-12-19T02:12 | PLANSPIEL | 50/103 | PLANSPIEL WIP ③ (local) : le fil d'un Ablauf est « Stadt › <Ablauf> » — plus le quartier de repli de PL.heim (« |
| archive/planspiel-1219/wip-fil-1218 | 4f2d676692 | 2026-12-18T23:27 | PLANSPIEL | 18/20 | PLANSPIEL WIP FIL E3 (local) : hôte du journal + tampon |
| archive/planspiel-1219/wip-innen-1218 | 588540776c | 2026-12-18T22:33 | PLANSPIEL | 155/430 | PLANSPIEL WIP branchement : règle .pl-innen avant le bloc DESIGN PREMIUM (design-1218 ⑤), « le Chef » dans mes comm |
| archive/planspiel-1219/wip-montage-1218 | e35bc5718d | 2026-12-19T00:35 | PLANSPIEL | 41/72 | PLANSPIEL WIP MONTAGES (local) : la feuille des tampons posée avec eux (clé AUS : la feuille de la couche d'hier, à l |
| archive/planspiel-1219/wip-zeit-1218 | 3d8576c09f | 2026-12-18T22:43 | PLANSPIEL | 160/437 | PLANSPIEL WIP ZEIT : Zeitregler du Leitstand pour la ville (hôte, barre, ville, lecture seule) — sans bancs |
| archive/planspiel-1219/wip-zeit2-1218 | e924bc35e6 | 2026-12-19T01:40 | PLANSPIEL | 14/21 | PLANSPIEL WIP ZEIT (local) : fiche — « Nur lesen » dit par la ville (p4-blatt.js), aucun geste monté par l'hôte ;  |

## REFUSÉ/ÉCARTÉ — 2

| branche | sha | dernier commit | auteur | fichiers ≠ essai | sujet / verdict |
|---|---|---|---|---|---|
| c2-seul-i161f-1219 | 006b40d5c0 | 2026-12-19T08:34 | COMPTE2 | 9/9 | Merge remote-tracking branch 'origin/reprise/pose-1218-n-essai' into reprise/c2-seul-i161f-1219 |
| rouges-demo-netzverlauf-1219 | baaa381171 | 2026-12-19T10:41 | REPRISE | 10/10 | ROUGES fix:planspiel_demo_netzverlauf_1219 (AUS) : monde de démo — Verlauf du Netz inventé et marqué (demo:true, fo |
