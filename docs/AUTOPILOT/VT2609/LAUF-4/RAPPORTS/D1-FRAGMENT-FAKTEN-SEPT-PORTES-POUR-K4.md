# D1 → K4 · LA SUBSTANCE MESURÉE DES SEPT FICHES `FAKTEN`

**Commissionné par COORD le 15.10.2026**, après que K12 a nommé les neuf portes
sans fiche et que la plume est passée à K4 (faire entrer une porte dans le jeu
est une écriture dans `kontrollen.mjs` — **le fichier d'un autre lot, interdit
à mon lot ; je ne l'ai pas touché et je ne le toucherai pas**).

**CE DOCUMENT NE CONTIENT QUE DU MESURÉ.** Chaque ligne a sa source en
`fichier:ligne` ou son banc. Ce que je n'ai pas pu mesurer est **nommé comme
tel** à la fin — et c'est une décision de K4, pas un trou de ma mesure.

Mesuré sur le socle 90 (`2e0f72388`), tête D1 `l4c-d1`.
Bancs : `src/__tests__/lauf4/d1-23-ce-que-les-instruments-du-banc-voient.test.js`
(6 passed, EXIT=0) · instrument des appelants :
`scripts/v10/lauf4/d1-appelants-reels.mjs`.

---

## ⓐ LE PIÈGE QUI TOUCHE LES QUATRE PORTES DE `notifications`, ET QUI EST LE PLUS COÛTEUX

> **DEUX PORTES ADJACENTES PEUVENT ÊTRE VISIBLES PAR DES INSTRUMENTS
> DIFFÉRENTS. « QUI ÉCRIT L'UNE ÉCRIT L'AUTRE » EST VRAI DE LA PLUME ET FAUX
> DE LA FICHE.**

Le monde du banc **est la démo** : `banc/sandkasten.mjs#zustandSetzen` fait
`setDemo(true)`, et `notificationsBackend()` (`notifications/repository.js:37`)
lit cette liaison vive. **Joué, et la table est épinglée dans une clause du
banc** — ce n'est pas une lecture de code :

| porte | `fussabdruck` | journal | `neueMeldungen` | `state:notifstatus` écrit |
|---|---|---|---|---|
| `bestaetigen` | `["<meldungen>"]` | `[]` | 0 | **non** |
| `ablehnen` | `["<meldungen>"]` | `[]` | 0 | **non** |
| `markUngelesen` | `[]` | `["notification_ungelesen"]` | 0 | **oui** |
| `quittungZuruecknehmen` | `[]` | `["notification_quittung_zurueckgenommen"]` | 0 | **oui** |

**LES DEUX PAIRES SONT COMPLÉMENTAIRES, ET CHACUNE EST AVEUGLE À L'INSTRUMENT
QUI VOIT L'AUTRE.**

* **`bestaetigen` / `ablehnen`** écrivent **dans la cloche** → le footprint les
  voit, **et elles ne tracent RIEN** dans le monde du banc. Leur code le dit
  (`repository.js:655-658`) : « les backends `demo` et `tables` ne tracent pas :
  la démo est un banc de recette ». **Mesuré des deux côtés, même banc** :
  `journal en DÉMO = []` · `journal par le KV = ["notification_bestaetigt"]`.
  → **Une fiche dont le bloc `audit` nomme une action de journal sera FAUSSE ET
  VERTE.** Si `audit` doit être rempli, il doit nommer le backend.
* **`markUngelesen` / `quittungZuruecknehmen`** n'ont **AUCUN corps démo** et
  routent à la main « tables sinon kv » (`:1397`, `:1398`) : en démo elles
  prennent le **KV**. Tout leur effet vit dans le sidecar `state:notifstatus`,
  que `JOURNAL` (`banc/sandkasten.mjs:49`) **exclut du footprint**
  (`^state:(kaskade_journal|notifv2|notifstatus)$`, vérifié dans la clause).
  → **Le footprint ne voit RIEN. Seul AUDIT les voit.** Une fiche dont
  `doppel.zaehlt` s'appuie sur « le monde a bougé » sera FAUSSE ET VERTE.
* **`neueMeldungen` = 0 pour les quatre.** La forme ⑦ de COORD, **sur une
  seconde famille** : ici ce n'est pas une réémission à l'identique, c'est un
  **changement de STATUT sur la même cloche**, et le compteur ne compare que
  les id. Le correctif que K2 a en main (comparer l'id **et** le contenu)
  couvre aussi cette famille.

---

## ⓑ LES QUATRE PORTES DE `notifications`

**UN SEUL APPELANT CHACUNE, ET C'EST LE MÊME FICHIER.** Mesuré :
`notifications/hooks.js:92` · `:96` · `:107` · `:110`. Aucun appel à vide.

Le code y dit **pourquoi**, et c'est à citer dans les quatre fiches :

> « trois portes étaient nées la veille SANS aucun appelant d'écran (garde G8,
> rouge) — une porte que personne ne peut pousser n'existe pas. **LE HOOK EST
> LE CHAÎNON MANQUANT : L'ÉCRAN NE CONNAÎT PAS `who`, IL NE CONNAÎT QUE LE
> GESTE.** »

**Conséquence pour `eingabe` : les quatre portes sont POSITIONNELLES et leur
premier paramètre est un DESCRIPTEUR DE DESTINATAIRE que l'écran ne passe
jamais** — `{ art: "ma", id: "<maId>" }`, ou `{ art: "dispo", drole: "<rôle>" }`.
C'est `nsVon(who)` qui en fait la clef du sidecar.

| porte | façade | signature réelle | corps |
|---|---|---|---|
| `bestaetigen` | `:1373` | `(who, id)` | demo `:209` · kv `:659` · tables `:1143` |
| `ablehnen` | `:1374` | `(who, id, grund)` | demo `:216` · kv `:667` · tables `:1152` |
| `markUngelesen` | `:1397` | `(who, id, { grund })` | **pas de démo** · kv `:570` · tables `:1186` |
| `quittungZuruecknehmen` | `:1398` | `(who, id, { grund })` | **pas de démo** · kv `:581` · tables `:1190` |

**LE MOTIF EST OBLIGATOIRE POUR LA SECONDE PAIRE ET ABSENT DE LA PREMIÈRE.**
Les deux passent par `statusKorrigieren` (`:548`), qui **LÈVE** sans motif :
`if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich")`
(`:550`), après `if (!id) throw new Error("Meldung fehlt")` (`:549`).
→ **une fiche dont l'`eingabe` omet `grund` recevra une LEVÉE, pas un refus.**
`bestaetigen` n'a aucun motif ni aucune garde ; `ablehnen` accepte un `grund`
**optionnel** et le pose sur la cloche (`ag`, `:681`) **en plus** du journal —
R7, `:671` : « LE MOTIF SE RELIT SUR LA CLOCHE, PLUS SEULEMENT AU JOURNAL …
un refus dont on ne peut plus dire POURQUOI à l'endroit où il se voit se
transforme en caprice trois jours plus tard ».

**IDEMPOTENCE, mesurée à la source et non supposée** : `bestaetigen` passe par
`_setStatusErstmals` (`:605`) — « une date déjà posée appartient au geste qui
l'a posée » (`:588`) — et un second clic **n'écrit rien** : « première fois » se
mesure sur une valeur posée (`!neu[k]`) et non sur la présence de la clef.
`ablehnen` écrase en revanche **le motif** hors du helper (`:681`), parce que
« le motif d'un refus corrigé doit pouvoir écraser le précédent ».
Pour la seconde paire, `statusKorrigieren` **réécrit** (`patch` direct) et
**trace toujours**, avec `vorher` → `nachher` lus dans le sidecar (`:556-561`).

**Les actions de journal exactes** (chemin KV, le seul qui trace) :
`notification_bestaetigt` · `notification_abgelehnt` ·
`notification_ungelesen` · `notification_quittung_zurueckgenommen`.

---

## ⓒ LES DEUX PORTES DE `antraege`

### `sonstigeAntraegeRepository.schichtStorniert` — façade `:1636`, corps `:1329`

```
async schichtStorniert({ tag = null, schichtKey = null, schichtRef = null,
  akteur = null, grund = null } = {})
```

**UN appelant réel, mesuré : `src/legacy/App.jsx:9301`**, et il appelle en
`.catch(...)` **détaché** — la cascade ne bloque pas la sauvegarde du plan.
Son `eingabe` réelle, relevée sur place :

```
{ tag: week.tag,
  schichtRef: { weekTag: week.tag, block: bi, tag: d },
  akteur: (verlaufAkteur() && verlaufAkteur().name) || drole || null,
  grund }
```

**ELLE REND `[]` SANS RIEN FAIRE si la clef ne se résout pas** (`:1333`) **ou
si aucune demande OUVERTE ne porte cette Schicht** — `antraegeEntfallenLassen`
« ne prend que les ouvertes ». Une fiche dont l'`eingabe` ne pose pas d'abord
une demande ouverte sur cette case mesurera `[]` et sera verte à vide.

### `sonstigeAntraegeRepository.schichtenAbgleichen` — façade `:1639`, corps `:1369`

```
async schichtenAbgleichen({ akteur = null } = {})
```

**ZÉRO appelant sous son nom entier.** Le seul site est **interne au module** —
`antraege/repository.js:1596`, dans `uebersicht()` — **et il l'appelle à VIDE**
(`kv.schichtenAbgleichen()`). C'est légitime : sa signature est entièrement
repliée, et le code dit qu'**elle ne lève JAMAIS** (`:1594` : « une liste doit
s'afficher même si le plan est muet »).

**C'EST UNE PORTE CONVERGENTE, ET SA FICHE DOIT LE DIRE.** Son propre
commentaire (`:1365`) : « CONVERGENT : après la fermeture, la demande n'est
plus ouverte, donc le passage suivant ne réécrit rien (et ne resonne pas) ».
→ **DOUBLE CLICK et IDEMPOTENCE sont verts PAR CONSTRUCTION.** Si la fiche ne
le dit pas, leur vert passera pour une mesure alors que c'est un fait de
conception — et le jour où la convergence casserait, personne ne le saurait.

**ET LE DOUTE NE FERME JAMAIS** (`:1360`) : `gefunden:false` — plan
illisible, semaine purgée, référence d'une autre forme — **laisse la demande
vivante**. « Une panne de lecture ne doit pas coûter un Tausch. » Une fiche qui
attend une fermeture sur un plan absent mesurera l'inverse de la règle.

---

## ⓓ `planungRepository.readWeek` — `src/data/repositories/planung.js:793` — **LA PLUS PIÉGÉE DES SEPT**

```
async readWeek(tag, { basis = true } = {})
```

K12 avertit : **un nom de lecture qui écrit vraiment**, et c'est exact. Mais la
cause **n'est pas le `read` du nom**, et la fiche doit porter la vraie cause :

> **UNE LECTRICE QUI ÉCRIT N'ÉCRIT PAS TOUJOURS : CELLE-CI N'ÉCRIT QUE SI DEUX
> MAGASINS SE CONTREDISENT.**

**TROIS CONDITIONS CONJOINTES**, lues une par une dans la source :

1. `planungBackend() !== "tables"` → **retour immédiat**, aucune écriture
   (`:794-798`) ; seule la base de fusion est mémorisée (`basisMerken`) ;
2. la semaine **absente des tables** (`w` faux) → retour du KV, **aucune
   écriture** (`:804`) ;
3. tables et KV **équivalents** → `gleichwertig(ohneStand(…), ohneStand(…))`
   retourne les tables, **aucune écriture** (`:511`).

Alors seulement `tabellenSchreiben` écrit (`:513`), et le journal part
**best-effort dans un `try/catch` avalé** (`:514-517`) :

```
logEreignis({ domaene: "plan", aktion: "plan_tabellen_nachgezogen", ref: tag,
  details: { tag, grund: "KV ausserhalb der Tabellen geschrieben" } })
```

→ **`audit` doit noter que la trace peut MANQUER sans que la porte échoue**, et
`doppel`/`idempotenz` doivent dire qu'**après le rattrapage les deux magasins
s'accordent, donc le second appel n'écrit plus** — convergence, comme
`schichtenAbgleichen`.

**ONZE APPELANTS RÉELS, aucun à vide** (mesuré) : `src/data/schichtTor.js:125` ·
`src/legacy/App.jsx:1537`, `:1658`, `:1712`, `:1736` ·
`src/lib/baustelleCascade.js:1643` · `src/modules/dokumentation/repository.js:117`,
`:593`, `:754` · `src/modules/kraftstoff/components/VerbrauchMeineWoche.jsx:26` ·
`src/modules/kraftstoff/hooks.js:302`. **C'est de loin la plus appelée des
sept** — raison de plus pour que sa fiche ne soit pas calquée sur une lecture.

---

## ⓔ CE QUE JE NE PEUX PAS MESURER, ET QUI EST UNE DÉCISION DE K4

**AUCUN JOUR DU DREHBUCH NE JOUE AUCUNE DES SEPT : 0 sur 86, mesuré.**

Une fiche porte `tag` et `tagBeleg` (« DREHBUCH-14-TAGE.md:&lt;ligne&gt; : &lt;qui&gt;
joue &lt;quoi&gt; le &lt;jour&gt; »). **Pour ces sept, il n'y a aucun geste à citer.**
Choisir le jour, l'acteur, la vue, l'écran et l'ancre est donc **une décision de
Drehbuch, pas une mesure** — et je ne la prendrai pas à la place de qui tient la
plume. Les cinq champs que je laisse vides, nommément :

`tag` · `tagBeleg` · `ansicht` · `schirm` · `anker` (et le `funktion` qui en
découle).

Deux repères utiles quand même, mesurés :

* **les quatre de `notifications` n'ont qu'un chemin d'écran, le hook** — leur
  `anker` doit être celui du bouton de la cloche, pas d'une vue de liste ;
* **`schichtenAbgleichen` n'a aucun bouton du tout** : elle part de
  `uebersicht()`. Sa fiche décrira un geste qui **ouvre la liste**, pas un geste
  qui clique la porte.

---

## ⓕ ET LE CRITÈRE DE FIN QU'ON M'AVAIT DONNÉ EST FAUX — MESURÉ

Le critère relayé était : « `node scripts/v10/lauf4/kontrollen.mjs --pruefen`
passe à EXIT=0 quand les neuf fiches existent ». **Il ne mesure pas les fiches.**
Sa sortie (`kontrollen.mjs:1852`) est
`fehler.length || (pruefen && abw.length) || bericht.fehlendeFakten.length`, et
sur ma tête, en exécutant leur outil :

```
fehler.length                 = 0
bericht.fehlendeFakten.length = 0     ← AUCUNE fiche manquante selon son propre outil
abw.length                    = 9     ← « diffère : 2026-11-26.kontrolle.json », etc.
portes jouées par kontrollen.mjs = 515
les 7 portes dans FAKTEN         = ABSENTES, les 7
les 7 portes dans le jeu         = NON JOUÉES, les 7
```

**Les deux sens sont cassés** : écrire les fiches ne fera pas passer `--pruefen`
à 0 (les 9 fichiers restent à régénérer, et les portes restent hors du jeu donc
hors de `fehlendeFakten`) ; régénérer les 9 fichiers le fera passer à 0 **avec
les fiches toujours absentes**.

> **UN CRITÈRE DE FIN QU'ON PEUT SATISFAIRE SANS FAIRE LA CHOSE, ET QUE FAIRE
> LA CHOSE NE SATISFAIT PAS, N'EST PAS UN CRITÈRE DE FIN.**

Le critère juste nomme `FAKTEN[<tor>]` directement, **et** l'entrée des portes
dans `tore` — les deux étant des écritures dans `kontrollen.mjs`, donc chez K4.
