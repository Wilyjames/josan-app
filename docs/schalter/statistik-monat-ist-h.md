# Interrupteur `read_from["statistik.monat_ist_h"]` — F2 (train 41, couloir C2a, BA-07 F9)

Code (ordre de M4 : 5C-R1 → 5C-R2 → F2 → libellé GF-06) : `src/modules/statistik/MonatView.jsx` (l'écran sorti par 5C-R2), 6 lignes remplacées : l'import (`istStunden.js`, `monatSchalter.js`) ; dans `MonatView` : la signature (`ist`, `befund`, montés par `{...props}`), `istH`, l'en-tête, la cellule `monat.ist-h`, le texte d'aide. Lecteur : `src/modules/statistik/monatSchalter.js` (`monatIstAn`, lecteur pur `lib/schalterKarte.js`). App.jsx n'est PAS touché.
Calcul : `src/modules/statistik/istStunden.js` (déjà dans le gel ; banc `ba07-06-monat-ist-neben-plan`).
Banc : `src/__tests__/t41-c2a/f2-monat-ist-h.test.js` (lit et exécute les vraies lignes du module).
Source : a/u-app1-ba07-f9-1111 bcd5b4a6d1. Aucune migration. Côté client seulement.

## AUS (défaut)
L'écran d'avant : pas de colonne « Ist h », l'ancien texte d'aide (« Stunden aus dem Plan. … »).

## EIN
Une colonne « Ist h » à côté de « Netto h » : l'Ist confirmé (décompte du Lohn, Zeitbefund ou state:ist), sinon le plan, compté à part (« n× Plan »). Heures seules, aucun euro (n°5).

## Ordre de pose
Après 5C-R2 (décision de M4). L'épingle T36 E1 (sha du texte de MonatView) est recalée UNE fois, après la dernière ligne MonatView du 41 (libellé GF-06), en prouvant que l'écart est exactement F2 + GF-06.

## Qui perd quoi
Personne.

## Basculer
`… value || '{"statistik.monat_ist_h":"an"}'::jsonb …` ; retour : `value - 'statistik.monat_ist_h'`.
Textes neufs (allemand, à traduire) : « Ist h », « Netto h: Stunden aus dem Plan. Ist h: bestätigte Ist-Zeit, sonst Plan (n× Plan). … ».

Reprise 19.11.2026 (audit M6 : livré au train 41, jamais posé) sur la tête prod `90f504f2bb`, branche `m6/hf-istH-monatview-1119`, après 5C-R2 posé dans la même branche. AUS = prod d’aujourd’hui (bancs T36 E1/E2).
