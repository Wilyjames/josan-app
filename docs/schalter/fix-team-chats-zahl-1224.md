# fix:team_chats_zahl_1224 — à côté de « Chats », le nombre des chats

**Clé** : `read_from["fix:team_chats_zahl_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : les profils du bureau, écran Team. Aucun droit changé, aucune donnée touchée, aucun calcul de paie.

**Le défaut** : à l'ouverture de Team, les rubriques sont repliées. Le nombre doré à côté de « Chats » additionne alors chats, Mitteilungen, Postfach, Aufgaben, Anträge et Anforderung. On le lit comme un nombre de chats : « 18 » pour 3 chats.

**Ce que fait la clé** (tranché par COORD4, 24.12.) :
- le nombre compte les chats non lus, archivés compris, rien d'autre ; rouge s'il y a un message « Dringend » non lu ;
- s'il reste quelque chose dans une rubrique repliée, un point sans nombre se pose à côté ; il est rouge quand une Anforderung est en retard. Le bouton le dit aussi au lecteur d'écran ;
- les rubriques dépliées gardent chacune leur propre nombre, comme hier.

**Rückweg** : « aus » ou absente → la somme d'hier.

**Empfehlung: an**

**Banc** : `src/modules/dispoteam/__tests__/chats-zahl-1224.test.js`.
