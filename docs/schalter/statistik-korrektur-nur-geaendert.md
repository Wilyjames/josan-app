# Interrupteur `read_from["statistik.korrektur_nur_geaendert"]` — ST-10 (M2.s-wagons37b, train 41, C2b Statistik, 14.11.2026)

Code : `src/modules/statistik/entscheidungen.js` (`korrigieren`, constante `KORREKTUR_NUR_GEAENDERT_SCHALTER`).
Banc : `src/__tests__/t41-c2b/st10-korrektur-nur-geaendert.test.js` (AUS et EIN).
Aucune migration. Côté client seulement.

## Ce que c'est
Le formulaire « Vorschlag korrigieren » renvoie tous ses champs. `korrigieren` les gardait tous dans le patch : le Verlauf (`details.felder`) disait « problem, massnahme, verantwortlich, frist, … corrigés » quand une seule Maßnahme avait changé.

## AUS (défaut)
Comme aujourd'hui : chaque champ renvoyé compte comme corrigé.

## EIN
Un champ renvoyé avec la même valeur sort du patch. Le Verlauf ne nomme que les champs qui changent. Si aucun ne change, la carte revient `unveraendert`, sans Verlauf, sans avis, sans `korrigiertAm` neuf. La carte enregistrée est la même qu'en AUS.

## Qui perd quoi
Personne. Le Verlauf ne nomme plus les champs qui n'ont pas changé.

## Basculer
`… value || '{"statistik.korrektur_nur_geaendert":"an"}'::jsonb …` ; retour : `value - 'statistik.korrektur_nur_geaendert'`.
Aucun texte neuf.
