# Interrupteur `read_from["statistik.aktion_wartet_relesen"]` — ST-11 (M2.s-wagons37b, train 41, C2b Statistik, 14.11.2026)

Code : `src/modules/statistik/hooks.js` (`useStatistik`, l'enveloppe `aktion` ; constantes et `dreiQuellenNeuLesen` en fin de fichier).
Banc : `src/__tests__/t41-c2b/st11-aktion-wartet-relesen.test.jsx` (AUS et EIN).
Aucune migration. Côté client seulement.

## Ce que c'est
Une action de Statistik (Zuordnung, eigene Kosten, Kostenmodell…) écrit, puis lance la relecture de trois files : `statistik`, `verwaltung`, `fuhrpark`. Elle rendait la main sans attendre : l'écran qui fermait sa boîte ou affichait « gespeichert » pouvait encore montrer un instant les chiffres d'avant.

## AUS (défaut)
Comme aujourd'hui : la relecture part, l'action rend la main tout de suite.

## EIN
L'action rend la main après la relecture des trois files. Une relecture qui échoue ne fait pas échouer l'action (l'écriture est faite) ; une écriture qui échoue échoue comme avant, et rien n'est relu.

## Qui perd quoi
Personne. Sous EIN, le bouton reste occupé le temps de la relecture (quelques centaines de ms).

## Basculer
`… value || '{"statistik.aktion_wartet_relesen":"an"}'::jsonb …` ; retour : `value - 'statistik.aktion_wartet_relesen'`.
Aucun texte neuf.
