# LOT K2 · les gabarits du domaine `lehren` — un posé, deux refusés avec leur motif

Tête de mesure : `l4c-k2` **`3f8e706fc`**. Juge : `node scripts/v10/lauf4/ecran/pruefen.mjs --still`.
Répartition : `REPARTITION-DES-TROIS.md` de CET, tête `79d48db43`, LOT K2 — 191 fautes, 60 portes, 27 domaines.
Les ancres de ce document sont toutes **résolues** par `ankerPruefen` (`scripts/v10/lauf4/code-anker.mjs`,
relevé de 2 558 ancres à cette tête), jamais seulement proposées — c'est la garde que COORD demande depuis
le `fuhrpark-zuordnung` de K7.

## LA MESURE, AVANT ET APRÈS, SUR LA MÊME TÊTE

| | jouable pour de bon | à blanc (recette à écrire) | à reprendre |
|---|---:|---:|---:|
| AVANT `3f8e706fc` | 4 060 | 290 | 1 833 |
| APRÈS, un seul gabarit posé | **4 062** | 287 | **1 831** |

Les 9 fautes du domaine `lehren` étaient toutes sur **un seul jour**, `2026-12-08.kontrolle.json` :
les contrôles du Gate Sweep. Elles tombent à **6**, dont une qui n'est plus « aucune recette d'écran »
mais « exige des valeurs que le geste ne porte pas : aktion » — un refus **nommé**, pas un trou.

## ① `lehrenRepository.lehreSchreiben` — POSÉ

`scripts/v10/lauf4/ecran/rezepte/tor-lehrenRepository-lehreSchreiben.json`. Le détail est dans son
`anmerkung`. Trois choses que la carte de CET ne pouvait pas dire, et qui viennent de la source :

1. **La carte Erfahrung n'existe pas tant qu'aucune Baustelle n'est choisie** (`LnwTab.jsx:499`,
   garde `gewaehlt && gruppe`). Le registre nommait cet obstacle comme bloquant. Il tombe : l'option de
   la liste **REND le client** (`LnwTab.jsx:396`), et `eingabe.geltung.kunde` porte exactement cette
   chaîne. Le pas vise donc par `text` (niveau `enthalten` de `treffer`) et non par `wert`, qui
   exigerait la clef du Kasten — que le geste ne porte pas.
2. **Le formulaire est dans un `<details>` fermé** (`ErfahrungAbschnitt.jsx:243`, pas d'attribut `open`).
   L'ancre unique que la carte nomme, `erfahrung.festhalten-speichern`, ne cliquerait rien sans un clic
   préalable sur le `summary`. **Une ancre qui résout n'est pas une ancre atteignable.**
3. **Aucun pas pour `geltung`, et c'est mesuré** : `GELTUNG_FELDER` vaut
   `[kunde, art, funktion, material, unterkunft]` (`lehren.js:51`) — `baustelle`, que `erfahrungKontext`
   porte aussi, n'en est pas. Une seule case est rendue, pré-cochée, et la geltung écrite est exactement
   celle des gestes. J'avais commencé à écrire un pas qui décochait « Baustelle » : la lecture de
   `GELTUNG_FELDER` l'a supprimé.

**CE QUE LE GABARIT REFUSE EXPRÈS**, et c'est le troisième geste des trois : celui dont `aktion` vaut
`null`. La liste s'ouvre sur la PREMIÈRE action du bereich (`:218`), jamais sur « keine » ; omettre le
pas écrirait une action que le geste ne demande pas, **sans que rien ne le dise**. Viser par `text`
serait pire : au niveau `enthalten`, `treffer` fait `includes("")`, vrai pour la première option.

> **REMÈDE D'UN CARACTÈRE, POUR L'AUTEUR DES GESTES.** L'option « keine » existe et porte `value=""`
> (`ErfahrungAbschnitt.jsx:261`). Un geste portant `aktion: ""` au lieu de `aktion: null` passerait :
> `fehlendeWerte` (`rezepte.mjs`) ne compte comme absence que `undefined` et `null`, pas la chaîne vide.
> Cela concerne `2026-12-08|gf|veraltet|lehrenRepository.lehreSchreiben#kontrolle`.

## ② `lehrenRepository.lehreSchliessen` et ③ `lehrenRepository.lehreWiederoeffnen` — REFUSÉS, ET VOICI LA PREUVE

Le registre de CET disait : « eingabe.id = `<id lehre:ln:… rendu par lehreSchreiben>` — id de
remplacement, même famille que les autres portes *clôturer/rouvrir une fiche créée plus tôt* ».
Cette famille s'est déjà ouverte une fois, sur `anschlaegeRepository.loeschen` : K4 a posé `titel`,
l'écran REND le titre, et le gabarit trouve la LIGNE par une valeur rendue — l'id suit tout seul.

**ICI, CE CHEMIN EST FERMÉ, ET PAS PAR PRUDENCE : PAR UNE MESURE.**

Les lignes rendent bien de quoi les distinguer : la Lehre ouverte est un
`li[data-anker="erfahrung.lehre"][data-lehre]` dont le texte est `<b class="kp-a-text">{l.text}</b>`
(`ErfahrungAbschnitt.jsx:177-180`) ; la Lehre fermée est un `li.kp-a.kp-info[data-lehre]` avec
`<span class="kp-a-text">{lehre.text}</span>` (`:344-345`). **C'est l'EINGABE qui ne porte rien** :
`{ id: "<prose>", grund, von, drole }`. Pas de `text`, pas de `bereich`, pas de `geltung`.

Et ce n'est pas rattrapable par « il n'y en a qu'une », comme sur l'Aushang. `state:lehren` naît vide
(`src/lib/backup.js:558`) : les seules Lehren de la fenêtre sont celles que le jour écrit. Or **le jour
en écrit DEUX**, et les contrôles exigent qu'on les distingue :

| geste | porte | `erwartet` | la Lehre qu'il doit viser |
|---|---|---|---|
| `teamleiter\|passage\|lehreSchreiben` | écrit | `ok` | texte A, « Der Bauüberwacher unterschreibt nicht immer selbst… » |
| `gf\|veraltet\|lehreSchreiben` | écrit | **`ok`** | texte B, « Die Materialliste vor dem Versand… » |
| `teamleiter\|passage\|lehreSchliessen` | ferme | `ok` | **une Lehre ouverte** |
| `gf\|veraltet\|lehreSchliessen` | ferme | **refus « Diese Lehre ist schon geschlossen. »** | **une Lehre DÉJÀ FERMÉE** |
| `teamleiter\|passage\|lehreWiederoeffnen` | rouvre | `ok` | **une Lehre fermée** |
| `gf\|veraltet\|lehreWiederoeffnen` | rouvre | **refus « Diese Lehre ist nicht geschlossen… »** | **une Lehre OUVERTE** |

Les deux gestes de chaque paire portent une eingabe **identique au caractère** sauf le `grund` et le
`von`, et le `grund` n'est pas rendu sur la ligne ouverte — il se tape dans la boîte APRÈS le clic.
Les deux Lehren ont le même `bereich` et la même `geltung`, donc **les deux apparaissent dans la même
liste** : `lehreId` se calcule sur `(bereich, geltung, text)` (`lehren.js:150`), et `erfahrungFuer` les
retient toutes les deux pour cette situation.

**Un gabarit qui prendrait la première ligne ne se tromperait pas une fois sur deux : il FABRIQUERAIT
LE VERDICT.** Les deux contrôles `veraltet` attendent un refus que seule la BONNE ligne produit ; sur
l'autre ligne ils passeraient, ou refuseraient pour l'autre motif. Un gabarit faux est pire qu'un
gabarit absent — et celui-là serait faux là où ça compte le plus, sur les contrôles.

> **REMÈDE, ET IL EST DE LA MÊME FORME QUE CELUI DE K4 SUR L'AUSHANG.** `lehreId` est déterministe sur
> `(bereich, geltung, text)` — le repository le dit lui-même (`src/lib/erfahrung/repository.js:30` et
> `:138`). Il suffit donc que ces six gestes portent **`text`** (le texte de la Lehre visée) à côté de
> leur `id` de remplacement. L'écran rend ce texte sur les deux listes, ouverte et fermée ; le gabarit
> trouverait la ligne par `li:has(.kp-a-text:has-text("${eingabe.text}"))`, exactement comme
> `tor-anschlaegeRepository-loeschen` trouve l'annonce par son titre. **Je ne l'écris pas moi-même :
> ces gestes ne sont pas de mon lot.** Je pose le gabarit le jour où la clef y est.

**ET LE CLIC QUE PERSONNE N'A ENCORE NOMMÉ, pour quand ce jour viendra** : la liste des Lehren fermées
est elle aussi dans un `<details data-anker="erfahrung.geschlossen">` fermé (`:335`). Le bouton
`erfahrung.lehre-wiederoeffnen` (`:351`) n'est atteignable qu'après un clic sur son `summary`. La carte
de CET ne nomme que le bouton.

## CE QUE JE N'AI PAS MESURÉ, ET QUE JE NE DEVINE PAS

Combien de Baustellen du client « DB InfraGO · RB Mitte » la semaine du 08.12 porte. S'il y en a
plusieurs, `treffer` prend la première (`findIndex`, aucune détection d'ambiguïté). Cela ne change pas
la Lehre écrite — `baustelle` n'est pas un `GELTUNG_FELD` — mais cela change les candidats `Quelle`
pré-cochés. Le doute est écrit dans l'`anmerkung` du gabarit, pas effacé.
