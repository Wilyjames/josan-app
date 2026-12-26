# Schalter `komm:baustellen_wochen_1226` — ZWILLING-SMART-4, 26.12.2026

## Pourquoi
Dans Team › Chats, le bureau ne voyait que les chats des Baustellen de la semaine ouverte dans le Wochenplan. Le samedi, un Mitarbeiter écrit dans le chat de la Baustelle de lundi : la liste ne montre pas ce chat. La cloche, elle, ouvrait déjà le bon fil (le clic change la semaine du Wochenplan, `wocheZuKonvId`) ; mais qui ne clique pas la cloche, ou l'a déjà lue, ne trouvait plus le message.

## Schalter
- `app_config.read_from["komm:baustellen_wochen_1226"] = "an"` → EIN. Absent ou autre valeur → AUS : la liste d'avant, aucune lecture en plus.

## Ce que EIN change (Team › Chats, au bureau)
- La liste montre aussi les chats de cette semaine et de la suivante, dès que quelqu'un y a écrit, avec la semaine dans le titre : « Musterstadt Gbf · KW 53 ».
- Le chat ouvert reste ouvert quand on change de semaine dans le Wochenplan. Un chat déjà archivé s'ouvre en lecture.

## Règles
- Les mêmes fils, le même droit d'écrire, la même marque « lu ». Aucun droit neuf.
- Une Baustelle d'une autre semaine où personne n'a écrit reste hors de la liste.

## Coût
Les chats de la semaine d'à côté sont lus comme ceux de la semaine ouverte.

## Banc
`src/modules/dispoteam/komm/__tests__/bs-wochen-1226.test.jsx` ; dans l'app construite : `scripts/wily-chat-1225/glocke-woche-1226.mjs` (cloche et liste, `--ohne ja` : la liste d'avant). Retour : retirer la valeur.
