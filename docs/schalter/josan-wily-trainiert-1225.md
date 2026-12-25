# josan:wily_trainiert_1225 — le lecteur entraîné de Wily (S1 et MA-1, 25.12.2026)

**Clé** : `read_from["josan:wily_trainiert_1225"] = "an"`. Aucune migration, aucun réseau : les poids sont dans l'app.
Modules : `src/lib/assistent/trainiert/leser1225.js` (le lecteur, MA-1), `src/modules/assistent/trainiert1225.js` (sa place, S1), quelques lignes dans `AssistentFrage.jsx`.

**Empfehlung: aus**, tant que le lecteur de MA-1 n'est pas posé et mesuré.

**Retour / Rückweg** : « aus » ou absente → rien n'est chargé, rien n'est appelé, Wily répond comme avant.

## Ce qui change, clé allumée

1. Une phrase qu'aucune règle n'a lue passe au lecteur, avant « Das habe ich nicht verstanden ».
2. Lecture sûre : Wily répond et montre « Verstanden als … ». Moins sûre : « Meinst du … oder … ? », deux ou trois boutons.
3. Le lecteur ne répond jamais lui-même : droits du profil, garde des cartes et « Ja » restent derrière lui. Une lecture sûre mais interdite au profil est dite comme telle.
4. Un nombre, un nom ou un lieu absent de la phrase : la lecture tombe.

## Essais

`src/__tests__/wily-1224/trainiert-1225.test.js`.
