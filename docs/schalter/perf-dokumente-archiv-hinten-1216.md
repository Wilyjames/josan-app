# `perf:dokumente_archiv_hinten_1216` — un geste des Dokumente n'attend plus l'archivage de l'ancienne version (clé client)

FIX-VITESSE, 16.12.2026 (audit 3 A3, point 6 de la mission, côté client). Clé `read_from["perf:dokumente_archiv_hinten_1216"]`.
Seul « an » allume ; toute erreur = AUS.

## Le défaut
`src/lib/dokument/ablage.js` : l'en-tête de `vorgaengerAuslagern` dit que l'appelant n'attend pas le ménage, mais ses deux
appelants (`nachfuehren`, `versionAnlegen` = « Neue Version ») font `await vorgaengerAuslagern(…)`, valeur ignorée.
Quand `dokumente:archiv` est allumée, le geste attend la porte `dokument_version_archivieren` (audit 3 : 3,5 s en
moyenne, 8 s au pire) et, par `seriellesRepository`, la file d'écriture de `state:dokumente` aussi.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| attendu, comme hier | le ménage part sans être attendu : mêmes appels, mêmes traces au Verlauf, mêmes rattrapages HF13 ; le geste rend aussitôt |

Risque connu sous AN : l'archivage peut croiser l'écriture suivante de la même clé ; le serveur rend alors `kollision`
(refus doux, rattrapé par HF13 `dokumente:archiv_nachholen` si allumée), l'ancienne version reste dans la clé, rien ne
se perd. Clé `dokumente:archiv` éteinte : la clé n'a aucun effet.

Allumer : `read_from["perf:dokumente_archiv_hinten_1216"] = "an"`. Retour : la remettre à « aus » (ou l'ôter).

## Banc
`src/__tests__/fix-vitesse-1216/archiv-hinten.test.js` (AUS attendu, AN rend avant la fin, erreurs avalées, les deux appelants passent par `auslagernHinten`).
