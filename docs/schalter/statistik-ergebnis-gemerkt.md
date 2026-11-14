# Interrupteur `read_from["statistik.ergebnis_gemerkt"]` — ST-08 (M2.s-wagons37b, train 41, C2b Statistik, 14.11.2026)

Code : `src/modules/statistik/useFirmenErgebnisse.js` (mémoire `ergebnisse`, `ergebnisGemerkt`).
Banc : `src/__tests__/t41-c2b/st08-ergebnis-gemerkt.test.js` (AUS et EIN).
Reprise de PR-dispo-l-04 (m2/zero-pr-dispo-l-04-1111 @fb45682837, jamais arrivé en prod).
Aucune migration. Côté client seulement.

## Ce que c'est
Le Cockpit et Kosten & Erlöse affichent le Gewinn des 12 dernières semaines. Le calcul (buildGeld puis firmenErgebnisse) vivait dans un `useMemo` du montage : rouvrir l'écran le refaisait de zéro, même sans aucun changement. Mesuré au profil Einsatzleitung (téléphone, jeu gonflé) : 1,1 s par ouverture.

## AUS (défaut)
Comme aujourd'hui : un calcul par montage.

## EIN
Les 4 derniers résultats sont gardés hors du montage, rangés par l'identité de leurs entrées. Mêmes entrées : rien n'est recalculé, ni buildGeld ni le Gewinn. Une entrée changée (nouvelle semaine, écriture du Statistiker, Erlös relu…) refait le calcul comme avant. Un calcul qui échoue n'est pas gardé.

## Qui perd quoi
Personne. Un peu de mémoire (4 résultats) dans le navigateur.

## Basculer
`… value || '{"statistik.ergebnis_gemerkt":"an"}'::jsonb …` ; retour : `value - 'statistik.ergebnis_gemerkt'`.
Aucun texte neuf.
