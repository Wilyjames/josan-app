# Interrupteur `read_from["statistik.monat_ist_h"]` — F2 (train 41, couloir C2a, BA-07 F9)

Code : `src/legacy/App.jsx`, 6 lignes REMPLACÉES par les assembleuses de M4 (travail/M4/lignes/T41/F2.txt sur coord/bus-1111) : l.585 import de `istStunden.js` + lecteur `monatIstAn` (via `stammSchalterAn`) ; dans `MonatView` : la signature (`ist`, `befund`, montés par `{...props}`), `istH`, l'en-tête, la cellule `monat.ist-h`, le texte d'aide.
Calcul : `src/modules/statistik/istStunden.js` (déjà dans le gel ; banc `ba07-06-monat-ist-neben-plan`).
Banc : travail/M4/lignes/T41/F2/f2-monat-ist-h.test.js (lit les vraies lignes via quelle(), avant et après la sortie de MonatView).
Source : a/u-app1-ba07-f9-1111 bcd5b4a6d1. Aucune migration. Côté client seulement.

## AUS (défaut)
L'écran d'avant : pas de colonne « Ist h », l'ancien texte d'aide (« Stunden aus dem Plan. … »).

## EIN
Une colonne « Ist h » à côté de « Netto h » : l'Ist confirmé (décompte du Lohn, Zeitbefund ou state:ist), sinon le plan, compté à part (« n× Plan »). Heures seules, aucun euro (n°5).

## Ordre de pose
Variante A (proposée) : avant 5C-R2 (sortie de MonatView), puis 5C-R2 refait avec ses fixtures E1/E2 recapturées. Décision d'ordre : M4.

## Qui perd quoi
Personne.

## Basculer
`… value || '{"statistik.monat_ist_h":"an"}'::jsonb …` ; retour : `value - 'statistik.monat_ist_h'`.
Textes neufs (allemand, à traduire) : « Ist h », « Netto h: Stunden aus dem Plan. Ist h: bestätigte Ist-Zeit, sonst Plan (n× Plan). … ».
