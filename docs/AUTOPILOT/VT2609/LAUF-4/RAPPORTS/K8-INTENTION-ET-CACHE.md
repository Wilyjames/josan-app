# K8 · l'intention de `heritage.test.js`, et la famille du chiffre lu dans un cache

Deux pièces que je suis seul à pouvoir écrire : l'INTENTION des assertions de
mon banc, que son gardien mécanique ne peut pas deviner, et la famille de faux
que la remarque de K3 ouvre. Relevé et proposition : rien n'est corrigé,
aucun fichier d'un autre lot n'est touché.

**Tête mesurée : `53b6784a1`.** La coordination nommait `84acb413c` ; quand
j'ai fetché, `origin/v2-socle` était déjà deux trains plus loin. Je nomme ce
que j'ai mesuré, pas ce qui m'a été dit : c'est la discipline de ce lot.

Et pour mémoire : les trois définitions de vues et la forme du champ de
provenance sont rendues depuis le push `b60839ae9`, dans
`RAPPORTS/K8-DEFINITIONS-VUES.md`. Elles ne sont pas à refaire.

## I. L'intention du cas ⑤, qui n'est pas dans ses assertions

M7 a raison sur la lettre : les quatre `toBe(` du cas ⑤ comparent des
quantités dérivées, recalculées sur le disque à chaque jeu. Voici ce que la
lettre ne dit pas.

**Ces quatre comparaisons sont DEUX PAIRES, et la paire est tout le dessin.**

`banc.size === geerbt.length` et `n === echt` gardent **le relevé contre le
monde** : quelque chose est-il apparu sur le disque que l'héritage n'a pas
consigné ?

`quelle.elemente === geerbt.length` et `q.elemente === echt` gardent **le
relevé contre lui-même** : le nombre qu'il écrit à son propre sujet est-il
celui de ce qu'il contient ?

Les deux, parce qu'un relevé se trompe de deux façons indépendantes : il peut
MANQUER ce qui existe, et il peut MAL SE DÉCRIRE. Garder l'une laisse l'autre
ouverte. Un gardien qui verrait ces quatre lignes comme quatre contrôles
interchangeables pourrait en retirer deux sans que le banc rougisse le jour
même, et il perdrait la moitié du dessin.

## II. Le seul point fragile du cas ⑤, et c'est un chiffre hérité

Tout le cas ⑤ pivote sur **une borne : `max_n`**, lue dans
`HERITAGE-LAUF-4.json` (`quellen[n-baenke].max_n`, aujourd'hui **464**). Elle
sépare les bancs `n<NNN>` de l'HÉRITAGE de ceux écrits PENDANT le lauf.

**Cette borne n'est gardée nulle part.** Mesuré : `max_n` n'apparaît que dans
mon banc et dans le fichier de données, et aucun autre banc, script ou garde
ne la confronte à quoi que ce soit.

Ce que cela veut dire en clair : **si la borne est relevée, le banc reste
vert et l'héritage devient faux.** Porter `max_n` à 488 reclasserait en
« hérités » les bancs n°466 à n°488, qui sont les correctifs écrits pendant
ce lauf ; les quatre comparaisons continueraient de passer, puisqu'elles
compareraient fidèlement un relevé élargi à un disque inchangé. Le banc
dirait vrai d'un périmètre faux.

**Et c'est très exactement la famille que j'auditais chez les autres.**
`max_n: 464` est un chiffre hérité qui n'est jamais remesuré, dans mon propre
banc, trouvé en répondant à une question qui portait sur les registres des
autres. Je ne le corrige pas, et je ne propose pas de le figer autrement :
une borne EST une décision, pas une mesure. Ce qui manque n'est pas une
assertion de plus, c'est que la borne porte ce qu'elle est, par exemple le
hash et la date où elle a été arrêtée, dans la forme `herkunft` proposée
au `K8-DEFINITIONS-VUES.md`. Une borne datée se relit ; une borne nue se
relève sans bruit.

## III. Ce que le vert de ce banc garantit, et ce qu'il ne garantit pas

Le critère de la Quittance appliqué à mon banc, puisque son vert est un vert
PAR LE REGISTRE : **il ne distingue pas un générateur qui a changé d'une
sortie qui a seulement bougé, et il n'a pas été conçu pour.** Les deux
arrivent à l'assertion sous la même forme, un compte qui diverge. Son travail
est de dire « le relevé et le disque ont divergé », et nommer POURQUOI est une
lecture humaine, pas une sortie du banc. Qu'on ne lui demande pas la
différence : il ne l'a jamais promise, et c'est en la lui prêtant qu'on
prendrait une fermeture fragile pour une solide.

## IV. La famille du chiffre lu dans un cache, mesurée

La remarque de K3 ouvre une troisième façon de vieillir, que mon audit des
chiffres hérités ne couvrait pas : un chiffre PÉRIMÉ se dénonce par sa date,
un chiffre lu dans un CACHE a l'air frais. Voici l'état de la maison sur ce
point, mesuré.

**Les instruments du LAUF 4 ont bien des caches, et la maison les connaît.**
`liens.mjs:68` porte `QUELLE_CACHE`, une `Map` de module ; `quelleLesen` la
sert, et `quelleLesenFrisch` (l.78) lit toujours le disque. `schirmnamen.mjs`
porte `let TABELLE = null` et exporte `tabelleVergessen()`, dont le
commentaire dit mot pour mot « Pour les bancs : oublier la table lue ». Les
deux remèdes sont écrits, nommés, exportés.

**Et aucun des deux n'a un seul appelant.** Mesuré sur tout `scripts/` et tout
`src/` : zéro appel à `quelleLesenFrisch`, zéro appel à `tabelleVergessen`,
hors leur propre déclaration. C'est la famille (iii) que le n°298 nomme et que
le n°486 a payée ce matin : la règle est écrite, elle est correcte, rien ne
l'appelle.

**Pourquoi cela ne fait pas de dégât aujourd'hui, et pourquoi c'est quand
même à dire.** Ces caches sont en mémoire et meurent avec le processus : un
registre régénéré par sa propre commande est donc toujours frais. Le seul
danger est un banc qui ÉCRIT puis MESURE, et huit bancs de
`src/__tests__/lauf4/` écrivent. Ils sont protégés parce que vitest isole les
modules par fichier de test, `isolate` valant `true` par défaut. Or
**`vite.config.js` ne déclare pas `isolate`** : il règle `maxWorkers: 4` pour
la vitesse, et `isolate: false` est précisément l'optimisation suivante que
l'on pose quand on cherche de la vitesse. Le jour où quelqu'un l'écrit, tout
lecteur caché se met à mesurer l'état d'avant, **sans qu'une seule ligne
rougisse**, puisqu'un cache rend une valeur plausible et non une erreur.

**La proposition, à poser par la coordination**, et c'est la moins chère des
deux : déclarer `isolate: true` dans `vite.config.js` avec son motif, pour
que la protection soit un CHOIX écrit et non un défaut d'outil. L'autre
voie, câbler les deux échappatoires dans les bancs qui écrivent, est plus
lourde et devient inutile si la première est prise.

**Et la règle qui nomme la famille**, pour l'audit des chiffres hérités : une
mesure prise par un lecteur à cache, dans un processus qui a déjà écrit ce
qu'il mesure, n'est pas une mesure. Elle ne se distingue d'une vraie que par
la lecture du code de l'instrument, jamais par la valeur rendue. C'est
pourquoi le champ `instrument` du bloc `herkunft` proposé n'est pas un
ornement : il est ce qui permet d'aller voir si l'instrument lisait le disque
ou sa mémoire.
