# Interrupteur `read_from["abschluss.durchfuehrung_pflicht"]` — FAUTE-A2-partiels-21 (M2.a2-durch, 13.11.2026, OUI M1 …anq7)

Code : `src/modules/abschluss/logic.js` (`abschlussPruefung` : paramètres `offeneKonstate`, `konstatPflicht` ; `KONSTAT_PFLICHT_SCHALTER` en fin de fichier) ; `src/modules/lohn/components/LohnBereich.jsx` (passe `konstatOffenAnzahl` et l'interrupteur).
Banc : `src/__tests__/m2-a2-durch-1113/abschluss-konstat-pflicht.test.js` (AUS, EIN, EIN sans constat, écran).
Aucune migration. Côté client seulement.

## Ce que c'est
L'en-tête de l'Ampel (`durchfuehrung/abschluss.js` l.8) promet : « un point ROUGE empêche la clôture ». La clôture du mois ne lisait pas les constats de Durchführung encore ouverts. Le compte existait déjà (`konstatOffenImMonat`, le même que le Prüfassistent).

## AUS (défaut)
Les points de clôture d'avant, mot pour mot. Les constats ouverts ne comptent pas.

## EIN
Un point de plus, « Durchführung festgestellt », avec le nombre de constats ouverts du mois. Tant qu'il est ouvert, le mois n'est pas « bereit » : la clôture demande alors le chemin « erzwungen », comme pour tout autre point ouvert.

## Qui perd quoi
Personne ne perd de droit. La clôture normale d'un mois avec des constats ouverts n'est plus offerte sous EIN : il faut d'abord constater, ou forcer avec le chemin existant.

## Basculer
`… value || '{"abschluss.durchfuehrung_pflicht":"an"}'::jsonb …` ; retour : `value - 'abschluss.durchfuehrung_pflicht'`.
Textes neufs (allemand, à traduire) : « Durchführung festgestellt », « Eine Schicht ohne Feststellung der Durchführung ist für den Lohn noch nicht entschieden. »
