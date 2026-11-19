# `chat:glueckwunsch_selbst_1119` — Team › « Josan Mitarbeiter » (Alle), le vœu d'anniversaire

19.11.2026 · HOTFIX, sur ordre du propriétaire (00:55 Berlin). La clé est neuve et AUS par défaut.

## Constat
Sur la capture du fil « Josan Mitarbeiter », tout le monde envoie le même long vœu. La cause : « Glückwunsch senden » envoyait directement un texte fixe (`glueckwunschText`, `src/modules/chat/geburtstagFeier.js`). Cela venait de deux écrans : `AlleMitarbeiterKanal.jsx` (Mitarbeiter) et `dispoteam/komm/KommTeam.jsx` (Dispo).

## Comportement
- **AUS** (clé absente, autre valeur, lecture ratée) : l'écran d'hier, à l'octet. Le clic envoie le texte fixe.
- **`"an"`** :
  - Le bouton devient « Glückwunsch schreiben ». Le clic n'envoie **rien** : il remplit la saisie du fil avec une proposition courte, modifiable, curseur à la fin. On envoie avec le bouton d'envoi normal.
  - La proposition vient d'une liste de 100 vœux courts et tous différents (`src/modules/chat/glueckwunschVorschlaege.js`, ordre du propriétaire 00:58 : « même une liste de 100 vœux »). Elle est choisie par une empreinte stable de (expéditeur, personne, jour) : deux collègues ont le plus souvent une proposition différente, et la même personne revoit la même au rechargement.
  - Sur la carte, 3 puces « Andere Vorschläge » remplacent le texte du champ. Elles n'envoient rien.
  - L'envoi depuis ce champ porte l'id `geb-<ma>-<jour>-<moi>` : un vœu par personne et par jour, et ensuite « Gratuliert ✓ ». Un texte vide ne part pas. Aucun texte n'est imposé : si la personne écrit le sien, c'est le sien qui part.
- Le serveur ne change pas (même porte `team_alle_senden`).

## Code
- `src/modules/chat/glueckwunschVorschlaege.js` : les 100 propositions.
- `src/modules/chat/geburtstagSelbst.js` : la clé, le choix par empreinte, les 3 autres propositions.
- `src/modules/chat/components/GeburtstagKarte.jsx` (+ `geburtstagKarte.css`) : le libellé et les puces, seulement sous `selbst`.
- `src/modules/chat/components/AlleMitarbeiterKanal.jsx` et `src/modules/dispoteam/komm/KommTeam.jsx` : le clic remplit la saisie. La longueur de KommTeam reste 1270.

## Allumage
```sql
update public.app_config set value = value || '{"chat:glueckwunsch_selbst_1119":"an"}'::jsonb where key = 'read_from';
```
Retour : `value - 'chat:glueckwunsch_selbst_1119'`.

R9 (390 et 1280), un jour où quelqu'un a son anniversaire :
- côté Mitarbeiter et côté Dispo : le clic sur « Glückwunsch schreiben » n'envoie rien, et le champ est prérempli ;
- une puce remplace le texte, et l'envoi part sous l'id `geb-…` ;
- un deuxième compte voit une autre proposition.

## Banc
`src/__tests__/hf-geburtstag-selbst-1119/geburtstag-selbst.test.jsx`.
