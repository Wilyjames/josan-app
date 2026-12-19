# Allumage des clés du COMPTE 2 après la pose n — ordre prouvé (C2-ALLUMAGE-POSE-N, lot I39, 19.12.2026)

Fenêtre C2-ALLUMAGE-POSE-N du compte 2. **Ce document n'allume rien.** Le compte 2 ne pose aucune clé read_from, ni en prod ni
en staging : c'est la COORDINATION 1 qui allume, **après la pose n**, dans l'ordre ci-dessous. Aucun fichier de paie ouvert.

## Ce qui a été lu

| Source | Ref @ sha | Rôle |
|---|---|---|
| Pose n à blanc | `origin/reprise/pose-1218-n-essai` @ e19e77461b (C2-ALLUMAGE-N-FINAL I93 ; I81 : 101168038d ; I39 : a0648d2d71) | colonne « Dans n » : fiche ET lecteur présents dans la pose |
| Intégration c2 (tête la plus récente) | `origin/reprise/c2-integration-1219` @ 16d58517dd (I93 ; I81 : 4c34e80f29 ; I39 : f9d48721f7) | 11 clés c2 pas encore dans la pose n |
| C2-ZUGANG-C1 (F41) | `origin/reprise/c2-zugang-c1-1219` @ c6ed9a0a3b (I81 : 0e97524152) | `concept:v2_zugang_c1_1219` (branche sur la pose m) |
| C2-KONTINUITAET-EXPERTE (F38) | `origin/reprise/c2-kontinuitaet-experte-1219` @ 552a36ae5a | `concept:v2_kontinuitaet_experte_1219` (branche sur la pose m) |
| C2-168-APPELANT (F29) | `origin/reprise/c2-168-appelant-1219` @ 1e0c4e75f3 | `concept:v2_neuberechnen_1219` — I93 : 9b3f90e410 est **dans la pose n** (fiche et lecteur) |
| C2-CORRIGE-DELTA-N (I70) | `origin/reprise/c2-corrige-delta-n-1219` @ a463b2d3c3 | `concept:v2_alarm_vorrang_1219` (doublon de I94 : à ne pas allumer) et `concept:v2_pilot_p3_1219` (n° 53) ; pas encore dans la pose n. Reste utile pour D-1/D-2/D-3, **sans** sa partie code alarm_vorrang ; n'est pas une condition d'allumage (I93-bis) |
| C2-ZUGANG-CLE-N (I95) | `origin/reprise/c2-zugang-cle-n-1219` @ c269a4e2a3 | version clé de `concept:v2_zugang_1219` (n° 48), lue en priorité ; à poser avec `reprise/zugang-c1-motif-1219` @ d3cc25dafe (I93-bis) |
| C2-A17-GELD (A17) | `origin/reprise/c2-a17-geld-1219` @ 6aa6923afe | `concept:v2_auftrag_ein_fakt_1219` — dans la pose n ; clé de **projets** : « Pas à poser » |
| C2-APPELANTS-A (I78, A5) | `origin/reprise/c2-appelants-a-1219` @ 9534a7b60c | appelant `mitRahmenLeser` de `concept:v2_audit_14_15_1219` (n° 5, déjà dans n) — pas encore dans la pose n |
| Listes d'avant | `docs/plan-1217/audit/ALLUMAGE-ORDRE.md` (liste corrigée, 30 clés) puis `allumage-pose-n.md` (`reprise/plan-1217` @ b03fd10c23) | prérequis comptés comme allumés **avant** cette liste (sauf les lignes EN ATTENTE) |
| État de prod | `scripts/c2-allumage/prod-an-extrait-n.json` (ist-prod.json, 20:30Z) + `allumages-coord-n.json` | 8 allumages de COORD ; `vernetzung:wirkung_projekte_1217` **éteinte** à 23:02Z (REPONSES 23:45) |

Clés lues dans les sources : `node scripts/c2-allumage/pruefen.mjs --pose=n --check docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md`
lit chaque commit par `git cat-file` (aucun checkout). Les fichiers de paie sont écartés **sur leur nom, avant lecture**.

**Compte (mise à jour C2-ALLUMAGE-N-FINAL I93, pose n essai e19e77461b) : 61 clés `*_1219` dans le code des sources** (58 du
compte 2, 3 du compte 1 que l'outil voit aussi). Clés c2 nées depuis 4131c4860a : voir « Clés c2 nées depuis 4131c4860a » plus bas.
- **53 dans l'ordre** (I93 : + n° 53 `concept:v2_pilot_p3_1219`) ; `concept:v2_neuberechnen_1219` (n° 19) est entrée dans la pose n ;
  41 « Dans n » oui, 12 non. n° 4 seulement avec I94 ; n° 51 et 52 seulement après le correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) posé (décisions COORD 2 ; I100 arrêté).
- **10 pas à poser** : 5 + `concept:v2_auftrag_ein_fakt_1219` (projets) + `concept:v2_alarm_vorrang_1219` (doublon de I94) + 3 clés du
  compte 1 (ordre de C, table à part).

Compte précédent (C2-A-PARTIELS I81, pose n essai 101168038d) : 55 clés c2 `*_1219` dans le code des sources.
- **52 dans l'ordre** : 50 clés c2 (38 dans la pose n à blanc, 12 absentes : n° 19, 23, 25, 33, 34, 35, 36, 42, 44, 48, 49, 50), plus 2 clés du compte 1 ajoutées pour l'audit **A28** (n° 51 `v2audit:g7_vorpruefung_1218`, n° 52 `v2audit:k1_zweiter_1218`, déjà dans allumage-pose-n.md 14.12 / 14.13 de C : l'ordre de C fait foi).
- **5 pas à poser** : 3 en attente (absentes de n) et 2 à ne pas allumer (présentes dans n).

## Règles suivies

- **Aucune clé « Ne PAS allumer »** : `concept:v2_modell_1218` et `concept:v2_ergebnis_1218` ne sont dans aucune ligne, ni comme
  clé ni comme prérequis. Aucune fiche c2 `*_1219` ne porte cette mention (contrôle (f)).
- **Aucune clé qui dépend de `vernetzung:pont_1218`**, même indirectement (contrôle (h) : fermeture des dépendances de la table, des
  fiches et du code). Le pont reste AUS : `wirkung_projekte_1217` est éteinte, mais le pont attend la décision du compte 1.
- **Lohn/Projekte : manuell.** Aucune clé de paie ni de projets. `concept:v2_events_factures_1219` (Rechnung, Auftrag geändert) et
  `concept:v2_audit_18_20_1219` (prix et périmètre des projets) sont écartées.
- Une clé dont le prérequis est EN ATTENTE ou non allumé n'est pas dans l'ordre : elle est dans « Pas à poser ».
- Toutes les fiches de l'ordre portent **`**Profil**`**, **« Empfehlung: an »** et **`**Rückweg**`** (contrôles (p) et (f)).

## Ordre conseillé (53 clés)

Les colonnes Profil et Rückweg résument la fiche `docs/schalter/<clé>.md` de la source indiquée. « octet » veut dire : clé
absente, l'app est identique à l'octet, prouvé par le banc cité dans la fiche. Risques : **MA** = fuite vers un compte
Mitarbeiter ; **403** = appel refusé par le serveur ; **perf** = calcul ou chargement en plus ; **paie**.

| # | Clé | Profil | Prérequis | Empfehlung | Rückweg | Dans n | Risque à l'allumage |
|---|-----|--------|-----------|------------|---------|--------|---------------------|
| 1 | `concept:v2_antwort_1219` | kein Bildschirm, Motor (Disposition, Einsatzleitung, Bauleitung) | — | an | `antwortPruefen` rend `null` ; octet | oui | aucun : aucun écran ne l'importe (sans effet visible). MA non. 403 non. perf : seulement si appelé. paie non |
| 2 | `concept:v2_arbeit_1219` | kein Bildschirm, Motor für die 15 Büro-Profile | — | an | `profil` et `alle` rendent `null` ; octet | oui | aucun (moteur, lu par `pilot/plan.js`) ; MA non ; 403 non ; paie non (Lohnbuchhaltung = profil compté, aucun montant) |
| 3 | `concept:v2_audit11_1219` | kein Bildschirm, Motor (Büro-Profile §11) | — | an | les 5 entrées de `arbeit11Tor.js` rendent `null` ; octet | oui | aucun (sans effet visible) |
| 4 | `concept:v2_audit_12_1219` | Büro-Profile mit V2-Signalen in „Mein Zwilling“ | — | an | `signaleNachAudit12` = `signaleBilden` ; octet | oui (pose n essai 101168038d, n°71 vague 6 ; `reprise/c2-audit-12-1219` @ 2dec4196a6) | aucun tant que `anschluss/signale.js` (compte 1) ne le monte pas ; GF reçoit l'escalade seulement à l'échéance ; **I93 (décision COORD 2) : allumable SEULEMENT avec I94** (`reprise/c2-audit12-gf-1219` @ 9430a45e28 fusionnée : la GF garde l'alerte Arbeitsunfall / Gesundheit) — sans I94, **AUS** |
| 5 | `concept:v2_audit_14_15_1219` | kein Bildschirm, Motor (Dossier : Einsatzleitung, Disposition, GF) | — | an | `{ aktiv: false }`, `mitRahmen` même objet ; octet | oui | aucun ; moteurs aktiviert (dossier, ausfuehrung) inchangés ; I93 : son appelant `mitRahmenLeser` (A5, `reprise/c2-appelants-a-1219` @ 9534a7b60c + patch 01 `anschluss/assistent.js` du compte 1) n'est pas dans n : allumable, mais sans effet visible avant |
| 6 | `concept:v2_bildschirme_1219` | kein Bildschirm, Motor | — | an | entrées `null` ; octet | oui | aucun (sans effet visible) |
| 7 | `concept:v2_chiffres_1219` | kein Bildschirm, Rechtefilter V2 | — | an | octet | oui | aucun seul ; prérequis de la Tafel (n° 28) |
| 8 | `concept:v2_equipe_1219` | kein Bildschirm, Motor | — | an | octet | oui | aucun ; « Sperren » sans motif (règle absences) |
| 9 | `concept:v2_faisable_1219` | kein Bildschirm, Motor (Disposition, Bauleitung, GF) | — | an | octet | oui | perf : 6 personnes calculées par demande au plus (borne de la fiche) |
| 10 | `concept:v2_messen_1219` | GF, Administrator (Kennzahlen) | — | an | octet | oui | aucun (sans écran avant n° 39) |
| 11 | `concept:v2_modell_ebenen_1219` | kein Bildschirm, alle Büro-Profile | — | an | octet | oui | aucun ; « Warum? » reste à l'écran du compte 1 |
| 12 | `concept:v2_niveau4_1219` | kein Bildschirm, Motor (GF, Einsatzleitung, Disposition) | — | an | octet ; `ausfuehrung` même sortie | oui | aucun |
| 13 | `concept:v2_versprechen_1219` | kein Bildschirm, Motor | — | an | octet | oui | aucun |
| 14 | `concept:v2_verstehen_1219` | kein Bildschirm, Motoren | — | an | octet | oui | aucun |
| 15 | `concept:v2_zeit_audit13_1219` | Profile mit Ansicht „plan“ ; MA nur sich selbst | — | an | entrées `null` ; `zeitachse.js` inchangé | oui | MA : seulement lui-même (garde de la fiche) ; sans écran |
| 16 | `concept:v2_zeit_genau_1219` | Profile mit Ansicht „plan“ ; MA nur sich selbst | — | an | octet | oui | MA : seulement lui-même ; prérequis de n° 30 |
| 17 | `concept:v2_ziel_rahmen_1219` | GF, Administrator (Beträge) ; andere Büro-Profile ohne Beträge | — | an | octet | oui | montants : GF et Administrator seulement ; aucun MA ; paie non |
| 18 | `concept:v2_ressource_rueckkehr_1219` | Disposition, Fuhrpark, Material | `concept:signale_v2_1216` | an | `rueckkehr` rend `null`, signal absent | oui | MA : jamais le motif (« wieder da ab ») ; sans écran : effet = le signal seulement |
| 19 | `concept:v2_neuberechnen_1219` | kein eigener Bildschirm, Büro-Profile mit Dossier | `concept:signale_v2_1216` | an | `neuBewerten168` = `zeit/vertraege.js#neuBewerten` ; octet | oui (I93 : 9b3f90e410 dans la pose n e19e77461b) | aucun tant que la ligne d'appel dans `anschluss/echt.js` (compte 1) manque ; l'entrée de signal `v2_freigabe_neu_pruefen` est déjà dans la pose n |
| 20 | `concept:v2_vergleich_1219` | GF, Administrator, Einsatzleiter | `concept:signale_v2_1216` | an | octet | oui | aucun écran ; signal du type V2 vers le bureau seulement |
| 21 | `concept:v2_signal_eintraege_1219` | kein Bildschirm, Signale (Einsatzleitung, Teamleitung, Statistik) | `concept:signale_v2_1216` | an | les 4 types absents de `signalPlan.js` | oui | MA non ; Lohn nie ; budget signaux : chaque type apporte son pas (REPONSES 23:05) |
| 22 | `concept:v2_signal_zyklus_1219` | kein Bildschirm, „Meine Signale“ | `concept:v2_signal_zustaende_1218` | an | marques d'avant (R4 seul) | oui | aucun ; « gelesen » et « übernommen » jamais déduits |
| 23 | `concept:v2_zugang_c1_1219` | Büro-Profile der V2-Bildschirme (Telefon) | — | an | `ZugangC1Stil` rend `null` ; octet (empreintes pose m) | non — `reprise/c2-zugang-c1-1219` @ 0e97524152 | aucun : tailles de cibles au téléphone seulement |
| 24 | `concept:v2_audit_04_05_1219` | wie die Hosts (Lage, Wochenplan, Dossier, Vergleich, Krise, Stadt) | `concept:v2_ecran_lage_1217` | an | `ArbeitsstandMarke` rend `null` ; octet | oui | aucun ; ni noms ni montants |
| 25 | `concept:v2_audit_reste_1219` | Vergleich (GF, Disposition, Einsatzleitung) | `concept:v2_audit_04_05_1219` ; `concept:v2_ecran_vergleich_1217` | an | octet | non — `reprise/c2-integration-1219` | aucun : la ligne « Neu berechnet » seulement |
| 26 | `concept:v2_liste_karte_1219` | GF, Administrator | `concept:v2_ecran_lage_1217` ; `concept:v2_ecran_lage_voll_1218` | an | la liste d'hier ; octet | oui | MA non ; aucune géographie ni ville (plan schématique) |
| 27 | `concept:v2_stammqualitaet_1219` | Büro (Disposition, Verwaltung, GF, Administrator) | `concept:v2_ecran_lage_1217` ; `concept:signale_v2_1216` | an | rien affiché, signal absent | oui | MA non ; noms seulement avec `buero` ; signal digest |
| 28 | `concept:v2_ecran_tafel_1219` | Büro-Profile der Lage V2 | `concept:v2_chiffres_1219` ; `concept:v2_ecran_lage_1217` | an | octet | oui | MA non ; perf : un tableau en plus sous la Lage |
| 29 | `concept:v2_wahrheit06_1219` | Tafel der Kennzahlen (Rechtefilter V2) | `concept:v2_ecran_tafel_1219` ; `concept:v2_chiffres_1219` | an | octet | oui | aucun |
| 30 | `concept:v2_ecran_zeit_1219` | Bürokonten des Wochenplans V2 ; MA nur sich selbst | `concept:v2_zeit_genau_1219` ; `concept:v2_ecran_wochenplan_1217` | an | octet | oui | MA : seulement lui-même ; aucun motif d'absence |
| 31 | `concept:v2_ecran_choix_1219` | Zwilling-Steuerung › Vergleich (mêmes profils) | `concept:v2_ecran_vergleich_1217` ; `concept:v2_faisable_1219` | an | octet | oui | aucun ; exemple fictif du ch. 09 |
| 32 | `concept:v2_inverse_1219` | GF, Administrator | `concept:v2_ecran_vergleich_1217` | an | octet | oui | aucun ; coûts « nicht gemessen » |
| 33 | `concept:v2_inverse_reel_1219` | Büro-Profile des Vergleichs (ohne Beträge) ; GF, Administrator | `concept:v2_inverse_1219` ; `concept:v2_echte_daten_1217` | an | octet | non — `reprise/c2-integration-1219` | montants : GF et Administrator seulement ; données réelles (après echte_daten) |
| 34 | `concept:v2_abwaegung_rang_1219` | GF, Administrator, Disposition | `concept:v2_ecran_choix_1219` ; `concept:v2_inverse_reel_1219` | an | `abwaegenMitSchalter` = `abwaegen` ; octet | non — `reprise/c2-integration-1219` | aucun |
| 35 | `concept:v2_ziel_haus_1219` | Büro-Profile der Szenarien | `concept:v2_ecran_choix_1219` ; `concept:v2_inverse_reel_1219` | an | `sucheFuer()` = `zielSuche` ; octet | non — `reprise/c2-integration-1219` | aucun ; repos 11 Std. dans les deux sens |
| 36 | `concept:v2_fristen_fragil_1219` | Büro-Profile der Krise (Ansicht „plan“) | `concept:v2_ecran_krise_1217` | an | `fristenDazu(el)` rend l'hôte ; octet | non — `reprise/c2-integration-1219` | perf : écran chargé à la demande seulement |
| 37 | `concept:v2_ressourcen_1219` | Profile der Krise (Ansicht „plan“) | `concept:v2_ecran_krise_1217` | an | porte `null` ; `ressourcen_1216` inchangée | oui | aucun ; « nicht gelesen » sur données réelles |
| 38 | `concept:v2_pilot_1219` | GF, Administrator (lecture) | `concept:signale_v2_1216` | an | « Übersicht » à l'octet | oui | aucun ; écran « Pilot » en lecture |
| 39 | `concept:v2_ecran_nutzen_1219` | GF, Administrator | `concept:v2_pilot_1219` ; `concept:v2_messen_1219` ; `concept:v2_niveau4_1219` | an | octet | oui | aucun ; « nicht gemessen » sans moteur |
| 40 | `concept:v2_audit_10_4_1219` | Büro-Profile mit „mein_zwilling“ (nur eigene Rolle) | `concept:v2_ecran_mz_1217` | an | `mitAudit104` rend l'élément d'hier ; octet | oui (pose n essai 101168038d ; `reprise/c2-audit-10-4-1219` @ 4ba33dd918, 4 remarques de 23:00 faites) | sans effet tant que le relais `mitAudit104` (compte 1, `tagesbericht/index.js`) n'est pas monté ; paie : `zielPur.js` sans `koordination/logic.js` |
| 41 | `concept:v2_ma_optionen_1219` | **Mitarbeiter** (Heute, sous sa carte) | `concept:v2_ecran_terrain_1217` | an | rien monté ; octet | oui | **MA : écran du MA lui-même** (ses options seulement, pas dans la vue prêtée) — à vérifier avec un compte MA de test |
| 42 | `concept:v2_kontinuitaet_experte_1219` | Büro-Profile der Zwilling-Steuerung | `concept:v2_ecran_steuerung_1218` ; `concept:v2_ecran_szenarien_1218` ; `concept:v2_ecran_modi_1218` | an | paramètres d'adresse ignorés ; octet | non — `reprise/c2-kontinuitaet-experte-1219` @ 552a36ae5a | aucun ; volet Büro/Strategie complet seulement avec `concept:v2_zwilling_echt_1218` (EN ATTENTE) |
| 43 | `zwilling:chat_ereignis_1219` | Einsatzleiter, Projektmanager (Empfänger) ; Büro löst aus | `zwilling:ein_zustand_1213` ; `zwilling:q2_konzept_1213` (migration posée : 20261219503600) | an | `zwilling_chat_ereignis_an()` faux ; inverse `supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql` | oui | **serveur** ; **403** : `zwilling_ereignis_melden` refusé à MA et sans profil, garde client (AUDIT-403-C2) ; ne pas allumer avant F55 (R10) et l'entrée ETAT-CIBLE (t12) |
| 44 | `concept:v2_zwei_tabs_c2_1219` | Büro-Profile der Problem-Meldungen | `zwilling:chat_ereignis_1219` ; `zwilling:ein_zustand_1213` | an | onglets comme avant | non — `reprise/c2-integration-1219` | aucun : elle empêche une écriture muette, n'en ajoute pas |
| 45 | `concept:v2_maxalter_1219` | Büro mit Planrecht (Quellen-Streifen) | `concept:v2_quellen_zeit_1218` ; `concept:v2_echte_daten_1217` (accord des propriétaires des sources) | an | `maxAlterFuer()` rend `{}` | oui | **accord** : une source « veraltet » met un écran en doute ; correctif useMemo (F33) sur `reprise/c2-montages-1219` @ b64f7bc5ef |
| 46 | `concept:v2_pilot_profil_1219` | GF, Administrator (carte) ; wirkt je Profil | `concept:v2_pilot_1219` (décision de la GF, phase Pilot auf Lesen) | an | `sichtbarFuer` = `read_from === "an"` | oui | **décision GF** ; aucun droit élargi (« Recht fehlt ») |
| 47 | `concept:v2_population_1219` | 15 Büro-Profile, nie Mitarbeiter | `concept:v2_pilot_profil_1219` (décision de la GF) | an | rien n'ouvre « population » | oui | **décision GF** ; définition vide = personne ; MA jamais |
| 48 | `concept:v2_zugang_1219` | alle Profile, die schon einen V2-Bildschirm sehen (dieselben Rechte) | — | an | `ansicht/stil.js` et `lage/stil.js` de la base ; octet | non — `reprise/c2-zugang-cle-n-1219` @ c269a4e2a3 (I95, avec `reprise/zugang-c1-motif-1219` @ d3cc25dafe) | aucun : cibles tactiles au téléphone seulement ; MA non ; 403 non ; paie non (I81 : clé arrivée sur c2-integration après I39 ; I93-bis : version clé de I95) |
| 49 | `concept:v2_banc_croise_1219` | Büro-Profile mit „Ziel suchen“ (Geschäftsführung, Disposition) | — | an | `sucheFuer()` n'appelle pas `zielSucheKreuz` ; octet | non — `reprise/c2-integration-1219` @ 4c34e80f29 | aucun (règle de calcul du jumeau, client seulement) ; MA non ; paie non (I81) |
| 50 | `concept:v2_perf_1219` | kein eigener Bildschirm — alle Profile mit V2-Verdikten | — | an | `personalPruefen` sans `schnell` ; octet | non — `reprise/c2-integration-1219` @ 4c34e80f29 | **perf** seulement en mieux (même sortie, moins de temps) ; MA non ; paie non (I81) |
| 51 | `v2audit:g7_vorpruefung_1218` | Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — wer ein Dossier entscheidet | `concept:v2_dossier_1218` (allumage-pose-m 7) ; migration `20261218540200` posée | an | RPC 55000 avant toute lecture ; `entscheiden` comme avant | oui | **serveur** ; clé du compte 1 : même ligne que allumage-pose-n.md **14.12** (C) — A28 ; l'ordre de C fait foi ; **condition préalable (COORD 2) : correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) posé** (I100 arrêté, zweiterStand pris par C1, A60/RACCORD) — `keine-paie` rouge sur la pose n e19e77461b (`zweiterStand.js` → `rechte.js` → paie) |
| 52 | `v2audit:k1_zweiter_1218` | Büro mit Zwilling-Regler (wer stockt / entscheidet, Leitung) | `concept:v2_dossier_1218` (allumage-pose-m 7) ; migration `20261218550000` posée | an | RPC 55000 avant toute lecture ; le client n'appelle rien | oui | **serveur** ; aucun écran (bouton « Zweite Verantwortung » à venir) ; clé du compte 1 : allumage-pose-n.md **14.13** (C) — A28 ; l'ordre de C fait foi ; **condition préalable (COORD 2) : correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) posé** (I100 arrêté, zweiterStand pris par C1, A60/RACCORD) — `keine-paie` rouge sur la pose n e19e77461b (`zweiterStand.js` → `rechte.js` → paie) |
| 53 | `concept:v2_pilot_p3_1219` | Geschäftsführung, Administrator (Bildschirm „Pilot“, nur lesen) ; andere Profile nichts | `concept:v2_pilot_1218` (allumage-pose-n.md 7) | an | `p3Messung()` rend `null` ; P3 « nicht gemessen → unklar » ; octet | non — `reprise/c2-pilot-p3-1219` @ cc7e048099 (aussi dans `reprise/c2-corrige-delta-n-1219`) | aucun ; lecture seule des verdicts de recette (« im Betrieb nicht gemessen ») ; MA non ; 403 non ; paie non (I93 : clé c2 de I21 vue par l'outil grâce à la source corrige-delta-n) |

Pourquoi cet ordre :
- **1 à 17** : des moteurs purs, sans écran. Ils ne changent rien de visible et rendent `null` ou l'objet d'avant sans leur clé.
  On peut les allumer en un seul bloc.
- **18 à 22** : des signaux (catalogue `signale1216/signalPlan.js`), après `concept:signale_v2_1216` (« an » en prod).
- **23 à 42** : des écrans montés sur des hôtes. Chacun vient **après** son hôte : écrans des listes d'avant (Lage, Wochenplan,
  Vergleich, Krise, MZ, Terrain, Steuerung, Szenarien, Modi) et moteurs ci-dessus (19 → 28, 16 → 30, 9 → 31, 32 → 33…).
- **43 et 44** : la seule clé lue au serveur, puis son garde-fou « deux onglets ».
- **45 à 47** : en dernier, sur **accord** (sources) ou **décision de la Geschäftsführung** (phase « Pilot auf Lesen »).
- **48 à 52** (ajout I81) : trois clés c2 arrivées après I39 (sans prérequis), puis les deux clés du compte 1 de l'audit A28, après `concept:v2_dossier_1218`.
- **53** (ajout I93) : le critère P3 du Pilot (après `concept:v2_pilot_1218`), une fois sa branche posée.
  `concept:v2_alarm_vorrang_1219` n'est plus dans l'ordre : doublon de I94 (décision COORD 2), voir « Pas à poser ».

## Bloc read_from — À NE PAS POSER PAR NOUS

Le compte 2 ne pose rien. Ce bloc est pour la COORDINATION 1, **après la pose n**, une fois les deux listes d'avant allumées.

Bloc 1, sans décision (n° 1 à 44) :

```
concept:v2_antwort_1219
concept:v2_arbeit_1219
concept:v2_audit11_1219
concept:v2_audit_12_1219
concept:v2_audit_14_15_1219
concept:v2_bildschirme_1219
concept:v2_chiffres_1219
concept:v2_equipe_1219
concept:v2_faisable_1219
concept:v2_messen_1219
concept:v2_modell_ebenen_1219
concept:v2_niveau4_1219
concept:v2_versprechen_1219
concept:v2_verstehen_1219
concept:v2_zeit_audit13_1219
concept:v2_zeit_genau_1219
concept:v2_ziel_rahmen_1219
concept:v2_ressource_rueckkehr_1219
concept:v2_neuberechnen_1219
concept:v2_vergleich_1219
concept:v2_signal_eintraege_1219
concept:v2_signal_zyklus_1219
concept:v2_zugang_c1_1219
concept:v2_audit_04_05_1219
concept:v2_audit_reste_1219
concept:v2_liste_karte_1219
concept:v2_stammqualitaet_1219
concept:v2_ecran_tafel_1219
concept:v2_wahrheit06_1219
concept:v2_ecran_zeit_1219
concept:v2_ecran_choix_1219
concept:v2_inverse_1219
concept:v2_inverse_reel_1219
concept:v2_abwaegung_rang_1219
concept:v2_ziel_haus_1219
concept:v2_fristen_fragil_1219
concept:v2_ressourcen_1219
concept:v2_pilot_1219
concept:v2_ecran_nutzen_1219
concept:v2_audit_10_4_1219
concept:v2_ma_optionen_1219
concept:v2_kontinuitaet_experte_1219
zwilling:chat_ereignis_1219
concept:v2_zwei_tabs_c2_1219
```

Bloc 2, sur accord ou décision de la Geschäftsführung (n° 45 à 47) :

```
concept:v2_maxalter_1219
concept:v2_pilot_profil_1219
concept:v2_population_1219
```

Bloc 3, sans décision, ajouté par C2-A-PARTIELS (I81) (n° 48 à 52). Il ne dépend pas du bloc 2. 51 et 52 sont des clés du compte 1 (A28) : déjà dans allumage-pose-n.md 14.12 / 14.13, l'ordre de C fait foi, ne pas les poser deux fois :

```
concept:v2_zugang_1219
concept:v2_banc_croise_1219
concept:v2_perf_1219
v2audit:g7_vorpruefung_1218
v2audit:k1_zweiter_1218
```

Bloc 4, sans décision, ajouté par C2-ALLUMAGE-N-FINAL (I93) (n° 53). Seulement une fois `reprise/c2-pilot-p3-1219` posée :

```
concept:v2_pilot_p3_1219
```

Conditions (COORD 2, I93) : `concept:v2_audit_12_1219` (bloc 1) **seulement si I94 est fusionnée** (I94 acceptée par C1 : POSE-N n° 114), sinon la sauter (AUS) ;
`v2audit:g7_vorpruefung_1218` et `v2audit:k1_zweiter_1218` (bloc 3) **seulement après le correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) posé**.
Condition préalable **globale** : aucune clé qui monte l'écran « zweiter » (`v2audit:k1_zweiter_1218`, `concept:v2_dossier_1218`)
avant le correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) posé (I100 `reprise/c2-paie-zweiter-1219` arrêté).

Forme SQL, une clé à la fois (même forme que `allumage-pose-n.md`), contrôle avant et après par le bloc 0 de ce document :

```sql
-- À NE PAS POSER PAR LE COMPTE 2. COORDINATION 1 seulement, après la pose n.
update public.app_config set value = value || jsonb_build_object('<clé>', 'an') where key = 'read_from';
-- Retour :
update public.app_config set value = value - '<clé>' where key = 'read_from';
```

## Pas à poser (7 clés c2 + 3 clés du compte 1)

| Clé | État | Raison |
|-----|------|--------|
| `concept:v2_bestaetigung_verantwortlich_1219` | en attente | Effective seulement avec `concept:v2_krise_voll_1218`, que ALLUMAGE-ORDRE n'allume pas (E8 : conflit avec les données réelles), et après le patch `verantwortlich-kriseChronik.patch` du compte 1. Sans eux : sans effet. |
| `concept:v2_zwilling_reel_1219` | en attente | Demande `concept:v2_zwilling_echt_1218` (allumage-pose-n 11.7, EN ATTENTE, décision). Appelle `zwilling_buero_offen_lesen` (refusé à MA et sans profil) : la garde client `zwilling/bueroTor.js` de `reprise/c2-403-c2-1219` (7d1e2cfca2) n'est pas encore dans la pose n. |
| `concept:v2_zwilling_graphe_1219` | en attente | À allumer en même temps que `concept:v2_zwilling_reel_1219` ; sans elle, aucun effet. |
| `concept:v2_audit_18_20_1219` | à ne pas allumer | Prix et projets : total simulé d'un séjour en € et périmètre des projets dans le bilan (allumage-pose-n.md § E). Décision de la Geschäftsführung, avec le Geld. |
| `concept:v2_events_factures_1219` | à ne pas allumer | Rend lisibles « Rechnung » et « Auftrag geändert » (Projekte). Lohn/Projekte : manuell, auf Wunsch des Chefs ; mêmes types que 05 `rechnung_offen` et 06 `auftrag_geaendert`, RETENUS par COORD (REPONSES 23:05). |
| `concept:v2_auftrag_ein_fakt_1219` | à ne pas allumer | Clé de **projets** (« Auftrag geändert », A17, `reprise/c2-a17-geld-1219` @ 6aa6923afe, déjà dans n) : Lohn/Projekte : manuell, auf Wunsch des Chefs. Sans importeur dans l'app (fiche, « Branchement ») : aucun effet visible. Décision avec `concept:v2_events_factures_1219`. |
| `concept:v2_alarm_vorrang_1219` | à ne pas allumer | **Doublon de I94** (décision COORD 2, I93) : `reprise/c2-audit12-gf-1219` @ 9430a45e28 corrige audit12 sous `concept:v2_audit_12_1219` (la GF garde l'alerte Arbeitsunfall / Gesundheit). Reste AUS. |

Clés du compte 1 que l'outil voit dans le code (ordre de C, `allumage-pose-n.md` § 15 ; hors liste c2, le compte 2 ne les classe pas) :

| Clé | État | Raison |
|-----|------|--------|
| `concept:v2_entscheidung_anlegen_1219` | compte 1 | Ordre de C, allumage-pose-n.md 15.1 (après `concept:v2_dossier_1218`). Clé REPRISE A2, pas une clé c2 : pas dans cette liste, ne pas la poser deux fois. |
| `concept:v2_glossar_1219` | compte 1 | Ordre de C, allumage-pose-n.md 15.2 (après `concept:v2_ecran_lage_voll_1218`). Clé REPRISE A30, pas une clé c2 : pas dans cette liste. |
| `concept:v2_projekte_deckel_1219` | à ne pas allumer | Clé de **projets** du compte 1 (REPRISE A14, plafond Projekte, migration 20261218600000) : Lohn/Projekte : manuell, auf Wunsch des Chefs. C la met en 15.4 : voir BESOIN COMPTE 1. |

## Clés c2 nées depuis 4131c4860a (I93)

Trouvées par `git log --remotes --author=COMPTE2 --diff-filter=A -- docs/schalter/` depuis 4131c4860a (fiches `lohn-*` écartées
sur leur nom), plus les clés nommées par la COORDINATION 2. « Dans n » = commit ancêtre de la pose n e19e77461b (`git merge-base --is-ancestor`).

| Clé c2 | Branche @ sha | Déjà dans n | Allumable | Pourquoi |
|---|---|---|---|---|
| `concept:v2_auftrag_ein_fakt_1219` | `reprise/c2-a17-geld-1219` @ 6aa6923afe | oui | **non** | clé de projets : Lohn/Projekte : manuell, auf Wunsch des Chefs (« Pas à poser ») |
| `concept:v2_alarm_vorrang_1219` | `reprise/c2-corrige-delta-n-1219` @ a463b2d3c3 | non | **non** | doublon de I94 (COORD 2) : à ne pas allumer, AUS |
| `zwilling:chat_ereignis_1219` | F55 (`besoins/f55/01`, appliqué) ; ETAT-CIBLE (t12) | oui | oui | n° 43 : F55 et l'entrée ETAT-CIBLE sont dans n ; migration 20261219503600 posée d'abord (COORD) |
| `concept:v2_audit_14_15_1219` | appelant A5 `reprise/c2-appelants-a-1219` @ 9534a7b60c | oui (clé) / non (appelant) | oui | n° 5 ; sans effet visible tant que l'appelant et le patch 01 du compte 1 ne sont pas posés |
| `concept:v2_zugang_1219` | `reprise/c2-zugang-cle-n-1219` @ c269a4e2a3 (I95) | non | non (pas encore) | n° 48 (I81) ; version clé de I95, à poser avec `reprise/zugang-c1-motif-1219` @ d3cc25dafe |
| `concept:v2_pilot_p3_1219` (née avant 4131c4860a, I21) | `reprise/c2-pilot-p3-1219` @ cc7e048099 | non | non (pas encore) | n° 53 ; trouvée par l'outil (i) ; branche pas encore posée |

Jamais dans une liste : `vernetzung:pont_1218` (attend), `vernetzung:wirkung_projekte_1217` (éteinte), `vernetzung:wirkung_lohn_1217`,
`concept:v2_modell_1218` et `concept:v2_ergebnis_1218` (« Ne PAS allumer »).

## 0. Contrôle commun (lecture seule, avant et après chaque allumage)

```sql
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['<clé>', '<prérequis 1>', '<prérequis 2>',
                  'vernetzung:pont_1218', 'vernetzung:wirkung_projekte_1217', 'vernetzung:wirkung_lohn_1217']) as k
where c.key = 'read_from' order by k;
-- attendu : prérequis « an » AVANT ; après, seule <clé> change, et vaut exactement « an » ; pont, projekte et lohn ≠ « an »
```

## Preuve

```
node scripts/c2-allumage/pruefen.mjs --pose=n --check docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md
```

L'outil (`scripts/c2-allumage/pose-n.json` donne les sources) contrôle pour chaque clé :
- (a) la fiche et au moins un lecteur hors bancs, dans la source où la clé est lue ;
- (b) les prérequis (table, en-tête de la fiche, garde `&&` du code) passent avant, ou sont « an » en prod, ou sont dans une liste
  d'avant ;
- (c) pas de nom de paie ni de projets ;
- (e) pas de doublon ;
- (f) « Empfehlung: an », **Rückweg**, pas de « Ne PAS allumer » ;
- (g) la clé n'est pas déjà « an » ;
- (n) la colonne « Dans n » ;
- (p) la ligne **Profil** ;
- (h) aucune dépendance, même indirecte, au pont ni à une clé de « Pas à poser » ;
- (i) les 61 clés `*_1219` du code sont toutes classées, chacune une seule fois (I93).

Le manifeste (`schalterManifest.json`) ne compte pas les clés lues par une constante `V2_…` (E13 d'ALLUMAGE-ORDRE). En mode
`--pose=n`, son absence est un avis, pas un écart.

## BESOIN COMPTE 1

1. Allumer dans l'ordre de ce document, **après la pose n**, et après les listes ALLUMAGE-ORDRE et `allumage-pose-n.md`.
2. Fusionner dans la pose n les branches des 11 clés absentes de l'ordre : `reprise/c2-integration-1219` (f9d48721f7),
   `reprise/c2-zugang-c1-1219` (0e97524152), `reprise/c2-kontinuitaet-experte-1219` (552a36ae5a) et
   `reprise/c2-168-appelant-1219` (9b3f90e410). Sinon, ces clés restent sans fiche dans la pose : ne pas les allumer.
3. n° 43 `zwilling:chat_ereignis_1219` : seulement après le correctif F55 (R10 de 20261219503600) et l'entrée ETAT-CIBLE (t12).
4. Sans effet tant que le compte 1 n'a pas fait son raccord : n° 4 (`anschluss/signale.js`), n° 19 (`anschluss/echt.js`), n° 40
   (`mitAudit104` dans `tagesbericht/index.js`). Les allumer ne casse rien, mais on ne peut rien constater.
5. (I93) Fusionner dans la pose n `reprise/c2-pilot-p3-1219` (cc7e048099) avant d'allumer n° 53 ; `concept:v2_alarm_vorrang_1219` n'est
   plus à allumer (doublon de I94), et
   `reprise/c2-appelants-a-1219` (9534a7b60c) + son patch 01 (`anschluss/assistent.js`) pour que n° 5 ait un effet.
6. (I93) `allumage-pose-n.md` (C, `reprise/plan-1217` @ e1d9ef409c) met en **15.3** `concept:v2_auftrag_ein_fakt_1219` et en
   **15.4** `concept:v2_projekte_deckel_1219` : ce sont des clés de **projets** (« Auftrag geändert », plafond Projekte).
   Lohn/Projekte : manuell, auf Wunsch des Chefs — à retirer de l'ordre, ou à allumer seulement sur demande du Chef.
7. (I93, COORD 2) n° 4 `concept:v2_audit_12_1219` : seulement avec I94 (`reprise/c2-audit12-gf-1219` @ 9430a45e28) fusionnée (acceptée par C1, POSE-N n° 114) ; sinon AUS.
8. (I93, COORD 2) `keine-paie` rouge sur la pose n e19e77461b (`zweiter/zweiterStand.js` → `lib/rechte.js` → `lohnKontoProfile.js`) :
   le **correctif C1 RACCORD (zweiterStand + HeuteZuerst, keine-paie .jsx vert) posé** est la condition préalable **globale** (I100 arrêté : zweiterStand pris par C1, A60/RACCORD) : aucune clé qui monte
   l'écran « zweiter » (`v2audit:k1_zweiter_1218`, `concept:v2_dossier_1218`) avant lui (n° 51, 52 ; et 15.1 de C).
9. (I93-bis) n° 48 `concept:v2_zugang_1219` : poser la version clé de I95 `reprise/c2-zugang-cle-n-1219` (c269a4e2a3) avec
   `reprise/zugang-c1-motif-1219` (d3cc25dafe). `reprise/c2-corrige-delta-n-1219` reste utile pour D-1/D-2/D-3, sans sa partie code
   alarm_vorrang ; elle n'est plus une condition d'allumage.
