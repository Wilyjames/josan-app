# Interrupteur `read_from["lohn:brutto_hinweis"]` — P1 P24 (train 41, couloir LE-a, 14.11.2026)

Code : `src/modules/lohn/bruttoHinweis.js` (neuf), `src/modules/lohn/components/LohnBereich.jsx` (import, en-tête PDF, en-tête Excel, ligne sous la somme — 4 lignes remplacées), `src/modules/lohn/export.js` (import, en-tête du Mitarbeiter-Verlauf — 2 lignes remplacées).
Banc : `src/__tests__/t41-le-a/p24-brutto-hinweis.test.js`. Source : feat/qcm-los-b2 93dce2926d, part K18.25 seule (QCM du propriétaire : « une ligne fixe sous le total et dans l'en-tête de l'export »).
Aucune migration. Le DATEV ne porte jamais la phrase (format d'import).

## AUS (défaut)
Aucune phrase nulle part, comme avant.

## EIN
« Berechnetes Brutto: interne Grundlage, keine Lohnabrechnung (ohne Steuern und Sozialabgaben). » sous la somme du Lohn-Monat (écran), dans l'en-tête du PDF et de l'Excel du Lohn-Monat, et dans l'en-tête du PDF Mitarbeiter-Verlauf. Aucun calcul ne change.

## Qui perd quoi
Personne.

## Basculer
`… value || '{"lohn:brutto_hinweis":"an"}'::jsonb …` ; retour : `value - 'lohn:brutto_hinweis'`.
