# Schalter `komm:baustellen_wochen_1226` — ZWILLING-SMART-4, 26.12.2026

## Pourquoi
Dans Team › Chats, le bureau ne voyait que les chats des Baustellen de la semaine ouverte dans le Wochenplan. Le samedi, un Mitarbeiter écrit dans le chat de la Baustelle de lundi : la cloche sonne, mais le clic n'ouvre rien et la liste ne montre pas ce chat.

## Schalter
- `app_config.read_from["komm:baustellen_wochen_1226"] = "an"` → EIN. Absent ou autre valeur → AUS : la liste d'avant, aucune lecture en plus.

## Ce que EIN change (Team › Chats, au bureau)
- La liste montre aussi les chats de cette semaine et de la suivante, dès que quelqu'un y a écrit, avec la semaine dans le titre : « Musterstadt Gbf · KW 53 ».
- La cloche « Neue Nachricht: … » ouvre le chat, quelle que soit la semaine chargée dont il vient. Un chat déjà archivé s'ouvre en lecture.

## Règles
- Les mêmes fils, le même droit d'écrire, la même marque « lu ». Aucun droit neuf.
- Une Baustelle d'une autre semaine où personne n'a écrit reste hors de la liste.

## Coût
Les chats de la semaine d'à côté sont lus comme ceux de la semaine ouverte.

## Banc
`src/modules/dispoteam/komm/__tests__/bs-wochen-1226.test.jsx`. Retour : retirer la valeur.
