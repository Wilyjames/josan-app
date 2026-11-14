# Interrupteur `read_from["statistik.quartal_sprung"]` — GF-06 (train 41, couloir C2a)

Code : `src/legacy/App.jsx` (4 lignes REMPLACÉES par les assembleuses de M4, fichier travail/M4/lignes/T41/GF-06.txt sur coord/bus-1111) : l.584 import `periodeSchreiben` + lecteur `quartalSprungAn` (via `stammSchalterAn`, déjà importé l.289) ; l.5731 la vue Quartal reçoit `zurQuartalsbilanz` ; l.12680 signature de `QuartalView` ; l.12727 le bouton « 📊 Quartalsbilanz ».
Fonction pure du pas de période : `periodeSchritt` dans `src/modules/statistik/logic.js` (banc `src/__tests__/t41-c2a/gf06-periode-schritt.test.js`).
Source : fix/luecken-statistik e897795485. Aucune migration. Côté client seulement.

## AUS (défaut)
Rien ne change : la vue Quartal n'a pas de bouton vers la Statistik.

## EIN
Pour qui a le droit `rentab` : un bouton « 📊 Quartalsbilanz » dans la vue Quartal. Il écrit la période « quartal » dans la mémoire de session (`periodeSchreiben`, même clé que la Statistik) et ouvre la Statistik (rentab) sur le Quartal.

## Qui perd quoi
Personne. Sans `rentab`, le bouton n'existe pas, sous AUS comme sous EIN.

## Basculer
`… value || '{"statistik.quartal_sprung":"an"}'::jsonb …` ; retour : `value - 'statistik.quartal_sprung'`.
Texte neuf (allemand, à traduire) : « Quartalsbilanz ».
