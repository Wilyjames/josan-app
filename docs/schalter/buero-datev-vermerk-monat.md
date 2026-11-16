# Interrupteur `read_from["buero:datev_vermerk_monat"]` — P1 P29 (train 41, couloir LE-a, 14.11.2026)

Code : `src/modules/lohn/bueroExportVermerk.js` (neuf : `bueroExportVermerk`, `bueroExportOffenBestaetigt`, `DATEV_VERMERK_MONAT_SCHALTER`), `src/modules/lohn/components/BueroTab.jsx` (bouton « DATEV (Büro) », 2 lignes remplacées).
Banc : `src/__tests__/t41-le-a/p29-p31-buero-datev-satz.test.js`. Source : fix/k3-sperre-failclosed f497b31eec + de6bf0a54f (Audit Business 16-M2).
Aucune migration.

## Ce que c'est
Le fichier DATEV du Büro formait son vermerk depuis le Monatsabschluss du CHANTIER : il pouvait porter « geschlossen » pendant que le mois du bureau était ouvert, et partait sans un mot.

## AUS (défaut)
Le vermerk d'avant (Monatsabschluss du chantier), aucune question.

## EIN
Le vermerk dit l'état du Büro-Monat (`state:bueroabschluss`, statut seul). Büro-Monat ouvert → la question « Büro-Monat ist noch offen … Trotzdem exportieren » avant le fichier ; « non » → pas de fichier.

## Qui perd quoi
Personne. Lohnbuchhaltung : une question de plus sur un bureau ouvert.

## Basculer
`… value || '{"buero:datev_vermerk_monat":"an"}'::jsonb …` ; retour : `value - 'buero:datev_vermerk_monat'`.
