# ABW-A16-BUREAU — un seul juge, un seul vocabulaire, cinq états

**Lot** O1 « la coque » · **branche** `sim5/korrektur-o1` · 22.10.2026
**Périmètre étendu par écrit** (coordination principale, par délégation de
le propriétaire) à `bestaetigung/logic.js`, `UnbestaetigtBoard.jsx`,
`verwaltung/components/BestaetigungenTab.jsx`, `verwaltung/bestaetigungenAkte.js`.
**Banc** `src/__tests__/sim5-a16-bureau-ein-wort-ein-richter-fuenf-zustaende.test.js`
— **rouge 14/18, vert 18/18**.

## 1. Les trois défauts, et ce qu'ils avaient en commun

Le même nombre était demandé par trois écrans et aucun ne pouvait le lire à
l'autorité :

1. **la carte du Mitarbeiter** (`App.jsx`, `MaBestZaehler`) le calculait chez
   elle — mon propre geste du 22.10, et la coordination a eu raison : une
   fonction locale à `App.jsx` n'est importable par personne ;
2. **le board de la Dispo** (`UnbestaetigtBoard`, `stand`) réécrivait la règle
   de `zaehlende` dans un `for` à lui — la **troisième** écriture de « cette
   Schicht compte-t-elle ? » ;
3. **la Personalakte** (`bestaetigungenAkte.js:28`) lisait `st: e.st ||
   "offen"`, l'état **brut** de `state:conf2`, **sans jamais passer par
   `statusFuer`** : une Schicht confirmée **puis déplacée** s'y lisait encore
   « bestätigt » — dans le document même qu'on vient consulter six mois plus
   tard quand la Schicht est contestée, et que l'en-tête de ce fichier
   revendique.

Et le vocabulaire divergeait avec : `ST_WORT`/`ST_FARBE` tenaient **quatre**
états (`geaendert` absent, et il serait tombé en gris) et peignaient `offen` en
**gris** là où `FARBE` le peint **rouge**. Trois vocabulaires pour un fait :
la famille **n°97**.

## 2. Le juge, posé où vit déjà la règle

`bestaetigung/logic.js`, **après sa dernière ligne** (le fichier est cité par
ligne : `:177`, `:228`, `:248`, `:253` — rien ne glisse) :

* `bestaetigteVon` / `unbestaetigteVon` ;
* `zaehlungVon(week,name,statusMap)` → `{n,m}` ;
* `standProPerson(week,statusMap)` → un enregistrement par homme (`name`,
  `schluessel`, `n`, `m`, `stati`) ;
* `STAND_WORT` — **les mots** des cinq états, là où vivent déjà leurs couleurs.

`standProPerson` part de **`zaehlende(week)`** (sans nom, elle rend tout ce qui
compte) : la règle n'est donc pas réécrite une quatrième fois, et elle sort du
board. **`m` est le DÛ, pas l'affiché** : la carte grisée d'une Schicht annulée
reste à l'écran et n'entre pas au compte.

**`wochenBilanz` garde son compte** et n'a pas été touchée : elle répond à une
autre question (combien d'hommes sont tout verts, et les minutes confirmées).
Deux fonctions pour deux questions n'est pas une divergence.

## 3. Les trois écrans le LISENT

* **`App.jsx`** : `maBestZaehlung` disparaît ; `MaBestZaehler` appelle
  `zaehlungVon`, et les deux fonctions qui restent ne font que **passer** à la
  liste de cartes de l'écran, par identifiant (`eins` est `weekEinsaetze(week)`
  filtré sur le nom, l. 20689/20697 — les mêmes `id`). Le banc leur interdit de
  comparer un état à la main.
* **`UnbestaetigtBoard`** : le `for` sort de `stand`, qui vient de
  `standProPerson` ; **le n/m s'affiche sur la ligne de chaque homme en
  attente**, et le stand gagne **le compte de chacun derrière son filtre**
  « Nur unbestätigte zeigen ». Ce dernier comble un vrai trou : un homme qui a
  **refusé** toutes ses Schichten ne figure pas dans `ub.zeilen` (qui ne tient
  que `offen`/`pendeln`/`geaendert`) — il a répondu — et n'était pour autant
  pas confirmé.
* **`BestaetigungenTab`** : plus de table locale ; `farbeFuer` + `STAND_WORT`,
  donc **cinq** états et **`offen` en rouge**.

## 4. La Schicht déplacée, et ce qu'on ne prétend pas

`bestaetigungenVon(conf2, name, { weeks })` juge par `wochenStatus` /
`statusFuer` la Schicht que porte chaque ligne (`sKey`), avec une carte par
semaine calculée **à la demande** — un dossier porte des mois de vacations et
la plupart des semaines n'y sont pour rien.

**Et quand le plan n'est pas là, la ligne le DIT** : `geprueft:false`, la
pastille « Version nicht geprüft » et un mot en tête de l'onglet. On ne prétend
jamais ce qu'on n'a pas mesuré — ni « bestätigt » avec aplomb, ni `geaendert`
par supposition. `rohStand` reste sur la ligne pour que personne n'ait à
deviner ce que le magasin portait.

## 5. Ce qui reste, et qui n'est pas à moi

**`ABW-A16-AKTE-PLAN`** — `BestaetigungenTab` reçoit maintenant `weeks`, mais
**son parent ne le lui passe pas** : la ligne est
`VerwaltungBereich.jsx:3108`, hors de l'extension accordée. Une ligne, un
`weeks={weeks}` (le composant parent le reçoit déjà d'`App.jsx:6093`). D'ici
là l'onglet affiche la réponse telle qu'elle a été donnée **en le disant** —
le défaut ne se voit plus mais ne se tait pas non plus.

## 6. Mesures

* banc A16-bureau : **rouge 14/18 → vert 18/18** ;
* mon banc A16 du matin, **remesuré** : il tenait l'arithmétique, qui a changé
  de maison ; il garde ce qui est à l'écran (13/13). Une de ses clauses était
  **fausse sur la maison** — « la coque n'importe jamais `logic.js` » — alors
  qu'`App.jsx:413` importe `selbstAntwortErlaubtAusSnap` depuis toujours : la
  clause a été remise sur son fait, avec la citation, pour que personne ne la
  réécrive ;
* voisins immédiats joués à la main : `agenten-bauB-personalakte-bestaetigungen`
  9/9, `logic.test` 25/25, `agenten-r09-bilanz-zaehlt-doppelt` 9/9,
  `i18n.coverage` 10/10, `i18n.doublons` 5/5 ;
* **Gate Sweep inchangé** : 4206 grün · rot 0 · ohne 3197 · ohneTor 68 ;
* LAUF 4 : `git diff -U0` ne montre que `App.jsx:409` (1:1),
  `20945-20946` (2:2) et des actes **à partir de 22549**, c'est-à-dire dans le
  bloc que j'avais moi-même ajouté après l'ancienne dernière ligne. **Aucune
  citation `App.jsx:<n>` ne glisse** ;
* i18n : 3 clés × 5 langues (13209 → 13212). « neu zu bestätigen » manquait
  aux cinq ; « unsicher », « Alle zeigen », « Nur unbestätigte zeigen » et
  « Schichten bestätigt » y étaient déjà.
