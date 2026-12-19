# Simulation de l'ordre d'allumage du compte 2 sur la pose n (C2-ALLUMAGE-SIMULATION I113, rejeu par profil I133, 19.12.2026)

**Généré** par `node scripts/c2-allumage/simulation.mjs --md <résultats> --profil <résultats>` à partir des bancs
`scripts/c2-allumage/simulation-n.chromium.test.mjs` et `simulation-profile.chromium.test.mjs`. Ne pas éditer à la main. **Rien n'est allumé** : aucune base, aucun hôte réel ;
`read_from` est simulé dans la page par le chemin des bancs (`_readFromFuerBank` + `schalterLeserSetzen`), toute requête
`http(s)` est coupée et comptée.

- Tête simulée : `940486de62` (reprise/pose-1218-n-essai). Ordre lu : `origin/reprise/c2-allumage-n-final-1219:docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md`.
- Build factice : npx vite build EXIT 0 sur la tête 940486de62, toutes VITE_SUPABASE_* = https://faux.supabase.co, 167 assets (≤ 400), 0 hôte réel dans dist (seul bank.supabase.co, littéral de garde de supabase.js).
- Carte de base (allumée **avant** la liste c2) : 284 clés (listes d'avant non EN ATTENTE, prod « an », COORD) ; retirées de la base : 41 (paie/projets, pont, « Ne PAS allumer », `concept:v2_dossier_1218`, « Pas à poser »).
- Toujours AUS : `concept:v2_alarm_vorrang_1219`, `concept:v2_audit_18_20_1219`, `concept:v2_auftrag_ein_fakt_1219`, `concept:v2_bestaetigung_verantwortlich_1219`, `concept:v2_dossier_1218`, `concept:v2_entscheidung_anlegen_1219`, `concept:v2_ergebnis_1218`, `concept:v2_events_factures_1219`, `concept:v2_modell_1218`, `concept:v2_projekte_deckel_1219`, `concept:v2_zwilling_graphe_1219`, `concept:v2_zwilling_reel_1219`, `vernetzung:pont_1218`, `vernetzung:wirkung_lohn_1217`, `vernetzung:wirkung_projekte_1217`.
- Largeurs : 390 et 1280 CSS-px. Horloge figée (`page.clock.setFixedTime`) : 2026-12-18T09:00:00Z.
- Scènes : 13 écrans réels (scène du banc C2-ZUGANG, données INVENTÉES) ; `FaulerBildschirm.jsx` chargé comme dans l'app (porte A61 `kern/appTor.js` : sans lui, Pilot ne se monte pas).
- Profils (banc profils) : `chefin`, `master`, `teamleiter`, `einsatzleiter`, `verwaltung`, `disponent`, `mitarbeiter` × largeurs 360, 390, 414, 1280 × clair et sombre ; fuseaux UTC et Europe/Berlin ; 112 configurations, 13328 rendus.

Pour chaque clé simulée, dans l'ordre et cumulativement (les clés d'avant restent « an ») : sur chaque scène et chaque largeur,
rendu **avant**, rendu clé **an** (remontage complet = « recharger »), puis rendu clé **éteinte** : `pageerror` = 0, requêtes = 0,
écran monté (ancre attachée) pour les écrans que la fiche nomme, aucun texte interdit **nouveau** (montant de paie, motif d'absence,
ville d'un Mitarbeiter, « h » au lieu de « Std. »), et **Rückweg** : le DOM éteint = le DOM d'avant, à l'octet.

## Résultat

**41 OK, 0 rouge(s)**, 12 non simulées (absentes de la tête, ou AUS par condition / Lohn-Projekte).
Fuseaux joués : UTC 41 OK / 0 rouge(s), pageerror 0, réseau 0 ; Europe/Berlin 41 OK / 0 rouge(s), pageerror 0, réseau 0.
pageerror total : 0 ; requêtes réseau : 0 ; scènes instables (deux rendus identiques différents) : aucune.

« Effet visible » : scènes dont le DOM change quand la clé passe à « an » (1280 ; « aucun » = l'app reste identique à l'octet).

| Bloc | # | Clé | Écran(s) | 390 | 1280 | Effet visible | Résultat | Profils × tailles × thèmes | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | `concept:v2_antwort_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 2 | `concept:v2_arbeit_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 3 | `concept:v2_audit11_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 4 | `concept:v2_audit_12_1219` | mz | OK | OK | aucun | OK (I94 (9430a45e28) dans la tête) | OK | **ALLUMER** |
| 1 | 5 | `concept:v2_audit_14_15_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 6 | `concept:v2_bildschirme_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 7 | `concept:v2_chiffres_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 8 | `concept:v2_equipe_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 9 | `concept:v2_faisable_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 10 | `concept:v2_messen_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 11 | `concept:v2_modell_ebenen_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 12 | `concept:v2_niveau4_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 13 | `concept:v2_versprechen_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 14 | `concept:v2_verstehen_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 15 | `concept:v2_zeit_audit13_1219` | wochenplan | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 16 | `concept:v2_zeit_genau_1219` | wochenplan | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 17 | `concept:v2_ziel_rahmen_1219` | vergleich | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 18 | `concept:v2_ressource_rueckkehr_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 19 | `concept:v2_neuberechnen_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 20 | `concept:v2_vergleich_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 21 | `concept:v2_signal_eintraege_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 22 | `concept:v2_signal_zyklus_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 23 | `concept:v2_zugang_c1_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 1 | 24 | `concept:v2_audit_04_05_1219` | lage, wochenplan, dossier, vergleich, krise, stadt | OK | OK | lageVoll, stadt | OK | OK ; effet : lageVoll (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) ; stadt (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 25 | `concept:v2_audit_reste_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 1 | 26 | `concept:v2_liste_karte_1219` | lageVoll | OK | OK | lage, lageVoll | OK | OK ; effet : lage (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) ; lageVoll (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 27 | `concept:v2_stammqualitaet_1219` | lage | OK | OK | lage | OK | OK ; effet : lage (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 28 | `concept:v2_ecran_tafel_1219` | lage | OK | OK | lage | OK | 0 rouge(s), 112 écart(s) CSS ; effet : lage (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **CORRIGER (CSS : chefin@360/hell lage : date AAAA-MM-JJ à l'écran)** |
| 1 | 29 | `concept:v2_wahrheit06_1219` | lage | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 30 | `concept:v2_ecran_zeit_1219` | wochenplan | OK | OK | wochenplan | OK | OK ; effet : wochenplan (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 31 | `concept:v2_ecran_choix_1219` | vergleich | OK | OK | vergleich | OK | OK ; effet : vergleich (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 32 | `concept:v2_inverse_1219` | vergleich | OK | OK | vergleich | OK | OK ; effet : vergleich (chefin, master) | **ALLUMER** |
| 1 | 33 | `concept:v2_inverse_reel_1219` | vergleich | OK | OK | vergleich | OK | OK ; effet : vergleich (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 34 | `concept:v2_abwaegung_rang_1219` | vergleich | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 35 | `concept:v2_ziel_haus_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 1 | 36 | `concept:v2_fristen_fragil_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 1 | 37 | `concept:v2_ressourcen_1219` | krise | OK | OK | krise | OK | OK ; effet : krise (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 38 | `concept:v2_pilot_1219` | pilot | OK | OK | pilot | OK | OK ; effet : pilot (chefin, master) | **ALLUMER** |
| 1 | 39 | `concept:v2_ecran_nutzen_1219` | pilot | OK | OK | pilot | OK | OK ; effet : pilot (chefin, master) | **ALLUMER** |
| 1 | 40 | `concept:v2_audit_10_4_1219` | mz | OK | OK | mz | OK | OK ; effet : mz (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 41 | `concept:v2_ma_optionen_1219` | terrainMa | OK | OK | aucun | OK | OK ; effet : terrainMa (chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter) | **ALLUMER** |
| 1 | 42 | `concept:v2_kontinuitaet_experte_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 1 | 43 | `zwilling:chat_ereignis_1219` | moteur : toutes (13) | OK | OK | aucun | OK | OK | **ALLUMER** |
| 1 | 44 | `concept:v2_zwei_tabs_c2_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 2 | 45 | `concept:v2_maxalter_1219` | lage, lageVoll | OK | OK | pilot | OK | OK ; effet : pilot (chefin, master) | **ALLUMER** |
| 2 | 46 | `concept:v2_pilot_profil_1219` | pilot | OK | OK | pilot | OK | OK ; effet : pilot (chefin, master) | **ALLUMER** |
| 2 | 47 | `concept:v2_population_1219` | pilot | OK | OK | aucun | OK | OK | **CORRIGER (reprise/c2-population-1219 : `pilot/populationTor.js` lu par aucun hôte, la valeur « population » n'agit pas)** |
| 3 | 48 | `concept:v2_zugang_1219` | lage, lageVoll, dossier, vergleich | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 3 | 49 | `concept:v2_banc_croise_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 3 | 50 | `concept:v2_perf_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |
| 3 | 51 | `v2audit:g7_vorpruefung_1218` | — | — | — | — | non simulée : correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) pas posé : zweiterStand.js importe encore lib/rechte.js → AUS | — | **EN ATTENTE (correctif C1 RACCORD)** |
| 3 | 52 | `v2audit:k1_zweiter_1218` | — | — | — | — | non simulée : correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) pas posé : zweiterStand.js importe encore lib/rechte.js → AUS | — | **EN ATTENTE (correctif C1 RACCORD)** |
| 4 | 53 | `concept:v2_pilot_p3_1219` | pilot | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée | — | **EN ATTENTE (train I129)** |

## Observations (pas des rouges)

- Écran nommé par la fiche, mais DOM inchangé à l'allumage (effet attendu ailleurs, profil, données réelles ou relais du compte 1) : n° 4 `concept:v2_audit_12_1219` (mz) ; n° 15 `concept:v2_zeit_audit13_1219` (wochenplan) ; n° 16 `concept:v2_zeit_genau_1219` (wochenplan) ; n° 17 `concept:v2_ziel_rahmen_1219` (vergleich) ; n° 29 `concept:v2_wahrheit06_1219` (lage) ; n° 34 `concept:v2_abwaegung_rang_1219` (vergleich) ; n° 41 `concept:v2_ma_optionen_1219` (terrainMa) ; n° 45 `concept:v2_maxalter_1219` (lage, lageVoll) ; n° 47 `concept:v2_population_1219` (pilot).
- Effet visible sur un écran que la fiche ne nomme pas : n° 24 `concept:v2_audit_04_05_1219` → lageVoll ; n° 26 `concept:v2_liste_karte_1219` → lage ; n° 45 `concept:v2_maxalter_1219` → pilot.

### Ce que chaque fiche doit dire (I133)

| # | Clé | Observation | Fiche | Décision |
|---|---|---|---|---|
| 4 | `concept:v2_audit_12_1219` | mz sans effet | c2 — juste (« prêtes à être montées par `anschluss/signale.js`, compte 1 ») | pas de correction de fiche ; **BESOIN C1** `docs/plan-1217/compte2/besoins/allumage-ecrans/01-audit12-signale.patch` (monter `signaleNachAudit12` dans `anschluss/signale.js`, zone interdite) ; d'ici là la clé est sans effet visible |
| 15 | `concept:v2_zeit_audit13_1219` | wochenplan sans effet | c2 — incomplète (« prêtes à être montées par un hôte V2 ») | **corrigée** : visible sur Wochenplan › Zeitleiste (`V2ZeitBand.jsx`) seulement avec n° 30 `concept:v2_ecran_zeit_1219` ; aussi lue par `zeit/schlussFolge.js`, `quellen/widerspruchLage.js` |
| 16 | `concept:v2_zeit_genau_1219` | wochenplan sans effet | c2 — incomplète | **corrigée** : même hôte, effet avec n° 30 (qui la suppose) |
| 17 | `concept:v2_ziel_rahmen_1219` | vergleich sans effet | c2 — **fausse** (Rückweg : « aucun écran n'importe rahmen.js ») | **corrigée** : la clé n'est lue nulle part ; `rahmen.js` agit sous n° 33 `concept:v2_inverse_reel_1219` (Vergleich › Ziel suchen réel). Le banc `rahmen-audit08-1219` est **rouge** sur 940486de62 → correctif seul `reprise/c2-seul-rahmen-audit08-1219` (438332cb79) |
| 24 | `concept:v2_audit_04_05_1219` | effet sur lageVoll (non nommé) | c2 — juste (« Lage » = tête + Lage complète, même écran) | pas de correction ; la table de la simulation nomme maintenant lageVoll |
| 26 | `concept:v2_liste_karte_1219` | effet sur lage (non nommé) | c2 — juste (la Lage complète est montée sous la tête de la Lage) | pas de correction ; même écran « Lage » |
| 29 | `concept:v2_wahrheit06_1219` | lage sans effet | c2 — juste (Tafel, avec n° 28 et n° 7) | pas de correction : la copie inventée n'a pas de chiffre que l'audit 06 change ; effet attendu sur données réelles |
| 41 | `concept:v2_ma_optionen_1219` | terrainMa sans effet | c2 — juste (« Heute, unter der Karte ») | défaut de la **scène** d'I113 (V2TerrainMa monté sans le relais `v2TerrainHeld`) ; corrigé dans le banc profils : effet visible, profil MA |
| 45 | `concept:v2_maxalter_1219` | lage/lageVoll sans effet, effet sur pilot | c2 — incomplète (« Quellen-Streifen » sans écran) | **corrigée** : nomme les écrans du `QuellenBand.jsx` (Lage complète, **Pilot**, Tafel, Ziel suchen réel, Terrain Leitung) ; sur la Lage, effet seulement avec données réelles |
| 47 | `concept:v2_population_1219` | pilot sans effet | c2 — incomplète (lecteur annoncé, jamais monté) | **corrigée** (constat) : `pilot/populationTor.js` n'a aucun importeur dans src → la valeur « population » n'agit nulle part ; verdict CORRIGER (`reprise/c2-population-1219`) |

## Profils, tailles, thèmes (banc `simulation-profile.chromium.test.mjs`, I133)

Pour chaque profil × largeur × thème, chaque scène est rendue sur la carte de base, puis chaque clé qui la touche (écran nommé par la fiche,
ou effet vu hors de lui) est allumée dans l'ordre, cumulativement : rendu avant / an / éteinte. Contrôles : `pageerror` 0, réseau 0, Rückweg
à l'octet, audit maquette (`pruefen` : défilement en largeur, contraste ≥ 4,5:1 (3:1 grand texte), px en ligne hors 1px, `<select>`,
« h », date AAAA-MM-JJ, boutons nommés, cibles ≥ 2,25rem au téléphone) — un écart n'est imputé à la clé que s'il n'existait pas avant elle sur la
même scène ; textes interdits (montant de paie, motif d'absence, ville, « h ») ; hors GF/Administrator : aucun montant en € nouveau ;
Mitarbeiter : sur son écran (terrainMa) aucun montant, aucun motif d'absence, aucune ville, aucun autre nom que le sien (« MA-T ») ;
Pilot : monté seulement pour chefin et master (fiches pilot_1219 et ecran_nutzen_1219), jamais pour un autre profil.

| Fuseau | Configurations | Rendus | pageerror | Réseau | Clés rouges | Clés avec écart CSS | Dérives moteur |
|---|---|---|---|---|---|---|---|
| UTC | 56 | 6664 | 0 | 0 | 0 | 1 | 0 |
| Europe/Berlin | 56 | 6664 | 0 | 0 | 0 | 1 | 0 |

### Rouges et écarts imputés à une clé

- n° 28 `concept:v2_ecran_tafel_1219` : 0 rouge(s), 112 écart(s) CSS.
  - CSS : chefin@360/hell lage : date AAAA-MM-JJ à l'écran (maquette : TT.MM.JJJJ) : 2026-12-18, 2026-12-18, 2026-12-18 (UTC)
  - CSS : chefin@360/dunkel lage : date AAAA-MM-JJ à l'écran (maquette : TT.MM.JJJJ) : 2026-12-18, 2026-12-18, 2026-12-18 (UTC)
  - CSS : chefin@390/hell lage : date AAAA-MM-JJ à l'écran (maquette : TT.MM.JJJJ) : 2026-12-18, 2026-12-18, 2026-12-18 (UTC)
  - CSS : chefin@390/dunkel lage : date AAAA-MM-JJ à l'écran (maquette : TT.MM.JJJJ) : 2026-12-18, 2026-12-18, 2026-12-18 (UTC)
  - CSS : chefin@414/hell lage : date AAAA-MM-JJ à l'écran (maquette : TT.MM.JJJJ) : 2026-12-18, 2026-12-18, 2026-12-18 (UTC)
  - CSS : chefin@414/dunkel lage : date AAAA-MM-JJ à l'écran (maquette : TT.MM.JJJJ) : 2026-12-18, 2026-12-18, 2026-12-18 (UTC)
  - … 106 de plus

### Dérives entre deux clés à écran (clés moteur) : aucune

### Déjà là AVANT la liste c2 (carte de base ; non imputé, à traiter par le propriétaire de l'écran)

- lage · CSS : date AAAA-MM-JJ à l'écran (maquette : TT.MM.JJJJ) : #-#-#, #-#-# — profils : chefin, master, teamleiter, einsatzleiter, verwaltung, disponent, mitarbeiter

Profil `mitarbeiter` : écrans montés (scène forcée) : lage, lageVoll, wochenplan, dossier, vergleich, krise, selbst, ueberwachung, stadt, terrainMa, ergebnis, mz ; non montés : pilot (Pilot : jamais pour un MA, voulu).
Les écrans du bureau montés de force pour le MA ne sont pas dans son app (menu par droits) : on y vérifie seulement qu'aucun montant, motif ou ville n'apparaît **à l'allumage** d'une clé.
- `init_logic$17` (cycle d'imports) : non rencontré ; le patch garde-cycles/01 n'a pas été appliqué.

## Rejeu sur le train (I129) : `reprise/c2-train-essai-1219` @ `cc32ec37b4`

Même ordre, même carte de base, mêmes bancs, sur la tête du train ; UTC 42 OK / 0 rouge(s) ; Europe/Berlin 42 OK / 0 rouge(s) (toutes les clés du train, cumulativement). Les clés ci-dessous étaient absentes de la tête de la pose.

| # | Clé | Écran(s) | Résultat | Profils × tailles × thèmes | Verdict |
|---|---|---|---|---|---|
| 48 | `concept:v2_zugang_1219` | lage, lageVoll, dossier, vergleich | OK | non joué | **EN ATTENTE (banc profils sur le train à jouer)** |

Toujours absentes du train : n° 23 `concept:v2_zugang_c1_1219`, n° 25 `concept:v2_audit_reste_1219`, n° 35 `concept:v2_ziel_haus_1219`, n° 36 `concept:v2_fristen_fragil_1219`, n° 42 `concept:v2_kontinuitaet_experte_1219`, n° 44 `concept:v2_zwei_tabs_c2_1219`, n° 49 `concept:v2_banc_croise_1219`, n° 50 `concept:v2_perf_1219`, n° 51 `v2audit:g7_vorpruefung_1218`, n° 52 `v2audit:k1_zweiter_1218`, n° 53 `concept:v2_pilot_p3_1219` → **EN ATTENTE** (train I129, integration).

## Pas à poser, Lohn/Projekte : restées AUS

| Clé | État dans l'ordre | Simulation |
|---|---|---|
| `concept:v2_bestaetigung_verantwortlich_1219` | en attente | AUS pendant toute la simulation (jamais dans la carte) |
| `concept:v2_zwilling_reel_1219` | en attente | AUS pendant toute la simulation (jamais dans la carte) |
| `concept:v2_zwilling_graphe_1219` | en attente | AUS pendant toute la simulation (jamais dans la carte) |
| `concept:v2_audit_18_20_1219` | à ne pas allumer | AUS pendant toute la simulation (jamais dans la carte) |
| `concept:v2_events_factures_1219` | à ne pas allumer | AUS pendant toute la simulation (jamais dans la carte) |
| `concept:v2_auftrag_ein_fakt_1219` | à ne pas allumer | AUS pendant toute la simulation (jamais dans la carte) |
| `concept:v2_alarm_vorrang_1219` | à ne pas allumer | AUS pendant toute la simulation (jamais dans la carte) |
| `concept:v2_entscheidung_anlegen_1219` | compte 1 | AUS pendant toute la simulation (jamais dans la carte) |
| `concept:v2_glossar_1219` | compte 1 | clé du compte 1 (ordre de C) : dans la carte de base |
| `concept:v2_projekte_deckel_1219` | à ne pas allumer | AUS pendant toute la simulation (jamais dans la carte) |

Retirées de la carte de base bien qu'« an » en prod ou dans une liste d'avant (paie/projets, « zweiter », ordre c2) : `concept:v2_auftrag_ein_fakt_1219`, `concept:v2_dossier_1218`, `concept:v2_entscheidung_anlegen_1219`, `concept:v2_events_factures_1219`, `concept:v2_projekte_deckel_1219`, `fix:rechnung_bezahlt_eine_quelle_1213`, `hotfix:projekte_lv_zuordnung_1214`, `vernetzung:luecken_projekte_1217`, `zwilling:lohn_pruefung_1213`.

## Rejouer

```
node scripts/c2-allumage/simulation.mjs --ordre
SIMULATION_AUS=<résultat.json> TZ=UTC npx vitest run scripts/c2-allumage/simulation-n.chromium.test.mjs --maxWorkers=1
SIMULATION_PROFIL_AUS=<profil.json> TZ=UTC npx vitest run scripts/c2-allumage/simulation-profile.chromium.test.mjs --maxWorkers=1
(les deux bancs aussi en TZ=Europe/Berlin ; sur le train : mêmes commandes dans un worktree de sa tête, ordre → simulation-ordre-train.json)
node scripts/c2-allumage/simulation.mjs --md <résultat UTC> <résultat Berlin> --profil <profil UTC> <profil Berlin> \
  --zug-ordre scripts/c2-allumage/simulation-ordre-train.json --zug-md <train UTC> <train Berlin> [--zug-profil …] --build "<build>"
```
