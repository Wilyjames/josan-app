# Les notes `ecran.spielbar:false` périmées — du jouable GRATUIT, sans écrire un gabarit

Écrit par **CET**, le **15.10.2026**, sur la tête `a463ada81` (branche `l4c-cet`, train 90).
Demandé par la coordination après ma levée sur `fuhrparkRepository.zuordnen`.

## La règle, et pourquoi elle vaut pour toute la campagne

**Une note `ecran.spielbar:false` qui date d'avant une prise d'app est PÉRIMÉE, pas vraie.**
C'est le témoin asséché par un progrès : la note disait juste le jour où elle a été écrite, et
le jour où l'ancre est posée elle accuse une app qui n'a plus le défaut. Une note périmée coûte
double — elle écarte un geste jouable, **et** elle dit aux lots qu'il n'y a rien à faire.

## La mesure

**1 390 gestes** portent `ecran.spielbar:false`. Classés par la forme de leur motif :

| classe | gestes | ce que la note affirme | testable contre l'arbre du jour ? |
|---|---:|---|---|
| **A** | **248** | « aucune ancre réelle », « ne porte ni data-anker, ni data-testid, ni id » | **OUI** — une ancre, ça se cherche |
| B | 139 | référence à un objet existant (`id`) non disponible depuis le contexte | non : c'est une VALEUR qui manque (K4) |
| C | 140 | champ sans correspondance connue dans le contexte | non : Drehbuch |
| D | 4 | pas d'horaire dans le contexte | non : Drehbuch |
| E | 859 | autre | à classer plus finement |

**Seule la classe A se teste mécaniquement**, et c'est elle que la coordination demandait.
L'instrument lit chaque `fichier:ligne` que la note cite, ouvre le fichier **du jour**, et dit si
une prise (`data-anker` / `data-testid`) vit à ±8 lignes de l'endroit accusé.

### Épreuve de l'instrument sur un cas déjà tranché à la main

`fuhrparkRepository.zuordnen` : l'instrument rend
`src/modules/fuhrpark/components/FuhrparkBereich.jsx:818 → PRISES : data-anker="fuhrpark-zuordnen-sofort"`.
C'est **exactement** la levée que j'avais trouvée à la main avant d'écrire l'instrument, retrouvée
sans moi. Un instrument qui confirme un résultat obtenu autrement, je le crois ; sinon non.

## LA PRISE LA PLUS LOURDE DE TOUTE MA PART : `planungRepository.writeWeek(Zusammengefuehrt)`

**201 gestes sur cette porte, dont 94 marqués injouables par UNE note.** Elle avance TROIS
affirmations. **Deux sont périmées, et c'est l'app elle-même qui le dit.**

**① « le `<select>` Funktion (App.jsx:10507) n'a AUCUN data-anker » → FAUX AUJOURD'HUI.**
`src/legacy/App.jsx:10681` porte :

```
<select className="k2-in cell" data-anker="k2-funktion" data-tag={dd}
  data-kasten={bi} data-zeile={pi}
  data-ma={effektiveZelle(pd).maId||""} data-baustelle={clean(b.titles&&b.titles[d])||""}
```

Et le commentaire posé juste au-dessus (`:10666-10679`) **nomme la raison du geste** :
« 13.10.2026 · K16 — LA PRISE DU CHOIX DE FONCTION. Mesuré : les gestes du Drehbuch qui posent une
Schicht étaient écartés de l'écran parce que ce choix ne portait AUCUNE prise ». **K16 a posé cette
prise POUR ces gestes-là, et la note n'a pas suivi.**

**② « Gemeldet/Abgerechnet réutilisent la MÊME ancre sur chaque ligne/jour/Kasten » → FAUX AUSSI.**
`:10720` et `:10730` passent désormais
`kennung={{"data-tag":dd,"data-kasten":bi,"data-zeile":pi,"data-ma":…,"data-baustelle":…}}` —
le jeu complet de discriminants, le même qu'au `<select>`.

**③ « `wertAufloesen` ne résout qu'un seul `$eingabe.<chemin>` sans concaténation » → PÉRIMÉE, ET
C'EST MA PROPRE MESURE QUI L'A PÉRIMÉE.** La forme interpolée `…${eingabe.chemin}…` a été ajoutée
le **12.10 au soir**, et `scripts/v10/lauf4/ecran/schritte.mjs:196-214` le dit en toutes lettres :
« la seconde a été ajoutée le 12.10 au soir sur la mesure de CET ». Donc
`"${eingabe.von}-${eingabe.bis}"` **se résout** : un champ unique « von-bis » n'est plus un mur.

**④ Et la quatrième affirmation TIENT, elle : l'Uhrzeit n'a toujours aucun discriminant.**
`:10132`, `<GeduldigesFeld … ankerName="kasten-uhrzeit" …>` — **pas de `kennung`**, là où ses deux
voisines l'ont reçue. Et le champ est par JOUR et par Kasten (`setDay(bi,d,"uhrzeit",v)`), donc
l'ancre se répète sur toute la semaine.

### Ce que cela vaut, mesuré geste par geste

Sur les **201** gestes de cette porte : **163 touchent `funktion`**, **164 portent `von`** et
**163 portent `bis`** (c'est-à-dire l'Uhrzeit, qui est un champ unique « von-bis »), et
**un seul** nomme `uhrzeit` comme chemin. Les clefs les plus portées sont `baustelle` (179),
`datum` (176), `maId` (164).

**Donc la moitié « Funktion » est écrivable dès maintenant, et la moitié « horaire » tient à UNE
EXPRESSION D'APP.**

## ET LE DÉFAUT D'APP QUE CETTE LECTURE A TROUVÉ — UNE PRISE JUSTE, AVEC UNE VALEUR INUTILISABLE

**`data-tag={dd}` rend une DATE, pas une clef.** `dd` vaut `dayDate(week.monday, d)`
(`src/legacy/App.jsx:9951` et `:10259`), et `dayDate` **rend un objet `Date`**
(`src/lib/dates.js:53` : `const d=new Date(m); d.setDate(d.getDate()+t); return d;`).
React écrit l'attribut par `String(date)` — donc
`data-tag="Mon Nov 23 2026 00:00:00 GMT+0100 (Mitteleuropäische Normalzeit)"` :
**dépendant de la langue ET du fuseau de la machine qui rend la page.** Aucun sélecteur ne peut
viser cela, et deux machines ne l'écriraient pas pareil.

Les deux `kennung` de `:10720` et `:10730` passent **le même `dd`**, donc elles ont le même défaut.

**La levée est une expression, et l'app porte déjà le bon idiome onze lignes plus haut** :
`:10471` écrit `datumIso={dd?isoDay(dd):""}`, et `isoDay` est importé en tête du fichier
(`:38`). Il s'agit d'écrire `data-tag={dd?isoDay(dd):""}` au `<select>` (`:10681`) et la même
chose dans les deux `kennung` — **et d'ajouter au passage le `kennung` qui manque à l'Uhrzeit**
(`:10132`), copié sur ses voisines.

**Je ne la pose pas : c'est de l'app, et la coordination a posé la règle — un défaut d'app se
NOMME, il se route au lot du domaine, il ne se corrige pas dans un gabarit.** Mais je dis ce que
cela rapporte, parce que c'est le plus gros levier que j'aie mesuré aujourd'hui : **une expression
corrigée et un `kennung` ajouté valent de l'ordre de 163 gestes sur une seule porte**, sans qu'un
seul gabarit soit écrit pour l'obtenir — et je l'écrirai, lui, dès que la prise sera utilisable.

## Les autres notes de la classe A, et ce que l'arbre du jour en dit

| porte | gestes | endroit accusé | l'arbre du jour |
|---|---:|---|---|
| `planungRepository.writeWeekZusammengefuehrt` | 94 | `App.jsx:10507`, `:10543` | **PÉRIMÉE sur 2 points** (voir ci-dessus) |
| `kraftstoffRepository.einreichen` | 22 | aucun `fichier:ligne` cité | à relire à la source |
| `statistikRepository.zuordnungSetzen` | 20 | `StatistikBereich.jsx:596`, `befehle.metier.js:305` | aucune prise à ±8 lignes |
| `bueroRepository.eintragen` | 17 | `lohn/buero.js:208` | aucune prise (c'est un fichier de LOGIQUE, pas un écran) |
| `abwesenheitTor.erfassen` | 16 | aucun `fichier:ligne` cité | à relire à la source |
| `chatRepository.senden` | 15 | `smart/hooks.js:46` | aucune prise (fichier de hooks) |
| `bueroRepository.pruefen` | 15 | `lohn/buero.js:373` | aucune prise (logique) |
| `abwesenheitTor.entscheiden` | 14 | aucun `fichier:ligne` cité | à relire à la source |
| `chatRepository.nachrichtBearbeiten` | 5 | `smart/hooks.js:56` | aucune prise (hooks) |
| `chatRepository.nachrichtZuruecknehmen` | 5 | `smart/hooks.js:62` | aucune prise (hooks) |
| `kraftstoffRepository.lohnabzugBestaetigen` | 5 | `LohnabzuegeTab.jsx:139` | aucune prise à ±8 lignes |
| `kraftstoffRepository.tankbelegDirektAnlegen` | 1 | `BaustellenPostfach.jsx:511` | **PRISE : `data-anker="kraftstoff-postfach-hochladen"`** |
| `fuhrparkRepository.zuordnen` | 1 | `FuhrparkBereich.jsx:818` | **PÉRIMÉE — levée, gabarit posé** |

**ET JE NE CONCLUS PAS « LES AUTRES TIENNENT ».** Une note qui cite un fichier de LOGIQUE ou de
HOOKS (`buero.js`, `smart/hooks.js`) n'accuse pas l'endroit où une ancre se pose : l'instrument
cherche au mauvais étage, et son « aucune prise » ne vaut rien là. Et **cinq notes ne citent aucun
`fichier:ligne`** (`kraftstoffRepository.einreichen` 22 gestes, `abwesenheitTor.erfassen` 16,
`abwesenheitTor.entscheiden` 14, et deux autres) : l'instrument n'a **rien** à tester, et c'est le
défaut de la NOTE, pas une preuve que la porte est murée. **Ces 67 gestes se relisent à l'écran, à
la main, et je le ferai** — je dis d'abord ce que je n'ai pas mesuré.

## Le compte honnête, pour la coordination

- **248 gestes** de classe A, testables.
- **96 gestes** sur **2 portes** sont tenus par une note dont une affirmation au moins est
  **PÉRIMÉE** (`planungRepository.writeWeekZusammengefuehrt` 94 + 1, `fuhrparkRepository.zuordnen` 1,
  `kraftstoffRepository.tankbelegDirektAnlegen` 1).
- **1 est déjà levé et son gabarit est posé** (`fuhrparkRepository.zuordnen`).
- **163 gestes** attendent **une expression d'app** (`data-tag={dd?isoDay(dd):""}`) et **un
  `kennung`** sur l'Uhrzeit — routés, pas écrits.
- **67 gestes** sur 5 portes ont une note **sans aucun `fichier:ligne`** : rien à tester, à relire
  à la main, et c'est écrit comme non mesuré.
- Les **859 gestes de la classe E** ne sont pas encore classés. Je ne les compte ni d'un côté ni
  de l'autre.
