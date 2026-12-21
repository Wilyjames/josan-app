# Interrupteur `read_from["lohn:monat_geteilt"]` — P1 P28 (train 41, couloir LE-a, 14.11.2026)

Code : `src/modules/lohn/components/monatGeteilt.js` (neuf : interrupteur + contexte `MonatGeteiltKontext`), `LohnBereich.jsx` (l. 22, 391, 2643, 2787, 2804 — remplacées ; le contexte entoure les onglets, leurs balises ne changent pas : épingle r33-e2 tenue), `NachweisTab.jsx`, `KlaerungTab.jsx` (import + état du mois). Part Büro : `BueroTab.jsx` (état du mois, l. 61), posée après P23 du couloir LM.
Banc : `src/__tests__/t41-le-a/p28-monat-geteilt.test.js`. Source : fix/k3-sperre-failclosed f497b31eec (Audit Business 16-M1).
Aucune migration.

## Ce que c'est
Chaque onglet du Lohn (Monat, Nachweis, Büro, Klärung) gardait son propre mois : on choisissait octobre dans « Monat », on passait à « Nachweis », il fallait re-choisir octobre.

## AUS (défaut)
Le contexte vaut `{}` : chaque onglet garde son mois, comme avant.

## EIN
`LohnBereich` tient un mois commun. Un onglet part de ce mois et y renvoie le choix fait à la main ; tant que personne n'a choisi, chaque onglet garde son mois par défaut (Monat : le mois dérivé des données).

## Qui perd quoi
Personne. Lohnbuchhaltung / Administrator : un geste de moins.

## Basculer
`… value || '{"lohn:monat_geteilt":"an"}'::jsonb …` ; retour : `value - 'lohn:monat_geteilt'`.
