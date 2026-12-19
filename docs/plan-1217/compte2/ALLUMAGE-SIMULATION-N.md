# Simulation de l'ordre d'allumage du compte 2 sur la pose n (C2-ALLUMAGE-SIMULATION, lot I113, 19.12.2026)

**Généré** par `node scripts/c2-allumage/simulation.mjs --md <résultat>` à partir du banc
`scripts/c2-allumage/simulation-n.chromium.test.mjs`. Ne pas éditer à la main. **Rien n'est allumé** : aucune base, aucun hôte réel ;
`read_from` est simulé dans la page par le chemin des bancs (`_readFromFuerBank` + `schalterLeserSetzen`), toute requête
`http(s)` est coupée et comptée.

- Tête simulée : `436faa2846` (reprise/pose-1218-n-essai). Ordre lu : `origin/reprise/c2-allumage-n-final-1219:docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md`.
- Build factice : npx vite build EXIT 0, toutes VITE_SUPABASE_* factices, 0 hôte réel dans dist (tête 436faa2846).
- Carte de base (allumée **avant** la liste c2) : 276 clés (listes d'avant non EN ATTENTE, prod « an », COORD) ; retirées de la base : 40 (paie/projets, pont, « Ne PAS allumer », `concept:v2_dossier_1218`, « Pas à poser »).
- Toujours AUS : `concept:v2_alarm_vorrang_1219`, `concept:v2_audit_18_20_1219`, `concept:v2_auftrag_ein_fakt_1219`, `concept:v2_bestaetigung_verantwortlich_1219`, `concept:v2_dossier_1218`, `concept:v2_entscheidung_anlegen_1219`, `concept:v2_ergebnis_1218`, `concept:v2_events_factures_1219`, `concept:v2_modell_1218`, `concept:v2_projekte_deckel_1219`, `concept:v2_zwilling_graphe_1219`, `concept:v2_zwilling_reel_1219`, `vernetzung:pont_1218`, `vernetzung:wirkung_lohn_1217`, `vernetzung:wirkung_projekte_1217`.
- Largeurs : 390 et 1280 CSS-px. Horloge figée (`page.clock.setFixedTime`) : 2026-12-18T09:00:00Z.
- Scènes : 13 écrans réels (scène du banc C2-ZUGANG, données INVENTÉES).

Pour chaque clé simulée, dans l'ordre et cumulativement (les clés d'avant restent « an ») : sur chaque scène et chaque largeur,
rendu **avant**, rendu clé **an** (remontage complet = « recharger »), puis rendu clé **éteinte** : `pageerror` = 0, requêtes = 0,
écran monté (ancre attachée) pour les écrans que la fiche nomme, aucun texte interdit **nouveau** (montant de paie, motif d'absence,
ville d'un Mitarbeiter, « h » au lieu de « Std. »), et **Rückweg** : le DOM éteint = le DOM d'avant, à l'octet.

## Résultat

**39 OK, 0 rouge(s)**, 14 non simulées (absentes de la tête, ou AUS par condition / Lohn-Projekte).
Fuseaux joués : UTC 39 OK / 0 rouge(s), pageerror 0, réseau 0 ; Europe/Berlin 39 OK / 0 rouge(s), pageerror 0, réseau 0.
pageerror total : 0 ; requêtes réseau : 0 ; scènes instables (deux rendus identiques différents) : aucune.

« Effet visible » : scènes dont le DOM change quand la clé passe à « an » (1280 ; « aucun » = l'app reste identique à l'octet).

| Bloc | # | Clé | Écran(s) | 390 | 1280 | Effet visible | Résultat |
|---|---|---|---|---|---|---|---|
| 1 | 1 | `concept:v2_antwort_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 2 | `concept:v2_arbeit_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 3 | `concept:v2_audit11_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 4 | `concept:v2_audit_12_1219` | mz | OK | OK | aucun | OK (I94 (9430a45e28) dans la tête) |
| 1 | 5 | `concept:v2_audit_14_15_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 6 | `concept:v2_bildschirme_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 7 | `concept:v2_chiffres_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 8 | `concept:v2_equipe_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 9 | `concept:v2_faisable_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 10 | `concept:v2_messen_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 11 | `concept:v2_modell_ebenen_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 12 | `concept:v2_niveau4_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 13 | `concept:v2_versprechen_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 14 | `concept:v2_verstehen_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 15 | `concept:v2_zeit_audit13_1219` | wochenplan | OK | OK | aucun | OK |
| 1 | 16 | `concept:v2_zeit_genau_1219` | wochenplan | OK | OK | aucun | OK |
| 1 | 17 | `concept:v2_ziel_rahmen_1219` | vergleich | OK | OK | aucun | OK |
| 1 | 18 | `concept:v2_ressource_rueckkehr_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 19 | `concept:v2_neuberechnen_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 20 | `concept:v2_vergleich_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 21 | `concept:v2_signal_eintraege_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 22 | `concept:v2_signal_zyklus_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 23 | `concept:v2_zugang_c1_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 1 | 24 | `concept:v2_audit_04_05_1219` | lage, wochenplan, dossier, vergleich, krise, stadt | OK | OK | lageVoll, stadt | OK |
| 1 | 25 | `concept:v2_audit_reste_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 1 | 26 | `concept:v2_liste_karte_1219` | lageVoll | OK | OK | lage, lageVoll | OK |
| 1 | 27 | `concept:v2_stammqualitaet_1219` | lage | OK | OK | lage | OK |
| 1 | 28 | `concept:v2_ecran_tafel_1219` | lage | OK | OK | lage | OK |
| 1 | 29 | `concept:v2_wahrheit06_1219` | lage | OK | OK | aucun | OK |
| 1 | 30 | `concept:v2_ecran_zeit_1219` | wochenplan | OK | OK | wochenplan | OK |
| 1 | 31 | `concept:v2_ecran_choix_1219` | vergleich | OK | OK | vergleich | OK |
| 1 | 32 | `concept:v2_inverse_1219` | vergleich | OK | OK | vergleich | OK |
| 1 | 33 | `concept:v2_inverse_reel_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 1 | 34 | `concept:v2_abwaegung_rang_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 1 | 35 | `concept:v2_ziel_haus_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 1 | 36 | `concept:v2_fristen_fragil_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 1 | 37 | `concept:v2_ressourcen_1219` | krise | OK | OK | krise | OK |
| 1 | 38 | `concept:v2_pilot_1219` | pilot | OK | OK | pilot | OK |
| 1 | 39 | `concept:v2_ecran_nutzen_1219` | pilot | OK | OK | pilot | OK |
| 1 | 40 | `concept:v2_audit_10_4_1219` | mz | OK | OK | mz | OK |
| 1 | 41 | `concept:v2_ma_optionen_1219` | terrainMa | OK | OK | aucun | OK |
| 1 | 42 | `concept:v2_kontinuitaet_experte_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 1 | 43 | `zwilling:chat_ereignis_1219` | moteur : toutes (13) | OK | OK | aucun | OK |
| 1 | 44 | `concept:v2_zwei_tabs_c2_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 2 | 45 | `concept:v2_maxalter_1219` | lage, lageVoll | OK | OK | pilot | OK |
| 2 | 46 | `concept:v2_pilot_profil_1219` | pilot | OK | OK | pilot | OK |
| 2 | 47 | `concept:v2_population_1219` | pilot | OK | OK | aucun | OK |
| 3 | 48 | `concept:v2_zugang_1219` | lage, lageVoll, dossier, vergleich | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 3 | 49 | `concept:v2_banc_croise_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 3 | 50 | `concept:v2_perf_1219` | — | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |
| 3 | 51 | `v2audit:g7_vorpruefung_1218` | — | — | — | — | non simulée : correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) pas posé : zweiterStand.js importe encore lib/rechte.js → AUS |
| 3 | 52 | `v2audit:k1_zweiter_1218` | — | — | — | — | non simulée : correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) pas posé : zweiterStand.js importe encore lib/rechte.js → AUS |
| 4 | 53 | `concept:v2_pilot_p3_1219` | pilot | — | — | — | non simulée : fiche ou lecteur absents de la tête : branche pas encore posée |

## Observations (pas des rouges)

- Écran nommé par la fiche, mais DOM inchangé à l'allumage (effet attendu ailleurs, profil, données réelles ou relais du compte 1) : n° 4 `concept:v2_audit_12_1219` (mz) ; n° 15 `concept:v2_zeit_audit13_1219` (wochenplan) ; n° 16 `concept:v2_zeit_genau_1219` (wochenplan) ; n° 17 `concept:v2_ziel_rahmen_1219` (vergleich) ; n° 29 `concept:v2_wahrheit06_1219` (lage) ; n° 41 `concept:v2_ma_optionen_1219` (terrainMa) ; n° 45 `concept:v2_maxalter_1219` (lage, lageVoll) ; n° 47 `concept:v2_population_1219` (pilot).
- Effet visible sur un écran que la fiche ne nomme pas : n° 24 `concept:v2_audit_04_05_1219` → lageVoll ; n° 26 `concept:v2_liste_karte_1219` → lage ; n° 45 `concept:v2_maxalter_1219` → pilot.
- Les scènes sont jouées avec le profil `chefin` (comme le banc C2-ZUGANG) ; l'écran du Mitarbeiter (n° 41) n'est donc pas vu avec un compte MA.
- `init_logic$17` (cycle d'imports) : non rencontré ; le patch garde-cycles/01 n'a pas été appliqué.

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
node scripts/c2-allumage/simulation.mjs --md <résultat.json>
```
