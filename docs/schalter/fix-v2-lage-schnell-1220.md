# fix:v2_lage_schnell_1220

**Clé** : `read_from["fix:v2_lage_schnell_1220"]` = "an". Livrée AUS. Aucune ligne dans plan.js (clé fix:).
**Profil** : jedes Profil, das Lage (et la carte « Heute auf den Baustellen ») ouvre. Rien de visible : les mêmes textes, plus vite.
**Rückweg** : clé absente, illisible ou différente de "an" → `useKennungNamen` et `kennungErsetzen` (src/modules/v2/ansicht/terrain/kennungNamen.js) sont le code d'hier, à l'octet.

**Pourquoi** : n°130, « Lage lente ». Profil CPU de la prod réelle (K-CONCEPT-LOTS, 8e88ae71b3, 150 MA, 40 Baustellen, chefin, toutes les clés AN) :
- Lage devient visible en 2 s, mais il faut 20 à 25 s avant le calme ;
- 69 % du temps est dans kennungNamen.js : `kennungErsetzen` 21 s et la boucle des raisons 11 s, sur un profil de 47,7 s (instrumenté) ;
- ① `useKennungNamen` rendait une NOUVELLE fonction à chaque rendu. Le `useMemo` de V2TerrainLeitung (deps `[verdikte, echt, kn]`) recalculait donc tout à chaque rendu : 26 fois au chargement, soit 83 200 appels de `kennungErsetzen` ;
- ② `kennungErsetzen` triait les ≈ 600 Kennungen à CHAQUE raison, puis les essayait toutes à chaque début de mot.

**Ce que fait la clé** (AN) :
- ① `useKennungNamen` rend la MÊME fonction tant que le profil, les Stammdaten (même référence dans le relais) et la règle des noms ne changent pas (`useMemo`). `namenRegel` est pure : elle ne lit que le profil et les Stammdaten.
- ② `kennungErsetzen` trie les Kennungen UNE fois par table (WeakMap), puis les range par 1er caractère en gardant l'ordre du tri d'hier : plus longue d'abord, ordre d'insertion à longueur égale. Le premier essai qui tient est le même, avec les mêmes bornes de mot (WORT), donc le texte est le même.

**Fichiers** : `src/modules/v2/ansicht/terrain/kennungNamen.js` seul. La ligne d'import React et 2 passages sont complétés, les aides sont ajoutées en fin de fichier. Aucun fichier épinglé ni de paie.

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun texte changé, aucune autre mémoïsation (V2TerrainLeitung inchangé).

**Banc** : `src/modules/v2/ansicht/terrain/__tests__/lage-schnell-1220.test.jsx`, en UTC et en Berlin. Il vérifie que AN et AUS rendent le même résultat sur :
- ① 20 000 raisons tirées, avec une table dense qui contient des Kennungen qui se recouvrent (« name:jo » et « name:jo berg », « MA-1 » et « MA-1.B »), plus des cas limites ;
- ② `verdikteMitNamen` pour le bureau, un Mitarbeiter et sans règle (toEqual) ;
- ③ le crochet, en rendu serveur ;
- ④ le HTML de la carte Leitung.

Deux mutations font rougir le banc : l'ordre des clés inversé donne 3 rouges, l'index tronqué donne 5 rouges.

**Mesure** : la prod réelle, avant et après, est mesurée par K-CONCEPT-LOTS (même outil que le profil).
