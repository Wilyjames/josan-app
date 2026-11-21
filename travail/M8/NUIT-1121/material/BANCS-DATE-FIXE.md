# Bancs à date fixe qui rougissent entre le 22.11 et le 31.12.2026 — M8.material, 2026-11-21T00:30Z

## Méthode
- Candidats : les bancs de `src/` qui portent une date du 21.11.2026 au 31.03.2027 (ISO, « JJ.MM.AAAA », `Date(2026, 10|11…)`) et aucune horloge figée (`useFakeTimers` / `setSystemTime`) : 1068 fichiers sur 8888.
- Mesure, pas lecture : ces 1068 fichiers joués avec l'horloge du banc DÉCALÉE au 31.12.2026 12:00 Berlin (un setupFile de plus qui décale `Date`, config temporaire hors dépôt, `--maxWorkers=2`, base 5e218490a6). 3784 suites, 10 952 essais.
- Ce que la mesure ne voit pas : l'horloge du NAVIGATEUR des bancs Chromium (elle reste réelle) — ces bancs sont passés au crible à la main (208 fichiers, 8 portent une date de la fenêtre sans horloge figée) ; un banc qui ne rougirait qu'un jour précis puis reverdirait ; les bancs sans date écrite dans la fenêtre.

## Résultat : 1 banc rougit, 1 faux positif
| banc | ligne | rougit le | cause |
|---|---|---|---|
| src/modules/unterkunft/__tests__/uk11-austritt-monat-geschlossen.test.js | 46 (aussi les cas des l. 57 et 91) : `expected { belegungen: 0, haeuser: 0, … } to match { belegungen: 1, haeuser: 1, … }` | 01.12.2026 (vert le 30.11, rouge le 01.12 et après, mesuré jour par jour) | le banc ferme le mois « 2026-12 » (l. 30) et retire le Mitarbeiter au 20.11 en dur ; dès que décembre est le mois courant, le séjour ouvert est lui aussi gardé. Banc ou app : NON TRANCHÉ, périmètre Unterkunft. 3 essais sur 6. |
| src/__tests__/sante-prod/horloge/horloge-navigateur.test.js | — | jamais | faux positif de l'instrument (il compare l'horloge de Node, décalée, à celle de Chromium, réelle). |

## Bancs navigateur (crible à la main)
- p084-05-offline-miete-browser : déjà rouge, chez F3.
- m2-audit-parcours-1111-browser (l. 122, 137), rev-audit-1111-umfang-zeitraum-browser (l. 43–50), p005-06, lauf4/heritage, p084-01 : la date saisie n'est pas comparée à « aujourd'hui » (échéance d'une Korrektur sans état « überfällig », ordre von/bis, texte affiché). Ne rougiront pas pour cette raison.

## Cause dans l'app (jour UTC au lieu du jour de Berlin)
- Dans mon périmètre, un seul endroit restant : `arbeitsunfall/verbandbuchPdf.js` → lot m8/nuit-verbandbuch-tag-1121 (rendu). Les autres `toISOString().slice(0,10)` du périmètre sont de l'arithmétique de jours de calendrier (UTC voulu).

## Hors fenêtre, à savoir (hypothèse, non mesurée)
- Le monde des bancs navigateur (`scripts/r33/boot-bank/welt.mjs` l. 101–103) sème les semaines du 13.07.2026 à celle du 28.12.2026–03.01.2027. À partir du lundi 04.01.2027, la semaine courante n'existe plus dans ce monde : les bancs qui ouvrent « cette semaine » peuvent rougir en masse.

## En cours
- Second passage des 1068 fichiers à l'horloge 01.12.2026 00:30 Berlin (30.11 23:30Z) : jour UTC ≠ jour de Berlin ET mois différent. Résultat dans un message suivant.
