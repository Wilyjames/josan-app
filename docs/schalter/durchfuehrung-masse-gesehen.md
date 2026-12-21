# Interrupteur `read_from["durchfuehrung.masse_gesehen"]` — FAUTE-A2-partiels-22 (M2.a2-durch, 13.11.2026, OUI M1 …anq7)

Code : `src/modules/durchfuehrung/repository.js` (`alleDurchgefuehrt` ; `MASSE_GESEHEN_SCHALTER` en fin de fichier) ; `DurchfuehrungBoard.jsx` (« Alle offenen bestätigen » passe `gesehen` et nomme `geaendert`).
Banc : `src/__tests__/m2-a2-durch-1113/masse-gesehen-schalter.test.js` (AUS, EIN, EIN sans `gesehen`, écran).
L'épingle `agenten-r10-massenkonstat:126` est GARDÉE (décision M1) : sous AUS, l'écrasement qu'elle vérifie reste vrai.
Aucune migration. Côté client seulement.

## Ce que c'est
La boîte « Alle noch offenen Schichten als durchgeführt bestätigen? » nomme ce qui est « noch offen ». Entre son ouverture et le clic, un « nicht durchgeführt » posé dans un autre onglet était réécrit en « durchgeführt » : la Schicht était repayée sans que personne l'ait voulu.

## AUS (défaut)
Le geste d'avant, mot pour mot : tout ce que la liste donne s'écrit « durchgeführt ».

## EIN
Chaque ligne porte `gesehen` (le statut que la boîte montrait). Une ligne dont le statut a changé depuis n'est pas réécrite ; elle est rendue dans `geaendert` et le toast la nomme (« inzwischen anders festgestellt, nicht überschrieben »). Un appelant qui ne passe pas `gesehen` garde le geste d'avant.

## Qui perd quoi
Personne ne perd de droit. Le geste de masse ne peut plus écraser un constat tranché ailleurs : il faut le changer ligne par ligne (avec motif).

## Basculer
`… value || '{"durchfuehrung.masse_gesehen":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.masse_gesehen'`.
Texte neuf (allemand, à traduire) : « inzwischen anders festgestellt, nicht überschrieben ».
