# Interrupteur `read_from["statistik.befund_nach_abschluss"]` — P35 (train 41, couloir C2a, QCM K0304.11b)

Code : `src/modules/statistik/befunde.js` (`monatsTor` prend un 3e paramètre `nachAbschlussErlaubt` ; `BEFUND_NACH_ABSCHLUSS_SCHALTER` au bout de la ligne de `monatsTor`). 13 lignes remplacées, aucune ajoutée.
Banc : `src/__tests__/t41-c2a/p35-befund-nach-abschluss.test.js` (AUS, EIN mois clos, EIN mois ouvert, chemin de retour, mesure fermée). Garde AUS existante : `src/modules/statistik/__tests__/e1-die-kette-eines-befundes.test.js`.
Aucune migration. Côté client seulement.

## Ce que c'est
Décision du propriétaire (QCM K0304.11b) : un Befund et son Aufgabe peuvent naître dans un mois déjà clos, car ils ne changent pas les chiffres du mois. La mesure du Befund, elle, reste fermée.

## AUS (défaut)
La porte d'avant, mot pour mot : un mois clos refuse le nouveau Befund, l'Aufgabe, le retrait, la séparation, la mesure et la réouverture.

## EIN
- `befundAnlegen` dans un mois clos : permis, le Befund porte `nachAbschluss: true`.
- `aufgabeVerknuepfen` dans un mois clos : permis, le Befund porte `aufgabeNachAbschluss: true`.
- Chemin de retour : `befundZuruecknehmen` reste permis pour un Befund `nachAbschluss` ; `aufgabeTrennen` pour un Befund `nachAbschluss` ou `aufgabeNachAbschluss`.
- Restent fermés dans le mois clos : `befundAbschliessen` (mesure), `befundWiedereroeffnen`, et le retrait d'un Befund posé AVANT la clôture.
- La photo du mois (`state:abschluss`) ne bouge pas.

## Qui perd quoi
Personne ne perd de droit. Le Statistiker gagne le droit de nommer une cause dans un mois clos.

## Basculer
`… value || '{"statistik.befund_nach_abschluss":"an"}'::jsonb …` ; retour : `value - 'statistik.befund_nach_abschluss'`.
Aucun texte neuf.
