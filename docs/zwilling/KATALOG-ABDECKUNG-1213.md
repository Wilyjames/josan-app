# Couverture du catalogue par l’existant — Z1, étape 1 (13.12.2026)

Engendré depuis `src/modules/zwillingRegler/anker.js` et `docs/ZWILLING-1213/KATALOG-1213.json`. Aucune ligne du catalogue n’est modifiée.

| | nombre |
|---|---|
| lignes du catalogue | 1535 |
| lignes de la propriétaire (eig) | 91 |
| règles de la file rattachées | 46 / 46 |
| modèles d’Ablauf rattachés | 53 / 53 |
| étapes des chaînes rattachées | 36 |
| lignes distinctes portant un rattachement | 130 |
| lignes sans élément de code rattaché (vivent par le catalogue seul) | 1405 |

## Rattachements incertains (à confirmer par la propriétaire)

- `fahrzeug_bedarf` → `0aa9c4414f` « Fahrzeug benötigt » ; doublon(s) : `76bd9e971d` « Fahrzeug benötigt ». deux lignes « Fahrzeug benötigt » (Fuhrpark, Glocke), aucune ne porte le code : celle du module Fuhrpark est retenue
- `rechnung_fehlt` → `8e2257e6bd` « Rechnung fehlt (aktive Baustelle der Woche) » ; doublon(s) : `bc748aacbf` « Rechnung fehlt ». deux lignes « Rechnung fehlt » ; la règle C2 vise le plan de la semaine : la ligne « aktive Baustelle der Woche » est retenue

## Doublons nommés (jamais fusionnés)

- `schicht_problem` → `0dba20a081` ; doublon(s) `ff0f1bbaf6`
- `ln_fehlt` → `e1653ac7cc` ; doublon(s) `efdcaae0f0`
- `ln_abgelehnt` → `7ed277c4b4` ; doublon(s) `29bc0f2a73`
- `schicht_unbestaetigt` → `c86873d2fb` ; doublon(s) `f56a1ed2f6`
- `kraftstoff_offen` → `4a1d1b18d8` ; doublon(s) `d88f8f32dc`
- `beleg_fehlt` → `9899055b69` ; doublon(s) `fb0e28a49b`
- `ma_nicht_planbar` → `de31dc5d62` ; doublon(s) `a6948c781c`
- `einweisung_fehlt` → `e37c792ac2` ; doublon(s) `414ea23b8b`
- `abwesenheit_offen` → `335a0459fe` ; doublon(s) `976507ed0b`
- `material_nicht_bereit` → `79427f6b08` ; doublon(s) `e7e69da37b`
- `lohn_ist_abweichung` → `be375f100b` ; doublon(s) `7bc9ebbefe`
- `fahrt_nach_planaenderung` → `f9afe582d7` ; doublon(s) `8a0bd763f2`
- `ln_korrektur_angefordert` → `5a4d53d80b` ; doublon(s) `071ed033b7`
- `nachweis_laeuft_ab` → `32071d350b` ; doublon(s) `e7a1a36137`, `603e9b8a11`
- `anforderung_ueberfaellig_bestaetigung` → `9f00b5cd46` ; doublon(s) `6d2b1e392a`, `f438c0dd63`
- `anforderung_ueberfaellig_ln` → `9f00b5cd46` ; doublon(s) `f438c0dd63`
- `anforderung_ueberfaellig_kraftstoff` → `9f00b5cd46` ; doublon(s) `f438c0dd63`
- `anforderung_ueberfaellig_verfuegbarkeit` → `9f00b5cd46` ; doublon(s) `f438c0dd63`
- `anforderung_ueberfaellig_anschlaege` → `9f00b5cd46` ; doublon(s) `f438c0dd63`
- `anforderung_ueberfaellig_checkliste` → `9f00b5cd46` ; doublon(s) `f438c0dd63`
- `tausch_offen` → `4b1e0f68cf` ; doublon(s) `937d749eab`
- `kette_schritt_wartet` → `dbe1536584` ; doublon(s) `66c453da28`
- `nk_bewertung_offen` → `3b3b572fe5` ; doublon(s) `cce27198a1`

## Lignes des chaînes sans étape de code propre

- `78586d4646` « Schritt 6+: Lektion der Baustelle beachten (LN / Unterkunft / Material) »
- `9ed89480fe` « Stammdaten der neuen Person anlegen »
- `f5a581edbb` « Pflichtdokumente der neuen Person einholen »
- `ee1cfe3c7d` « Unterweisungen der neuen Person zuweisen »
- `1cc930fe53` « App-Zugang der neuen Person einladen »
- `3cc6eab411` « Planbarkeit der neuen Person prüfen »
- `a3e4ab3a9d` « Audit-Probe ziehen »
- `d985633fab` « Lücken der Audit-Probe schließen »
- `19918583d8` « Nachweis-Paket erstellen / Meldung vorbereiten »
- `7366d95638` « Erneuerung des Nachweises anstoßen »
- `c1532e2aac` « Einsätze sichern »
- `8676191657` « Nachweis des Ersatzes prüfen »

## Lignes rattachées, par domaine

| domaine | lignes | rattachées |
|---|---|---|
| kommunikation | 231 | 8 |
| ablaeufe | 215 | 89 |
| planung | 180 | 4 |
| konformitaet | 178 | 4 |
| leistung | 163 | 7 |
| ressourcen | 162 | 1 |
| terrain | 161 | 17 |
| geld | 132 | 0 |
| zentral | 113 | 0 |

## Couverture complète — Z1-HF4 (13.12.2026, audit A l. 183)

Le tableau du haut ne comptait ni les cloches (fix3) ni les événements ni les signaux du Netz. Engendré par
`node scripts/zwilling/katalog-abdeckung-voll.mjs` ; le banc `katalog-abdeckung-voll-1213` le compare au code à chaque passage.

<!-- abdeckung-voll:debut -->
| | nombre |
|---|---|
| lignes du catalogue | 1535 |
| lignes de la propriétaire (eig) | 91 |
| règles de la file rattachées | 46 / 46 |
| modèles d’Ablauf rattachés | 53 / 53 |
| étapes des chaînes rattachées | 36 / 36 |
| types de cloche (Glocke) rattachés | 133 / 133 (dont 1 non sûr, 18 paie/absence/santé au chemin d'hier, 31 destinataire nommé par l'acte) |
| événements de la file rattachés | 7 / 7 (dont 2 absence/santé, profils d'hier) |
| signaux du Netz (faits « plan:… ») rattachés par leur règle | 5 / 6 (sans règle : `baustelle_abgeschlossen`) |
| lignes distinctes portant un rattachement | 262 |
| lignes sans élément de code rattaché (vivent par le catalogue seul) | 1273 |
<!-- abdeckung-voll:fin -->

- Le signal `plan:baustelle_abgeschlossen` n'est pas une règle de la file : son pendant est l'événement `baustellenende`
  (ligne `2e2d73e535`) ; aucun rattachement n'est inventé pour le fait du Netz lui-même.
