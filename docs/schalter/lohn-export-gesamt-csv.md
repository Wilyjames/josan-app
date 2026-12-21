# Interrupteur `read_from["lohn:export_gesamt_csv"]` — P11 (train 40, couloir LE-a, 14.11.2026)

Code : `src/modules/dateien/lohnexport.js` (`LOHNEXPORT_GESAMT_SCHALTER`, `exportTyp`, `exportVariante`, `hinterlegen`) ; écran : `src/modules/lohn/components/LohnBereich.jsx` (`lohnExportMeldung` dans exportSpur).
Banc : `src/modules/dateien/__tests__/fix-lohnexport-typ-gesamt-1111.test.js` (①–④ EIN, ⑤ AUS et EIN).
Aucune migration. Côté client seulement. Source : m2/fix-lohnexport-typ-1111 @3ced1f26d4.

## Ce que c'est
Le fichier « Gesamt » du Lohn-Monat (décision 42) partait au dépôt avec le type « GESAMT », que la table `lohn_exporte` ne connaît pas (`lohn_exporte_typ`) : la reprise l'écartait sans un mot.

## AUS (défaut)
La porte d'avant, mot pour mot : `exportTyp("gesamt")` = « GESAMT », clef sans variante, aucun retour `typAusserListe`, l'écran dit seulement « ersetzt » comme avant.

## EIN
- Le Gesamt est un CSV du Lohn-Monat, à sa propre clef (`…|gesamt`) : il ne remplace pas le CSV du mois, il remplace le Gesamt précédent (et celui d'avant, rangé « GESAMT »).
- Un type hors des six de `lohn_exporte_typ` reste au dépôt local, mais la porte rend `typAusserListe` et l'écran le dit (toast rouge « Datei exportiert, aber nicht im Lohn-Archiv abgelegt: unbekannter Typ … »).

## Qui perd quoi
Personne. Lohnbuchhaltung / Administrator : un toast de plus dans le cas d'un type inconnu.

## Basculer
`… value || '{"lohn:export_gesamt_csv":"an"}'::jsonb …` ; retour : `value - 'lohn:export_gesamt_csv'`.
