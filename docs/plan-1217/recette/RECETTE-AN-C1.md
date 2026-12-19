# RECETTE-AN · COMPTE 1 — toutes les clés de la pose m et du groupe B en AN, dans Chromium (18–19.12.2026)

Ordre COORD (« RECETTE-AN COMPTE 1, avant que je les allume en prod »).
- **Arbre.** `reprise/pose-1218-m` @2a5c88e806 (fusion QUELLEN sicht-1218).
- **Script.** `scripts/recette-an-c1-1218/` (README), sur la boot-bank R33 : double PGlite, toutes les migrations, RLS par compte, faux hôte, aucun réseau.
- **Données.** ERFUNDEN (demoData), plus un lieu de vie témoin inventé sur chaque Mitarbeiter.
- **Interdits respectés.** Rien n'a été posé en prod. Aucune migration appliquée. Aucun nom réel ni secret dans ce rapport : les Kennungen du banc sont remplacées par ‹Kennung›.

## Verdict

| | |
|---|---|
| Clés AN ensemble | **33**. Pose m : 11 (sans §12 pont). Groupe B : 20 (B.1–B.18, echte_daten compris). Plus `concept:v2_zwilling_suite_1218` et `concept:v2_ecran_steuerung_1218`, sans lesquelles Ergebniskontrolle n'est pas atteignable (ordre COORD 22:55). |
| Profils × largeurs | 16 profils BUERO + 1 Mitarbeiter, × 390 et 1280. 4 sessions chacun : base ×2, AN, retour AUS. Fuseaux : UTC et Europe/Berlin. |
| Base | Relevé prod `ist-prod.json` (`an`/`ein`) + les 7 allumages COORD jusqu'à 22:19Z. `vernetzung:wirkung_lohn_1217` absente. |
| Erreurs console / 4xx-5xx nouvelles | **0** chez les 16 BUERO. Chez le MA : seulement le DÉFAUT 1. |
| Fuites | Paie **0** · motif d'absence **0** · lieu de vie **0** · ville pour le MA **0** · montant hors Geld **0** · nom **DÉFAUT 2** (Kennung à la place du nom, BUERO à 390). |
| Retour AUS = octet | **Oui**, pour tous les écrans de tous les profils, dans les deux fuseaux (identifiants React `useId` neutralisés). Pendant la mise au point, une base instable (rendu tardif) a été vue une fois. Elle n'apparaît plus dans les passes finales. |
| Défauts bloquants | **2**, tous les deux sous `concept:v2_ecran_terrain_1217` + `concept:v2_echte_daten_1217`. Les deux sont corrigés par TERRAIN et vérifiés ici (voir « Relances »). |

## Défauts (clé, profil, écran, propriétaire)

| # | Clé | Profils | Écran | Constat | Propriétaire | État |
|---|---|---|---|---|---|---|
| 1 | `concept:v2_ecran_terrain_1217` + `concept:v2_echte_daten_1217` (la paire ; chacune seule : rien) | Mitarbeiter, 390 et 1280 | MA « Heute » | La page plante (TypeError `.length`), l'onglet Plan est inaccessible, le plantage est écrit (`verlauf_anhaengen`). Cause : `V2TerrainMa.jsx` MaEcht prend le retour de `datenWahl(...)` sans `.daten`. | V2-TERRAIN | **levé** : `reprise/terrain-ma-echt-1218` @a131179421. Recette MA rejouée : 0 défaut (UTC + Berlin, 390 + 1280). |
| 2 (A25) | `concept:v2_ecran_terrain_1217` + `concept:v2_echte_daten_1217` | les 15 BUERO à 390 (1280 : rien) | Plan au téléphone, carte Leitung (`V2TerrainLeitung`) | La première raison du verdict s'affiche telle quelle : « Team besetzbar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis … noch n… ) ». La Kennung remplace le nom. Elle vient de `personal/motor.js:102` (`anzeige ‖ id`), avec `personenLesen.js:100` (`anzeige = kuerzel ‖ personSchluessel`). Le défaut dépend de la date : on ne le voit que si un verdict du jour porte cette raison (19.12 oui, 18.12 non). | V2-TERRAIN (+ V2-PERSONAL pour la forme des raisons) | **levé sous clé** `fix:v2_leitung_kennung_1219` : `reprise/terrain-a25-kennung-1219` @3d28389c20. Relance ci-dessous. |

Constats hors défaut :
- **Clés sans liste d'allumage.** Ergebniskontrolle demande aussi `concept:v2_zwilling_suite_1218` et `concept:v2_ecran_steuerung_1218`, présentes dans la pose m, sur aucune liste. C'est aussi le cas de `concept:v2_ecran_szenarien_1218`, `concept:v2_ecran_modi_1218` et `concept:v2_zwilling_echt_1218` (COORD : confiées à C, `allumage-pose-n.md` §11).
- **Écrans hors droits.** Plusieurs profils n'ont pas droit à la Zwilling-Steuerung ni au cockpit : l'app reste alors sur l'écran précédent. Ce n'est pas un défaut de clé, et ces relevés ne sont pas répétés dans le tableau.

## Relances

| Arbre | Clés AN | Profils | Fuseau | Résultat |
|---|---|---|---|---|
| `reprise/terrain-ma-echt-1218` @a131179421 | les 33 | Mitarbeiter, 390 + 1280 | UTC, Berlin | **0 défaut** (rc 0) |
| `reprise/terrain-ma-echt-1218` @a131179421 | les 33 | master, 390 | UTC | DÉFAUT 2 encore là (A25 non couvert par ce correctif) |
| `reprise/terrain-a25-kennung-1219` @3d28389c20 | `echte_daten` + `terrain` + `fix:v2_leitung_kennung_1219` | 16 (15 BUERO + MA), 390 | UTC | **0 défaut** (rc 0, 02:09→02:22Z) |
| `reprise/terrain-a25-kennung-1219` @3d28389c20 | idem | idem | Berlin | **0 défaut** chez les 15 BUERO (02:22→02:36Z). MA : 1 ligne « AUS ≠ Basis », un toast éphémère (`wtoast`) présent dans une session et pas dans l'autre. Rejoué deux fois : rc 1 puis rc 0, et le toast change de côté. C'est du **bruit de banc** (toast transitoire), sans lien avec les clés. |

**Ordre d'allumage conseillé** : `terrain_1217` seulement avec les deux correctifs TERRAIN posés, et avec `fix:v2_leitung_kennung_1219` AN avant elle ou en même temps. Les 31 autres clés : aucun défaut.

## Passes finales (script @ccae6f0f9f, arbre pose m @2a5c88e806, horloge figée 19.12 09:00Z)

- **UTC** : 2026-12-19T01:12:03.484Z → 2026-12-19T01:40:20.955Z, 32 passages (profil × largeur), 33 clés AN, 152 défaut(s), 0 base(s) instable(s).
- **Berlin** : 2026-12-19T01:40:33.076Z → 2026-12-19T02:07:53.119Z, 32 passages (profil × largeur), 33 clés AN, 152 défaut(s), 0 base(s) instable(s).

### Couverture (largeur 1280 ; 390 identique sauf mention)

| Profil | Écrans atteints où la V2 se voit avec les clés AN | Écrans non ouverts au profil (l'app reste ailleurs) |
|---|---|---|
| master | lage, plan, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle, Mein Zwilling, Mein Zwilling›Planspiel | — |
| chefin | lage, plan, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle, Mein Zwilling, Mein Zwilling›Planspiel | — |
| teamleiter | plan, Mein Zwilling, Mein Zwilling›Planspiel | tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| einsatzleiter | plan, Mein Zwilling, Mein Zwilling›Planspiel | fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| statistiker | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| kraftstoff | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| fuhrpark | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| verwaltung | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| lohn | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| material | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| lnb | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| projektmanager | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| unterkunft | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| fahrgemeinschaft | plan, Mein Zwilling, Mein Zwilling›Planspiel | cockpit, fuel, tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| qm | plan, Mein Zwilling, Mein Zwilling›Planspiel | tagesberichte_team, Steuerung›Vergleich, Steuerung›Szenarien, Steuerung›Selbstständigkeit, Steuerung›Ziele›Ergebniskontrolle |
| mitarbeiter | ma/heute | ma/plan |

### Défauts

| Clé | Profil | Écran | Constat | Fuseau(x) | Propriétaire |
|---|---|---|---|---|---|
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | master@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | master@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | chefin@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | chefin@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | teamleiter@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | teamleiter@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | einsatzleiter@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | einsatzleiter@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | statistiker@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | statistiker@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | kraftstoff@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | kraftstoff@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | fuhrpark@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | fuhrpark@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | verwaltung@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | verwaltung@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | lohn@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | lohn@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | material@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | material@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | lnb@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | lnb@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | projektmanager@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | projektmanager@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | unterkunft@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | unterkunft@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | fahrgemeinschaft@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | fahrgemeinschaft@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | qm@390 | plan | Leck Name : Kennung statt Name (MA 1) +1 « Verfügbarkeit nicht erklärt); ‹Kennung› (100: Nachweis für 100 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | qm@390 | plan | Leck Name : Kennung statt Name (MA) +1 « bar, aber noch zu bestätigen: ‹Kennung› (300: Nachweis für 300 noch n » | UTC + Berlin | V2-TERRAIN (carte Leitung, leitungModell.js:43) + V2-PERSONAL (motor.js:102 anzeige‖id) — DÉFAUT 2, ouvert |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | mitarbeiter@390 | ma/heute | Konsole : TypeError: Cannot read properties of undefined (reading 'length') at FL (http://bank.staging.localhost/assets/App.js) at wo (http://bank.staging.localhost/assets/vendor- | UTC + Berlin | V2-TERRAIN — DÉFAUT 1 (MaEcht sans .daten) ; levé par reprise/terrain-ma-echt-1218 @a131179421 (recette rejouée : 0) |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | mitarbeiter@390 | ma/plan | öffnet nicht : Tab fehlt | UTC + Berlin | V2-TERRAIN — DÉFAUT 1 (MaEcht sans .daten) ; levé par reprise/terrain-ma-echt-1218 @a131179421 (recette rejouée : 0) |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | mitarbeiter@390 | (Sitzung) | schreibt bei AN : POST rpc/verlauf_anhaengen | UTC + Berlin | V2-TERRAIN — DÉFAUT 1 (MaEcht sans .daten) ; levé par reprise/terrain-ma-echt-1218 @a131179421 (recette rejouée : 0) |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | mitarbeiter@1280 | ma/heute | Konsole : TypeError: Cannot read properties of undefined (reading 'length') at FL (http://bank.staging.localhost/assets/App.js) at wo (http://bank.staging.localhost/assets/vendor- | UTC + Berlin | V2-TERRAIN — DÉFAUT 1 (MaEcht sans .daten) ; levé par reprise/terrain-ma-echt-1218 @a131179421 (recette rejouée : 0) |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | mitarbeiter@1280 | ma/plan | öffnet nicht : Tab fehlt | UTC + Berlin | V2-TERRAIN — DÉFAUT 1 (MaEcht sans .daten) ; levé par reprise/terrain-ma-echt-1218 @a131179421 (recette rejouée : 0) |
| concept:v2_ecran_terrain_1217 + concept:v2_echte_daten_1217 | mitarbeiter@1280 | (Sitzung) | schreibt bei AN : POST rpc/verlauf_anhaengen | UTC + Berlin | V2-TERRAIN — DÉFAUT 1 (MaEcht sans .daten) ; levé par reprise/terrain-ma-echt-1218 @a131179421 (recette rejouée : 0) |

(232 relevé(s) sur des écrans non ouverts au profil, où l'app restait sur un écran déjà compté : non répétés.)
