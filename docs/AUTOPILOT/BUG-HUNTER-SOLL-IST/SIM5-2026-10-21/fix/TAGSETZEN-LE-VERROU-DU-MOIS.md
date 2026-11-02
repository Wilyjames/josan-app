# La colonne de l'Einsatztabelle n'avait pas le verrou du mois

**O6, les moyens — 23.10.2026. Défaut mesuré, corrigé, prouvé par dix clauses
et cinq sondes.**

## Le fait

`unterkunftRepository.tagSetzen` (`src/modules/unterkunft/repository.js:522`) est
la porte jour-par-jour du plan : choisir un logement pour un homme un jour donné
**borne à la veille** la période couvrante d'un **autre** logement — il a déménagé
— ou la **supprime** si elle ne durait qu'un jour.

Elle déplace donc des **nuits**, et une nuit est un loyer.

**Toutes les autres portes du module qui déplacent une nuit consultent le
verrou du mois clos** : `belegen` / `belegungPatchen` (l.460), `freigeben`
(l.687), `auszugZuruecknehmen` (l.731), les paiements (l.597, 645, 1496, 1550,
1636, 1662), la Zuordnung (l.1306), le Vertrag (l.1412), l'Entscheidung (l.1869,
1893, 1915, 2034). **Vingt appels. `tagSetzen` : aucun.**

## Le dégât, chiffrable

Un séjour 10.09 → 30.09 dans un septembre **clos**. Un clic sur le 15 le borne au
14 : **quinze nuits de loyer disparaissent d'un mois déjà arrêté**, sans un mot —
ni refus, ni avertissement. Le Monatsabschluss est précisément la promesse que ce
chiffre ne bouge plus.

Et dans l'autre sens, le même faux : poser une journée dans un mois clos y fait
**apparaître** un loyer qui n'y était pas.

## La règle appliquée est celle de la maison

`belegungPatchen`, juste au-dessus, l'énonce depuis le train 4 (18.10.2026) :

> « les mois **changés** se demandent au verrou — l'ancienne borne comme la
> nouvelle »

Des **bornes**, pas des étendues. Je la suis au mot : pour chaque séjour que le
geste déplace, le mois de ses anciennes bornes et celui des nouvelles ; plus le
mois du jour où une journée naît.

## Ce qui est construit

`src/modules/unterkunft/monatsTore.js` (95 l., **neuf**) — pur, et il ne refuse
rien : il répond à une seule question, *quels mois voient leur contenu changer*.
Le refus reste où il a toujours été, dans `monatSperrePruefen`, seule autorité du
verrou. Toutes les autorités sont empruntées : `deckt` et `tagVorher`
(`logic.js`), `gleicherName` (`lib/format.js`), `berlinTagPlus`
(`lib/dates.js`). **Aucune seconde autorité de mot.**

**Pourquoi un fichier et pas trois lignes dans la porte** : `repository.js` est
cité par numéro de ligne par les artefacts du LAUF 4 — **373 lignes distinctes,
1 751 citations**. On y remplace, on n'y insère jamais. Les deux retouches sont
donc **strictement neutres en lignes** : l'import en bout de la l.43, le verrou en
bout de la l.525 — et la l.526 **est citée**, elle n'a pas bougé d'un cran.
**2271 → 2271 lignes, 373 citations relues, 0 écart.**

## La clause décisive

**④** — un séjour 25.09 → 10.10, **septembre ouvert, octobre clos**. Un clic sur
le 28.09 le borne au 27.09 et fait disparaître **tout octobre**. Un verrou qui ne
lirait que le mois du jour cliqué (septembre, ouvert) laisserait passer. C'est le
**demi-correctif** que cette clause interdit — et c'est exactement le défaut que je
portais déjà à l'état : le verrou d'`App.jsx:10920` teste le mois du **jour
affiché**, pas celui de l'ancienne borne.

La sonde le prouve : remplacer l'appel par `[datum.slice(0,7)]` allume **④, et
elle seule**.

## La clause symétrique

**⑩** — un verrou qui refuse **trop** rend la colonne inutilisable, et c'est un
défaut symétrique de celui qu'on répare. Un séjour d'août **clos** que le jour
touché ne concerne pas ne doit **pas** bloquer un geste d'octobre. Sonde : ignorer
`deckt` → ⑩ rouge.

## Verdict

Banc `sim5-tagsetzen-le-verrou-du-mois-manquait-a-la-colonne.test.js`, **10
clauses**. **Rouge d'abord 7/10** — ①②④⑤⑥⑦⑨ sur le comportement, ③ et ⑧ vertes
d'emblée (le mois ouvert passe, le magasin muet ne fabrique pas un refus : la
doctrine de `monatSperrePruefen` lui-même). Après : **10/10**.

**Cinq sondes**, chacune avec son assertion d'applicabilité : verrou retiré → les
sept rouges d'origine ; seul le mois du jour cliqué → ④ ; anciennes bornes
oubliées → ④ ; la journée qui naît non comptée → ⑥ ; `deckt` ignoré → ⑩.

**Voisinage sous la serrure**, tous les bancs de `tagSetzen` compris (`lauf4`,
`szenario.17`, `bugs947/l01`, `bugs947/l13`, `lib`) : **353 fichiers / 5191
clauses / 0 rouge**. Gate Sweep **677 portes / 0 rot**.

## Limite connue, dite plutôt que cachée

Un séjour 25.09 → 10.12 raccourci au 27.09 fait aussi changer **octobre et
novembre**, que la règle des bornes ne regarde pas. C'est vrai de
`belegungPatchen` depuis le train 4 : la convention de la maison est celle des
bornes. Rendre **cette** porte plus stricte que sa voisine créerait deux
vocabulaires pour un seul fait — ce que la maison se reproche ailleurs
(`logic.js:belegverlustErlaubt`). La question « bornes ou étendues » porte sur une
vingtaine d'appels : elle est **routée**, pas tranchée par moi.

## Ce qui reste chez O1

`App.jsx:10920` — le verrou de l'écran teste le mois du jour affiché, pas celui de
l'ancienne borne d'un séjour raccourci. Le verrou du dépôt le couvre désormais
(un refus est un refus, d'où qu'il vienne), mais l'écran gagnerait à **prévenir
avant** le clic plutôt qu'à rendre une erreur après. `src/legacy/App.jsx` m'est
interdit en écriture : routé.
