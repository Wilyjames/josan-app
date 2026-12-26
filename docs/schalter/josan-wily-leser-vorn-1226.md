# josan:wily_leser_vorn_1226 — le lecteur très sûr parle avant la règle (Z0, 26.12.2026)

**Clé** : `read_from["josan:wily_leser_vorn_1226"] = "an"`. Aucune migration, aucun réseau. Sans effet si `josan:wily_trainiert_1225` est éteinte.
Modules : `src/modules/assistent/vorrang1226.js` (la règle), une ligne dans `trainiert1225.js`, une dans `AssistentFrage.jsx`.

**Empfehlung: aus**, tant que COORD n'a pas tranché sur les chiffres.

**Retour / Rückweg** : « aus » ou absente → tout reste comme sans la clé.

## Ce qui change, clé allumée

1. Le lecteur sûr à 0,9 ou plus lit autre chose que la règle : sa lecture passe, pour les questions et pour les cartes.
2. La règle et lui lisent deux cartes différentes : « Meinst du … oder … ? », la personne choisit.
3. Une carte dangereuse (effacer, annuler, argent, santé, droits, courrier au dehors) ne s'ouvre jamais contre la règle : « Meinst du … ? ».
4. Une question n'ouvre jamais une carte. Le « Ja » avant d'écrire reste partout.
5. Une lecture très sûre mais interdite au profil est dite comme telle, au lieu d'une réponse à côté.

## Essais

`src/__tests__/wily-trainiert-1225/vorrang-1226.test.js`.
