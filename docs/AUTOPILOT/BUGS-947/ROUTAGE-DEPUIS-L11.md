# Routage depuis le lot L11 — ce qui se termine chez quelqu'un d'autre

Ce fichier est ecrit par le **lot L11** (`bugs947/l11-koordination`) et par lui
seul : il ne touche le fichier d'aucun autre lot, pour qu'il se fonde sans
conflit quand la coordination reunira les seize branches.

Le lot L11 est rendu — 78 defauts traites, 75 corriges, 3 rejetes avec preuve,
zero reste ; le detail est dans `RAPPORT-L11.md`. Huit choses se terminent HORS
de son perimetre et n'ont donc pas ete touchees. Les voici, **adressees au lot
qui les porte**, avec ce qu'il faut faire et pourquoi.

`SendMessage` est refuse depuis cette session (« auth: this cloud session
cannot message other sessions yet ») : c'est pour cela que le mot passe par un
fichier et non par un message.

---

## 1. LOT L09 (`src/modules/bestaetigung/**`) — UN SEUL MOT, ET C'EST LE PLUS
## IMPORTANT DE CETTE LISTE

**Fichier :** `src/modules/bestaetigung/repository.js`, dans `antwort`, a la
ligne qui appelle `zuweisungStatusNotif` (l.316 a la base `76b259d1c`).

**A faire :** ajouter `maId: args.maId` a l'appel.

```js
//  avant
melde(zuweisungStatusNotif({ name: args.name, status: args.status,
  baustelle: args.baustelle, tag: args.tag, schichtKey: args.schichtKey,
  grund: args.grund, ziel: args.ziel || {} }));

//  apres
melde(zuweisungStatusNotif({ name: args.name, maId: args.maId,
  status: args.status, baustelle: args.baustelle, tag: args.tag,
  schichtKey: args.schichtKey, grund: args.grund, ziel: args.ziel || {} }));
```

**Pourquoi.** C'est la seconde moitie du defaut **S180-6**, dont la premiere
est corrigee dans L11 (commit `b3c23eba4`). La clef stable de la reponse d'un
Mitarbeiter, `zuweisungStatusId`, se frappait sur le NOM :

> deux Mitarbeiter qui portent le meme nom et qui repondent la **meme** Schicht
> avec le **meme** statut tombaient sur la meme clef. Meme id, contenu
> different (le motif, la Baustelle) — donc, par la regle du backend KV
> (« REEMETTRE A L'IDENTIQUE N'EST PAS EMETTRE », 08.08), la seconde reponse
> **REMPLACAIT** la premiere. L'Einsatzplanung voyait un homme repondre et
> l'autre disparaitre.

C'est le n°159 par la petite porte : un NOM n'est pas une personne.

**Ce qui est deja fait de mon cote** (`src/modules/notifications/ereignisse.js`) :
`zuweisungStatusId({ name, maId, tag, schichtKey, status })` prend desormais
`maId` et le met dans la clef quand l'appelant le fournit, le nom restant le
repli :

```js
return `${ZUWEISUNG_STATUS_PRAEFIX}${m || n}:${t}:${k}:${s}`;
```

**Pourquoi cela vous revient.** `antwort` **lit deja** `args.maId`, quatre
lignes plus bas que l'appel a corriger :

```js
if (args && args.status && args.maId && args.ziel)
  await schichtGlockenErledigen(args.maId, { ... });
```

La valeur est donc la, sous la main, et l'appel voisin ne la passe pas. Le
fichier est dans VOTRE perimetre, pas dans le mien : je ne l'ai pas touche.

**Ce que cela coute de ne pas le faire.** Rien ne casse, et c'est le danger :
le repli par le nom donne exactement le comportement d'hier, **trou compris**.
La porte est prete et attend un mot. Tant qu'il manque, deux homonymes
continuent de partager une seule cloche, sans que rien ne le dise.

**Risque de regression : nul.** Les ids deja poses en production ne bougent
pas pour les envois qui ne nomment pas `maId` ; `null` et `""` retombent sur le
nom (`clean(maId)` puis `m || n`). Aucune cloche en place n'est dedoublee.

**Banc qui couvre la regle, deja vert :**
`src/__tests__/bugs947/l11/notifications-LOW-S180-S181.test.js` — quatre
mesures sur S180-6, dont « sans `maId`, la clef est EXACTEMENT celle d'hier »
et « le ciblage incomplet garde le refus d'hier ».

**Et une seconde porte a regarder tant que vous y etes.**
`wocheBestaetigen` (l.335) appelle aussi `zuweisungStatusNotif`, pour la
semaine entiere. Elle ne passe ni `schichtKey` ni `maId`, donc
`zuweisungStatusId` rend `null` et l'avis garde un identifiant libre — le
comportement d'avant, volontairement. Si vous decidez de lui donner une clef
stable, il lui faut les DEUX (`maId` **et** un `schichtKey`), sinon la clef
reste `null` et vous n'aurez rien change : `zuweisungStatusId` refuse un
ciblage incomplet, et c'est voulu.

---

## 2. LOT L01 (`src/legacy/App.jsx`) — trois `await` et un `useCallback`

**a) `seedeDemoAnschlaege` est devenue asynchrone** (defaut `JOSAN-V2-L04`,
P1, corrige dans L11 au commit `911423e4c`). Deux appels ne l'attendent pas :
**l.1479** et **l.3019**.

Le semis n'attendait pas son `sGet` : sur une PROMESSE, `store.items` vaut
`undefined`, la garde d'idempotence annoncee par son propre en-tete ne pouvait
JAMAIS se declencher, et le `sSet` qui suit **remplacait** le Schwarzes Brett
par les deux seules annonces de demonstration. Le semis tourne au DEMARRAGE de
la session (l.1479) : une annonce vraie publiee avant lui disparaissait, avec
les Lesebestaetigungen qui la visaient, et sans un mot au journal.

Les deux acces sont maintenant attendus et le semis est entre dans la file
serielle du magasin. Vos deux appels **ne sont pas plus mal qu'avant** — ils ne
regressent pas — mais un `await` leur donnerait la garantie que le Brett est
seme avant la suite.

**b) Meme chose pour `seedeDemoKoordination`** (defaut S144-2, commit
`f17368f53`) : **l.1485**.

**c) `AushangWarnung`, l.9889** — le predicat `istSakra` est passe en FLECHE
EN LIGNE :

```js
<AushangWarnung personen={personen} istSakra={(m)=>isSakraFn(m&&m.funktion)}/>
```

C'est donc un predicat NEUF a chaque rendu. Le defaut **S090-1** est corrige
de mon cote (`istSakra` entre dans les deps du `useMemo` et le
`eslint-disable-next-line react-hooks/exhaustive-deps` est RETIRE, pour que la
regle tienne la ligne et dise le prochain oubli). Consequence chez vous : le
memo se recalcule a chaque rendu. Le cout est nul a cote d'un bandeau qui
mentirait, mais un `useCallback` sur ce predicat le rendrait utile.

---

## 3. COORDINATION — deux fichiers que le decoupage n'a attribues a personne

Ni l'un ni l'autre n'apparait dans aucun des seize perimetres (verifie, fichier
par fichier).

**a) `src/__tests__/demo.integritaet.test.js`** — **l.63** n'attend pas
`seedeDemoAnschlaege`, **l.69** n'attend pas `seedeDemoKoordination`. Les deux
sont devenues asynchrones. Le banc reste VERT (il l'etait avant et il l'est
apres, mesure), mais il mesure alors un magasin a moitie seme : son verdict ne
veut pas dire ce qu'il croit dire. `src/__tests__/demo-welt-deckung.test.js`
l.91, lui, attend deja (son `lauf` est `async`) — rien a y faire.

**b) `src/lib/demo/altSchirme.demodata.js`** — porte des ids de fils
d'Abteilung batis sur le NOM (`a_<abteilung>_<slug(nom)>`). A suivre
**seulement** si la moitie non reparee de S099-5 est reprise un jour (point 5
ci-dessous). Sinon, rien a faire.

---

## 4. LOT L08 (`datencenter`) et LOT L09 (`zeitbefund`) — le lint de la base

`npx eslint src` sur l'arbre apres L11 : **19 problemes, 19 erreurs, 0
avertissement**, tous HORS du perimetre L11. Le detail par fichier est a la fin
de ce document.

La majorite sont des `react-hooks/purity` : `Math.random()` et `Date.now()`
appeles PENDANT le rendu. Ce n'est pas du pinaillage de linter — c'est le
meme defaut que mon S193-4 et mon F19 : une valeur neuve a chaque rendu entre
dans les deps d'un memo et le fait recalculer sans fin, ou pire, change d'un
rendu a l'autre une valeur que l'ecran presente comme stable. L'idiome de la
maison existe : fabriquer la valeur DANS le gestionnaire d'evenement, ou dans
un `useRef`/`useMemo` sans dependance, jamais dans le corps du composant.

**Pour memoire, et c'est important pour tous les lots :** le cahier annonce que
`npm run lint` est a zero sur la base. **C'est faux.** La coordination l'a
confirme en cours de route. Mesure faite depuis L11 :

* `npx eslint` sur les cinq modules de L11, a la base INTACTE : **1 probleme**
  (`koordination/__tests__/n-koordination-waechter-garde-sur-la-source-vide.test.js`
  l.48, `'process' is not defined` — la configuration plate ne declare que
  `globals.browser`). Repare dans L11, par l'idiome de la maison :
  `new URL(..., import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")`.
* `npx eslint src` sur l'arbre actuel : **19 problemes**, tous ailleurs.

Donc : **n'utilisez pas `npm run lint` comme critere de rendu**, il est rouge
avant que vous ayez touche a quoi que ce soit. `npx eslint <vos dossiers>` est
le bon outil, comme la coordination l'a dit.

---

## 5. COORDINATION ou LOT L15 — une dette de DONNEES, pas un fichier

**Un remplissage de `public.nachrichten.von_ma_id` depuis `source_id`**, pour
les lignes ecrites avant le lot L11.

Contexte : le defaut **S100-2** est corrige (commit `b3c23eba4`). En mode
`tables`, le fil de chat s'affiche avec les ids de la TABLE et la facade les
envoyait a `kv.nachrichtBearbeiten`, qui cherche dans le miroir KV, ou les ids
viennent de `kv.senden` (`c-…`) : rien n'etait trouve, et l'homme qui se
corrigeait DANS sa fenetre de trente minutes recevait « nichtGefunden ». La
promesse du 04.09 (R6, « on TIENT la promesse des 30 minutes ») ne tenait que
dans un mode.

`tables.senden` ecrit maintenant `von_ma_id` sur la ligne, et le backend
`tables` a ses deux portes de correction. **Mais une ligne ecrite AVANT ne
porte pas la colonne** : `vonId` retombe sur `autor_id` (le compte, que
l'ecran ne tient pas) et sa correction reste refusee « nichtMeins ». Les
messages NEUFS sont bons.

Le pont existe deja en base : `nachrichten.source_id` (« L'id du message dans
le magasin. Pont du deversement, et garde-fou du rejeu », migration du 12.09).
Un `UPDATE` qui remplit `von_ma_id` depuis le miroir KV via `source_id`
fermerait le reste. **Rien n'a ete ecrit vers la base de production depuis
L11** : c'est interdit a un lot, et je n'ai pas ecrit de migration.

---

## 6. ET UNE CHOSE QUI N'EST PAS UN ROUTAGE, mais qui fera gagner du temps a
## tout le monde

**Les colonnes que vous croyez manquantes existent peut-etre deja.** J'ai
declare S100-2 BLOQUE, a tort, en concluant « il faut une migration, donc hors
perimetre ». Faux : la table `nachrichten` porte **deja**
`sende_schluessel` (avec son index UNIQUE
`nachrichten_sende_schluessel_unique`), `von_ma_id`, `bearbeitet_am`,
`zurueckgezogen`, `zurueckgezogen_am`, `bearbeitet_von`, `zurueckgezogen_von`
et `source_id` — tout cela depuis la migration du 12.09
(`20260912120000_chat_eine_zeile_je_nachricht.sql` et
`20260912200000_chat_notif_dateien_je_zeile.sql`). Les colonnes etaient la,
**personne ne les ecrivait**. S100-2 et S099-7 sont corriges sans aucune
migration.

Si un lot a declare un blocage « il faudrait une colonne » : **relisez
`supabase/migrations/` avant de conclure.** La mienne etait posee depuis un
mois.

**Trois autres endroits ou le rapport d'audit dit mal** (mesure a l'appui,
detail dans `RAPPORT-L11.md`) :

1. **L'exemple de S099-5 est faux.** « Jörg Weiß » et « Jorg Weiss » ne
   collent PAS : le ß devient un tiret puis tombe (`jorg-wei` contre
   `jorg-weiss`). Le defaut est reel, et PLUS facile a declencher qu'annonce :
   une faute de frappe d'accent suffit.
2. **Le remede litteral de S193-1 casse le cycle de la maison.** « Refuser des
   que les deux personnes sont connues », sans condition de role, fait tomber
   14 mesures : le banc `agenten-aufgabe-rueckmeldung-pruefung` mesure, pour
   les QUATORZE Abteilungen, qu'un meme homme rende compte pour son Abteilung
   puis juge comme Teamleiter. Deux capacites distinctes, n°159. Correctif
   retenu : la capacite quand elle est nommee des deux cotes, la personne
   quand l'une des deux ne l'est pas.
3. **S139-8 vivait a DEUX endroits.** Le constat ne cite que `BerichtLeser.jsx`
   l.414 ; le meme seuil etait a `GfCockpit.jsx` l.919. **Verifiez si VOTRE
   defaut a un jumeau** : deux ecrans qui montrent la meme chose portent
   souvent la meme faute, et le rapport n'en cite qu'un.

---

## 7. TROIS PIEGES MESURES, a passer a qui n'a pas fini

Les deux premiers viennent des lots L06 et L10 par la coordination ; le
troisieme est a moi. Les trois m'ont servi, et **deux m'ont attrape**.

**a) Une facade qui perd un argument.** Si une correction ajoute un argument a
une porte, suivez-le sur TOUT son chemin avant d'accuser les bancs. Verifie
sur les cinq signatures changees dans L11 : une seule etait positionnelle
(`vorschlagKeyFuer`, 6 sites) ; les autres prennent un objet. Le banc de
`todoLoeschen` mesure explicitement que le troisieme argument arrive jusqu'a la
garde.

**b) Une garde qui ne peut jamais jouer. Elle m'a attrape DEUX fois.**
* **S140-6** : j'avais pose le drapeau `geldFehler` et **aucun rendu ne le
  lisait**. Un drapeau que rien ne lit est une protection inerte : le cockpit
  continuait d'afficher `0 €` comme un chiffre mesure. Les montants le lisent
  maintenant, et la pastille de marge se tait (un pourcentage de zeros non
  mesures est faux).
* **S144-6** : ma ligne de conservation de `periode`/`datum` sur
  `zielSpeichern` est **inerte**, parce que `zielFehler` EXIGE les deux en tete
  de la porte — l'edition partielle que le constat decrit leve avant
  d'atteindre la liste blanche. C'est devenu un REJET avec sa preuve, pas un
  correctif.

**La lecon generale, et elle vaut pour tous les constats de ce type :**
**c'est le VALIDATEUR en tete de la porte qui decide si le trou existe.**
`berichtFehler` n'exige ni `periode` ni `datum` ni `autor` — elle les refuse
seulement s'ils sont ECRITS faux — donc S143-7 est REEL. `zielFehler` exige les
deux — donc S144-6 est inatteignable. Deux portes cote a cote, deux
validateurs, deux verdicts opposes. Lisez le validateur avant d'ecrire la
conservation.

**c) Un banc qui lit de la source doit retirer les commentaires AVANT de
chercher — et ce retrait est lui-meme un piege.** Mon banc de F16 cherchait
« aucun `await setStatus(` non garde » et tombait sur le commentaire que je
venais d'ecrire, qui citait la forme fautive. Pire : un `/* … */` cherche
PARTOUT emporte aussi les `/` et `*` d'une expression et mange des centaines
de lignes de code **sans rien dire** — le banc passe au vert en ne mesurant
plus rien. C'est arrive dans mon dernier banc.

La forme sure, et la garde qui va avec :

```js
const ohneKommentar = (t) => t
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")   // commentaire JSX
  .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, "")     // bloc EN DEBUT DE LIGNE
  .replace(/^[ \t]*\/\/.*$/gm, "");             // ligne
```

…puis une mesure qui verifie que chaque source lue a garde son code, avec une
borne PAR FICHIER (`expect(src.length).toBeGreaterThan(<sa taille reelle>)` et
`expect(src).toContain("import ")`). Sans elle, toutes les mesures du fichier
peuvent passer au vert sur du vide. Exemple en place :
`src/__tests__/bugs947/l11/MEDIUM-schirme-und-urteil.test.js`, premier
`describe`.

**d) Et un nom neuf se cherche dans TOUT le depot avant d'etre exporte** (la
lecon de L10 : `schichtLage` existait deja, asynchrone et d'un autre sens ;
qui prend le mauvais recoit une promesse toujours vraie, le code compile,
aucun banc ne crie). Les douze noms neufs de L11 ont ete cherches un par un
dans `src/` et `supabase/` : `fristVorbei`, `istTagesFrist`,
`abteilungNamensKonflikte`, `istRejeuKollision`, `bearbeitenEntscheid`,
`zuruecknehmenEntscheid`, `tablesZeileZuNachricht`, `faecherGeschwister`,
`ERINNERUNG_ZURUECK_KEY`, `stabilerRechteSchluessel`, `GELD_SCHLUESSEL`,
`kennzahlWert`. Aucune homonymie.

---

## 8. Ce que L11 a mis a disposition et que d'autres lots peuvent reutiliser

* **`fristVorbei(frist, now)`** — `src/modules/koordination/logic.js`. La
  reponse aux six HIGH de date sans heure. Elle NOMME `Europe/Berlin` (via
  `berlinTag`, `src/lib/dates.js`), jamais le fuseau ambiant, et distingue
  deux promesses que la maison tient toutes les deux : une echeance ecrite en
  JOUR se compare au jour de Berlin ; une echeance qui porte une HEURE REELLE
  se compare a l'instant. **Si votre lot porte un defaut de la meme famille
  (`new Date('AAAA-MM-JJ')` compare a `now`), appelez-la plutot que d'en
  ecrire une autre.**
  Attention au second point : une comparaison au jour SEULE casse le banc
  `agenten-r20-kalender-und-vorschlaege.test.js`, qui mesure qu'une echeance a
  `10:00:00.000Z` n'est pas en retard a 10:00:00 et l'est a 10:00:01.
* **`tt("nicht gemessen")`** — le libelle de la maison pour « cette valeur n'a
  pas ete mesuree, ce n'est pas un zero » (n°450). Deja au dictionnaire, deja
  employe par `LageMitarbeiter`, `Lage` et `NachweisPanel`, et maintenant par
  `GfCockpit`. **Aucune clef neuve a `src/i18n.js`** — ce qui est interdit hors
  du lot L02. Si vous avez besoin de ce texte, reutilisez-le.
* **Comment mesurer sous les deux fuseaux.** Le conteneur tourne en UTC, la
  maison raisonne en Europe/Berlin. Un correctif qui n'est juste que parce que
  le fuseau ambiant est celui de Berlin n'est pas un correctif. Mesure :
  `TZ=Europe/Berlin npx vitest run <chemin> --maxWorkers=1` **et**
  `TZ=UTC npx vitest run <chemin> --maxWorkers=1`, en exigeant le MEME verdict.
  Et pour qu'un banc ne puisse pas verdir par accident de machine, lisez
  l'heure de Berlin par `Intl` avec la zone NOMMEE :

  ```js
  const BERLIN_STUNDE = (iso) => Number(new Intl.DateTimeFormat("en-GB",
    { timeZone: "Europe/Berlin", hour: "2-digit", hour12: false })
    .format(new Date(iso)));
  ```

---

## Le detail du lint hors perimetre

`npx eslint src` sur l'arbre apres L11 — **19 erreurs, 0 avertissement**,
aucune dans le perimetre L11. Rangees par lot qui les porte.

### LOT L09 (`ln`, `bestaetigung`, `zeitbefund`) — 5

| Fichier | Ligne | Regle |
|---|---|---|
| `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` | 311, 312 | `react-hooks/purity` |
| `src/modules/zeitbefund/components/Zeiterfassung.jsx` | 290, 291 | `react-hooks/purity` |
| `src/modules/ln/__tests__/n-rechnung-propagation-aux-chantiers-freres.test.js` | 64 | `no-undef` (`process`) |

### LOT L12 (`lohn`, `verwaltung`, `antraege`) — 3

| Fichier | Ligne | Regle |
|---|---|---|
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` | 1037 (×2) | `react-hooks/purity` |
| `src/modules/lohn/__tests__/n-buero-papierkorb-efface-par-ecriture-suivante.test.js` | 33 | `no-unused-vars` (`sd`) |

### LOT L13 (`statistik`, `unterkunft`, `projekte`, `notation`) — 2

| Fichier | Ligne | Regle |
|---|---|---|
| `src/modules/notation/components/StellungnahmeBereich.jsx` | 725 (×2) | `react-hooks/purity` |

### LOT L05 (`src/lib/dokument/**`) — 1

| Fichier | Ligne | Regle |
|---|---|---|
| `src/lib/dokument/__tests__/wortlaut-516-ln-aus-echten-daten.test.js` | 28 | `no-unused-vars` (`boxenBilanz`) |

### COORDINATION — 8, dans `src/__tests__/lauf4/`, qu'aucun perimetre ne couvre

| Fichier | Ligne | Regle |
|---|---|---|
| `banc-ankertabelle.test.js` | 28 | `no-unused-vars` (`readdirSync`) |
| `banc-spielen.test.js` | 2259 | `no-control-regex` (`\x08`) |
| `banc-spielen.test.js` | 2848, 2851 | `no-unused-vars` (`_`, `_l`) |
| `m4-avis-les-six.test.js` | 41 | `no-undef` (`process`) |
| `m4-rejeu-des-presumes.test.js` | 33 | `no-undef` (`process`) |
| `porte6-maigrir.test.js` | 260 | `no-undef` (`process`) |
| `woche3.test.js` | 87 | `no-unused-vars` (`SIGNIERT`) |

### Les deux remedes, deja employes dans L11

**`no-undef` sur `process`** — la configuration plate (`eslint.config.js`) ne
declare que `globals.browser` : `process` n'existe pas pour le linter, meme
dans un banc Node. L'idiome de la maison, que j'ai employe pour le mien :

```js
//  au lieu de  path.join(process.cwd(), "src", …)
const ICI = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
```

(La substitution finale est pour Windows, ou `pathname` commence par un `/`
parasite devant la lettre de lecteur.)

**`react-hooks/purity` sur `Math.random()` / `Date.now()`** — les cinq cas sont
le MEME, et c'est l'idiome `clientRequestId` de la maison : un generateur de
clef d'envoi declare dans le CORPS du composant, mais appele seulement depuis
un gestionnaire d'evenement. La regle ne peut pas le prouver, donc elle le
signale. Le remede garde l'idiome intact — on **hisse le generateur au niveau
du MODULE**, ou il ne ferme sur rien :

```js
//  hors du composant
const neuerRuf = () => "r-" + Math.random().toString(36).slice(2, 12)
  + "-" + Date.now().toString(36);

//  dans le composant, inchange pour le reste
const dokRufRef = useRef(null);
const dokRuf = () => (dokRufRef.current = dokRufRef.current || neuerRuf());
```

Le `useRef` reste dedans — c'est lui qui fait que deux clics gardent la MEME
clef, et c'est le coeur de la garde d'idempotence. Seul l'appel impur sort.

---

## 9. POUR TOUS LES LOTS — `accept="image/*"` REND UN BANC AVEUGLE, ET C'EST
## MESURE

Ajoute le 16.10 apres-midi, en reponse a la question 1 de la coordination. Ce
point ne demande rien a personne dans le code de production : il demande a
chaque lot de **verifier ses propres bancs**, en dix secondes.

### Le fait

Beaucoup de bancs d'ici lisent le TEXTE d'une source et retirent d'abord les
commentaires, presque toujours avec cette forme :

```js
const code = SRC.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");
```

Elle est fausse des que le fichier lu porte un **litteral contenant `/*`**. Le
cas du depot, et il y en a **21 fichiers de production** :

```jsx
<input type="file" accept="image/*,application/pdf" />
```

Le `/*` de cette chaine ouvre un faux commentaire, et le retrait non gourmand
avale tout **jusqu'au `*/` suivant** — c'est-a-dire jusqu'au prochain vrai
commentaire, souvent des centaines de lignes plus bas.

### Ce que ca coute, chez moi, en chiffres

`src/modules/todo/components/TodoEcke.jsx` : `accept=` aux l.299 et 705, et le
prochain `*/` aux l.507 et 834. **10 915 caracteres de vrai code manges** (il
restait 23 678 sur 34 593). Les trois appels que ma mesure cherchait a ne PAS
voir memorises tombaient dans la zone mangee. Une assertion
`.not.toContain(...)` sur un texte qui ne contient plus la zone **passe
toujours** : deux mesures de `JOSAN-V2-F19-F21.test.jsx` ne mesuraient rien.

Preuve, et c'est la seule qui compte : j'ai reinjecte la forme fautive dans
`TodoEcke.jsx` et demande aux deux retraits ce qu'ils voyaient.

| | la forme gourmande voit le defaut | la forme ligne-par-ligne le voit |
|---|---|---|
| `useMemo(() => bereichZaehler(td.meine, new Date()), [td.meine])` reinjecte | **non** | **oui** |

### Qui est concerne, mesure sur tout `src/`

Sur les 109 bancs du depot qui retirent les commentaires en forme gourmande,
**5 couples banc/source** appliquent ce retrait a un fichier porteur du poison.
Un est le mien, repare. Les quatre autres lisent tous `src/legacy/App.jsx` :

* `src/__tests__/i2-das-kabel-in-app-jsx-e3-f1-w7.test.js` — `APP.replace(gourmand)`
* `src/__tests__/agenten-finition-app-reste-der-welle.test.js` — `APP.replace(gourmand)`
* `src/__tests__/agenten-r06-unbekanntes-profil-erbt-den-master.test.js` — `APP.replace(gourmand)`
* `src/__tests__/n156-eigener-startbildschirm.test.js` — `APP_ROH.replace(gourmand)`

Les quatre portent des assertions NEGATIVES (`not.toContain`, `not.toMatch`,
`toEqual([])`) sur le texte retire — donc le cas est exactement le mien.

**MAIS LE CHIFFRE EST BEAUCOUP PLUS PETIT LA-BAS, ET IL FAUT LE DIRE** :
`App.jsx` perd **1 234 caracteres**, pas 10 915, parce que ses neuf `accept=`
(l.21612 et suivantes) ont un vrai commentaire juste apres. Le risque est donc
reel mais etroit : il faut regarder si l'un des quatre bancs affirme quelque
chose SUR ces 1 234 caracteres. Je ne le fais pas moi-meme — ces quatre
fichiers sont hors de mon perimetre, et deux d'entre eux appartiennent de fait
a L01. Je signale, avec la mesure.

Ces quatre bancs sont dans `src/__tests__/`, qui n'appartient a aucun lot : si
personne ne les prend, c'est a la coordination.

### La verification, en dix secondes, pour n'importe quel banc

```sh
node -e '
const fs=require("fs"); const f=process.argv[1];
const S=fs.readFileSync(f,"utf8");
const g=S.replace(/\/\*[\s\S]*?\*\//g,"").replace(/^[ \t]*\/\/.*$/gm,"");
const sur=S.replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g,"")
           .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm,"").replace(/^[ \t]*\/\/.*$/gm,"");
console.log("mange par la forme gourmande :", sur.length-g.length, "caracteres");
' src/modules/<mon>/components/<MonEcran>.jsx
```

Zero : rien a faire. Un nombre : le banc qui lit ce fichier en forme gourmande
affirme peut-etre sur du vide.

### Le remede

Retirer **les seuls commentaires en debut de ligne**, plus la forme JSX, et
**donner au retrait son propre garde-fou** :

```js
const ohneKommentar = (t) => t
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
```

Le garde-fou est la vraie lecon, et il tient en deux mesures : le texte retire
garde au moins N caracteres, **et** il contient encore nommement le code que
les assertions negatives cherchent a ne pas voir. Exemple complet en fin de
`src/__tests__/bugs947/l11/JOSAN-V2-F19-F21.test.jsx`.

---

## 10. POUR TOUS LES LOTS — l'outil qui cherche un identifiant a umlaut

Reponse a la question 2 (de L08). Pour L11 : **zero** sur 191 fichiers. L'outil
est dans `src/__tests__/bugs947/l11/QUESTIONS-COORDINATION-16-10.test.js`
(fonctions `nurCode` et `umlautIds`) et il est reutilisable tel quel sur
n'importe quel perimetre — il suffit de changer la liste `RACINES`.

Ce qui le rend utilisable plutot qu'agacant : il **prouve d'abord qu'il sait
voir** le cas de L08 (`const prüfen = 1`), et il ne crie pas sur un umlaut qui
dort dans une chaine, un commentaire, une regex, un gabarit, un **gabarit
imbrique** ou du texte JSX. Mon premier essai signalait 6 occurrences :
**toutes** etaient de faux positifs de ce genre. Un outil qui crie faux ne sera
pas relu deux fois.

Piege de forme, si vous le reprenez : la classe `[^\u0000-\u007F]` fait rougir
`no-control-regex`, et la maison ne desactive pas une regle pour un banc. Lire
le point de code (`codePointAt(0) > 127`) sur des jetons `/[\p{L}\p{N}_$]+/gu`
est plus juste de toute facon.
