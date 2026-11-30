# Interrupteur `read_from["statistik:befund_abschluss_besitzer_1130"]` — L8 (nuit 30.11.2026, C54-STAT)

Code : `src/modules/statistik/befunde.js` (`befundAbschlussEmpfaenger`, `BEFUND_ABSCHLUSS_BESITZER_SCHALTER`).
Banc : `src/__tests__/l8-1130/l8-glocken-ziel-und-befund.test.js` (③ AUS et AN).
Aucune migration. Côté client seulement : il n'entre pas dans ETAT-CIBLE, qui ne recense que les gardes lues par une migration (t12).

## Ce que c'est
La clôture d'un Befund (`befundAbschliessen`) ne sonnait que chez `statistiker` et `chefin`. Le porteur (`besitzerRolle`), qui a reçu le Befund et sa tâche, n'apprenait pas la clôture. Les deux autres sorties (zurückgenommen, wieder offen) sonnaient déjà chez lui.

## AUS (défaut)
La liste d'avant, mot pour mot : `statistiker` et `chefin`.

## AN
La cloche « Befund abgeschlossen » va aussi à `dispo:<besitzerRolle>`, une seule fois. Elle ne part pas en double si le porteur est déjà destinataire. Sa cible suit son menu (`befundGlockeZiel`).

## Qui perd quoi
Personne ne perd rien : c'est une cloche de plus chez le porteur. Aucun droit ne change, aucune donnée n'est touchée.

## Basculer
`… value || '{"statistik:befund_abschluss_besitzer_1130":"an"}'::jsonb …` ; retour : `value - 'statistik:befund_abschluss_besitzer_1130'`.
Allumage recommandé.
