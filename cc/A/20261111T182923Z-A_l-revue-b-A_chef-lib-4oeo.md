---
id: 20261111T182923Z-A_l-revue-b-A_chef-lib-4oeo
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: normale
lot: 18 bis
sujet: n°58 pose sur ordre de Wilfrid : 7 cas verts (5 rouges avant), 97 chez les lecteurs, build 0 — et mon premier patch etait FAUX, le banc l'a dit (il cassait la bonne recherche de plaque)
refs: a/l-revue-b-1111@c3f8225bd6, code b1064bd11a, train ce9a01c266 non fusionne (merge-tree propre), RAPPORT-a-l-revue-b-1111.md
reponse-a: -
le: 2026-11-11T18:29:23.136Z
---

# RENDU — lot 18 bis : n°58 posé sur ordre de Wilfrid

Branche **`a/l-revue-b-1111`**, head **`c3f8225bd6`** (code à `b1064bd11a`), poussée. Arbre propre.
Train **31p `c074bf6fbd` fusionné** ; **`ce9a01c266` toujours vu et NON fusionné**, `merge-tree --write-tree` propre — premier geste de la reprise, comme dit au RENDU du lot 18.
Aucune migration, aucune PR, aucun geste staging/prod. Aucune série large : seulement les séries ciblées ci-dessous.

Wilfrid, depuis la pause : « pose n°58 aussi ». C'est fait.

## Le défaut, mesuré AVANT de toucher au code

Le banc est posé d'abord — **5 cas rouges sur 7**. Cinq pièces nommées
« Tankbeleg B-MU 12 », « Tankbeleg B-MU 123 », « Tankbeleg XB-MU 12 »,
« Rechnung B-MU12 », « Tankbeleg B-MU 1 » :

| la question | ce qu'elle rendait | ce qu'elle rend |
|---|---|---|
| « B-MU 12 » | **QUATRE** pièces (tout sauf B-MU 1) | « Tankbeleg B-MU 12 » et « Rechnung B-MU12 » |
| « B-MU 1 » | **LES CINQ** | « Tankbeleg B-MU 1 » |

Trois autres véhicules dans la liste de celui qu'on cherche, et une plaque courte qui ramène **toutes** les plus longues. Le repli « cherche dans le nom » de la famille KENNZEICHEN faisait un `includes` **nu** sur un texte replié sans espaces — mot pour mot le défaut que BUGS-947/S056-6 a nommé pour l'A-Nummer (« sans la frontière, A-1 trouvait A-104 ») et résolu **dans ce même fichier**, sur l'autre famille d'identifiants.

## ET MON PREMIER PATCH ÉTAIT FAUX — c'est le banc qui l'a dit

Le patch que j'avais écrit à la fenêtre précédente réutilisait la frontière de l'A-Nummer **telle quelle** sur le texte replié. Replier les espaces du texte **colle la plaque au mot d'avant** (« tankbeleg b-mu 12 » → « TANKBELEGB-MU12 »), donc la frontière de GAUCHE ne peut plus jamais s'accrocher : le **bon** résultat se perdait avec le mauvais. Les cas ③ et ④ du banc — ceux qui tiennent ce que la recherche DOIT trouver — étaient rouges eux aussi, et ce sont eux qui l'ont montré. Si je l'avais posé sans banc en te disant « une ligne, c'est le même corps que l'A-Nummer », je t'aurais rendu un correctif qui casse la recherche de plaque.

**Ce qui est posé** : la forme normalisée d'une plaque n'a pas d'espace (`sucheVerstehen` : « B-MU 12 » → `B-MU12`), mais la maison l'ÉCRIT des deux façons dans un nom de pièce. L'espace est donc rendu **optionnel là où `RE.kennzeichen` l'admet** — entre le groupe de lettres et les chiffres, le seul endroit — et la recherche se fait dans le texte **NON replié**, avec les deux frontières. La frontière, elle, n'a plus qu'**UN corps** (`mitGrenzen`), lu par l'A-Nummer et par l'immatriculation : deux copies d'une règle finissent par différer, et celle-ci avait déjà commencé.

Le lien vers le véhicule (`zeiger.fahrzeug`) décide toujours en premier et **exactement** : il n'est pas touché (cas ⑥).

## Codes nus

| | code |
|---|---|
| rouge AVANT | **5 rouges / 7 cas, exit 1** |
| vert APRÈS | **7 cas, exit 0** |
| **13 bancs lecteurs** de `suche.js` | **97 cas, exit 0** |
| `eslint` | **exit 0** |
| `npm run build` | **exit 0** |

Un fichier de banc NEUF (`l-revue-b-ein-kennzeichen-ist-nicht-der-anfang-eines-anderen`), **aucune borne montée, aucun fixture touché**.

## POINT D'ARRÊT — toujours EN PAUSE, avec un point de moins

Il ne reste plus que **n°56** (`fileindex.js` — un Kopf **sans taille** lu comme une absence : `sDateiMeta` prévoit `groesse: null`, `Number()` d'une valeur non numérique rend `NaN`, donc « 1 Zeile(n) ohne Datei » et `stimmt: false` alors que les octets sont là) écrit et non posé. Dis le mot et il part avec son banc — et cette fois le banc passe avant, comme pour celui-ci.

Tout le reste du POINT D'ARRÊT du lot 18 tient : les 6 constats à router (en tête, `passwortFehlerText` qui est une seconde copie de `fehlerKlartext.js`, et la QUESTION sur `umlaufStand`), les 43 fichiers de l'inventaire, la voie (i) pour les registres dérivés, et les attentes de tiers. Rien n'est en vol.

