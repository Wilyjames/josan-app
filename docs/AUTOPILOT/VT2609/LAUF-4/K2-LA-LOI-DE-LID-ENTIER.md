# LA LOI DE L'ID ENTIER — 35 gestes, 13 portes, 5 domaines, un seul remède

Tête `7595a6d8f` sur `l4c-k2`. Mesuré contre le JUGE (`pruefen.mjs --still`), pas contre une carte.

## LA LOI

> **La porte qui CRÉE une ligne reçoit les valeurs dont l'id est composé.
> La porte sœur qui la MODIFIE ne reçoit que l'id ENTIER — et l'écran ne rend jamais un id.
> L'écran rend exactement les valeurs que la porte créatrice a reçues.**

Je l'ai rencontrée trois fois sans la voir, sur trois domaines sans rapport, avant de la chercher.
Une fois nommée, elle se vérifie partout où elle doit tenir :

| domaine | la porte qui CRÉE, et ce qu'elle reçoit | la porte qui MODIFIE, et ce qu'elle reçoit |
|---|---|---|
| `lehren` | `lehreSchreiben` → `{text, bereich, geltung, …}` | `lehreSchliessen`, `lehreWiederoeffnen` → `{id, grund, von}` |
| `anschlaege` | `erstellen` → `{titel, text, zielgruppe, gueltigBis}` | `alsGelesen`, `lesungZuruecknehmen` → `{id, leserId, …}` |
| `dokumentregisterZeiger` | `zeigerSetzen` → `{wurzel, ziel:{art,id}, rolle, herkunft}` | `vorschlagBestaetigen`, `vorschlagVerwerfen`, `zeigerSchliessen`, `zeigerWiederOeffnen` → `{id, von, jetzt}` |
| `fgProblem` | `melden` → `{fgId, typ, text}` | `geklaert`, `wiederOeffnen` → `{id, akteur, grund}` |
| `befund` | `befundAnlegen` → `{daten:{titel, baustelle, …}}` | `befundWiedereroeffnen`, `aufgabeVerknuepfen`, `aufgabeTrennen` → `{id, grund, akteur}` |

**ET L'ID N'EST PAS OPAQUE : IL EST FABRIQUÉ DE CES VALEURS-LÀ.** C'est ce qui rend le remède sûr.
- `lehreId({bereich, geltung, text})` est déterministe — `src/lib/erfahrung/lehren.js:150`.
- l'id d'un Zeiger **EST** l'assemblage : `dr:q:re:RE-VT2609-9001>kasten:VT2609-B01>weistNach`,
  soit `wurzel` `>` `ziel` `>` `rolle` — les trois champs que `zeigerSetzen` reçoit séparément.

## LE POIDS, MESURÉ

```
160 gestes de mon lot que le juge refuse pour « aucune recette d'écran »
 35 (22 %) portent un id ENTIER et rien d'autre que l'écran rende — 13 portes, 5 domaines
```

| | |
|---:|---|
| 5 | `fgProblemRepository.geklaert` |
| 4 | `fgProblemRepository.wiederOeffnen` |
| 3 | `anschlaegeRepository.alsGelesen` · `dokumentregisterZeigerRepository.vorschlagBestaetigen` · `…zeigerSchliessen` · `…zeigerWiederOeffnen` · `lehrenRepository.lehreSchliessen` · `lehrenRepository.lehreWiederoeffnen` |
| 2 | `anschlaegeRepository.lesungZuruecknehmen` · `befundRepository.aufgabeVerknuepfen` · `dokumentregisterZeigerRepository.vorschlagVerwerfen` |
| 1 | `befundRepository.aufgabeTrennen` · `befundRepository.befundWiedereroeffnen` |

## ⚠ CECI CORRIGE UN CHIFFRE QUE J'AI DÉJÀ PUBLIÉ AUJOURD'HUI

J'ai annoncé à la coordination, il y a une heure : « l'id en prose ne bloque que **15 des 175, 9 %** —
j'avais cru tenir la cause dominante, c'est une niche ». **Ce 9 % est faux, et la faute est dans mon
instrument, pas dans la mesure suivante.** Je cherchais la prose par l'expression `"<…>"`. Or la
campagne écrit ses valeurs de remplacement **sous DEUX accolades** :

```
lehren     "<id lehre:ln:… rendu par lehreSchreiben …>"     ← chevrons, vu
fgProblem  "{id du cas créé par melden}"                     ← accolades, MANQUÉ
befund     "{id du Befund posé par befundAnlegen}"           ← accolades, MANQUÉ
```

**Une regex sur la ponctuation a compté la moitié d'une famille et m'a fait conclure « niche ».** Le
compte juste se prend sur la FORME de l'eingabe — un `id`, et aucune autre clef que l'écran rende —
et il donne **22 %, pas 9 %**. Le chiffre à retenir est 35 sur 160.

> La leçon est la même que celle du `<details>` et celle de `GELTUNG_FELDER` : **on ne mesure pas une
> famille par la façon dont elle s'écrit, on la mesure par ce qu'elle EST.** Trois fois aujourd'hui.

## LE REMÈDE, UN SEUL, ET IL EST DÉJÀ ÉCRIT DANS LA CAMPAGNE

**Que le geste qui modifie porte, à côté de son id, LA valeur rendue que son créateur reçoit déjà.**
Rien à changer dans l'app, rien à inventer : la valeur existe, elle est dans la porte voisine.

| porte | la clef à ajouter | ce que l'écran rend, et où |
|---|---|---|
| `lehreSchliessen`, `lehreWiederoeffnen` | `text` | `b.kp-a-text` (`ErfahrungAbschnitt.jsx:180`) et `span.kp-a-text` (`:345`) |
| `alsGelesen`, `lesungZuruecknehmen` | `aushang` | `div.ma-an-titel` (`MaAnschlaege.jsx:77`) |
| les quatre `dokumentregisterZeiger…` | `wurzel`, `ziel`, `rolle` séparés | `b.dc-name` et `div.fns` de `li.dc-zeile` (`DatencenterSituationen.jsx:114-116`) |
| `geklaert`, `wiederOeffnen` | `text` | à relever à la source du domaine `fahrgemeinschaft` |
| les trois `befund…` | `titel` | à relever à la source de l'écran `defizit` |

**ET LA PREUVE QUE CE N'EST PAS UNE DEMANDE EN L'AIR : LA CAMPAGNE LE FAIT DÉJÀ, SUR LA MÊME PORTE.**
`anschlaegeRepository.alsGelesen` a douze gestes. Les cinq `#kontrolle` portent
`id: "<id de l'Aushang rendu par erstellen>"` et rien d'autre. Les cinq `#woche3`, **même porte**,
portent `aushang: "Jahresende 2026: Urlaubsplanung"`. **La clef manquante est déjà écrite ailleurs dans
le même fichier de campagne, pour la même porte.** Il n'y a pas de décision à prendre, seulement un
alignement.

Ces gestes sont engendrés par `scripts/v10/lauf4/kontrollen.mjs` : ils ne sont pas de mon lot, et je ne
les touche pas. **Je pose le gabarit de chacune de ces treize portes le jour où la clef y est** — le
montage est connu, c'est celui de `tor-anschlaegeRepository-loeschen` : trouver la LIGNE par une valeur
rendue, et laisser l'id suivre tout seul.

## CE QUE JE NE DIS PAS

Que les 35 sont la seule cause. Ils sont 22 % : **125 des 160 restent écrivables en principe**, et c'est
là que je continue à poser. La loi ne dispense d'aucun gabarit ; elle dit seulement lesquels sont
impossibles aujourd'hui, et à quelle condition exacte ils deviennent possibles demain.

---

# AMENDEMENT DU MÊME JOUR — LA LOI EST PLUS LARGE QUE SON NOM

Le domaine `dokumentation`, lu après coup, donne une troisième forme qui ne porte aucun id. Les trois
formes ont une seule racine, et c'est elle qu'il faut énoncer :

> **LES GESTES SONT ÉCRITS DEPUIS LA SIGNATURE DE LA PORTE, PAS DEPUIS LE FORMULAIRE DE L'ÉCRAN.**

| forme | ce que le geste porte | ce que l'écran demande | mesuré sur |
|---|---|---|---|
| ① **l'id entier** | `id` composé | les valeurs dont il est composé, et que la ligne REND | 35 gestes, 13 portes, 5 domaines |
| ② **la sortie** | `dok: {titel, dateiname, bloecke}` — ce que la porte PRODUIT | `abteilungId`, `art`, `datum` — ce qui ENTRE dans le formulaire | `dokumentationRepository.archivMitBelegen`, 3 gestes |
| ③ **le champ que l'écran fournit lui-même** | `wer`, `akteur`, `rolle`, `mitarbeiter` | rien : la vue les prend d'`adminName()`, de la session, du monde | `backup.*`, `global.*`, et `verwaltungRepository.dokumentAblaufMelden` mesuré ce matin |

La forme ③ est inoffensive — un gabarit se contente de ne pas lire ces champs, et je l'écris dans
chaque `anmerkung`. **Les formes ① et ② sont bloquantes**, et elles ont le même remède : **porter la
valeur que l'écran rend ou demande, à côté de celle que la porte reçoit.** Jamais à la place.

Et la forme ③ explique au passage pourquoi les gabarits de ce lot ont des `braucht` si courts : **un
geste peut nommer trois champs dont l'écran n'en passe aucun.**

---

# LE CHIFFRE, TROISIÈME ET DERNIÈRE FOIS — ET CE QUE CES TROIS FOIS M'APPRENNENT

`entscheidung` (12 gestes) porte `{id: "{id de la proposition posée par vorschlagen}", status, akteur,
notiz}`. **Mon test « un id et rien que des accessoires » ne l'attrapait pas**, parce que `status` n'est
pas un accessoire — c'est la valeur à POSER. Elle ne désigne pourtant aucune ligne.

Le plancher se prend donc sur **l'union de deux signaux**, et pas sur un seul :

```
① un `id`, et aucune autre clef que l'écran rende                     35
② un `id` dont la VALEUR est une marque de remplacement <…> ou {…}    55
UNION — la famille, plancher mesuré                        66 / 160 = 41 %, sur 21 des 54 portes
```

| | |
|---:|---|
| 5 | `klaerungRepository.abschliessen` · `fgProblemRepository.geklaert` · `entscheidungRepository.statusSetzen` |
| 4 | `anschlaegeRepository.aendern` · `kanalRepository.pinnen` · `entscheidungRepository.wirkungErfassen` · `fgProblemRepository.wiederOeffnen` · `klaerungRepository.antworten` |
| 3 | `entscheidungRepository.korrigieren` · `anschlaegeRepository.alsGelesen` · trois `dokumentregisterZeiger…` · les deux `lehren…` |
| 2 | `anschlaegeRepository.lesungZuruecknehmen` · `befundRepository.aufgabeVerknuepfen` · `…befundAbschliessen` · `…vorschlagVerwerfen` |
| 1 | `befundRepository.aufgabeTrennen` · `…befundWiedereroeffnen` |

## ET C'EST UN PLANCHER, PAS UN TOTAL — JE LE DIS AU LIEU DE LE LAISSER DÉCOUVRIR

Les quatre `dokumentregisterZeiger` portent un id **RÉEL**, pas une marque de remplacement
(`dr:q:re:RE-VT2609-9001>kasten:VT2609-B01>weistNach`), et ils bloquent quand même — **parce que l'écran
ne rend aucun id**, si vrai soit-il. Le signal ② les compte par chance, pas par principe. **Aucun test
automatique ne décide « l'écran peut-il trouver cette ligne » : cela se lit porte par porte.**

## TROIS FOIS LE MÊME CHIFFRE, TROIS FOIS PLUS GRAND

```
9 %  (15/175)  regex sur la ponctuation « <…> »        → manquait les accolades
22 % (35/160)  structure : un id et rien d'autre        → manquait les gestes à charge utile
41 % (66/160)  union des deux                           → plancher, et je le dis
```

**Je ne me suis pas trompé trois fois sur le monde : trois fois sur mon instrument**, et toujours de la
même façon — **en mesurant un SYMPTÔME commode à la place de la chose.** La ponctuation, puis la forme
des clefs, étaient des proxys ; la chose est « l'écran peut-il atteindre cette ligne depuis ce geste »,
et elle ne se compte pas sans lire. C'est la même leçon que le `<details>` fermé, que `GELTUNG_FELDER`
et que `ankerPruefen` rouge. **Quatre fois aujourd'hui, et c'est à chaque fois mon relevé qui parlait
plus fort que la source.**

**Ce que cela ne change pas** : le remède, identique pour les 66 ; et le fait que **94 des 160 restent
écrivables**, où je continue à poser.

---

# ⚠ CORRECTION — « L'ÉCRAN NE REND JAMAIS UN ID » EST FAUX, ET C'EST MOI QUI L'AI ÉCRIT

J'ai énoncé la loi avec la phrase « **l'écran ne rend jamais un id** ». **Elle est fausse, et le
premier domaine sur lequel je l'ai écrite la dément.**

`ErfahrungAbschnitt.jsx` pose `data-lehre={l.id}` sur la ligne ouverte (`:177`) **et** `data-lehre={lehre.id}`
sur la ligne fermée (`:344`). **L'écran REND l'id, dans un attribut, sur les deux listes.** Et le
langage des pas accepte un sélecteur CSS écrit (`istSelektor`, `_hauswahl.mjs`) : `li[data-lehre="…"]`
se joue. **Ce qui bloque `lehreSchliessen` n'est donc pas l'écran : c'est que le geste porte une prose
à la place de l'id.**

## CE QUE J'AI VRAIMENT MESURÉ, EN LISANT LE BALISAGE DE LA LIGNE — ET RIEN D'AUTRE

| domaine | la ligne rend-elle l'id ? | le geste porte-t-il un id réel ? | qui doit réparer |
|---|---|---|---|
| `funktionen` (`FunktionsListe.jsx:286,377,396`) | **oui**, `data-testid` composé | **oui** (`m03`) | **personne — posé, +4** |
| `lehren` (`ErfahrungAbschnitt.jsx:177,344`) | **oui**, `data-lehre` | non, prose | **le geste seul** |
| `datencenter`·document (`DatencenterView.jsx:638`) | **oui**, `data-testid` composé | non, prose `md:<…>` | **le geste seul** |
| `anschlaege` (`MaAnschlaege.jsx:76`) | **non** — `key={a.id}` seulement, aucun attribut | non, prose | **les deux** |
| `dokumentregisterZeiger` (`DatencenterSituationen.jsx:113`) | **non** — `key={v.zeiger.id}` seulement | oui (`dr:q:re:…`) | **l'app seule** |

Les autres domaines bloqués — `ketten`, `entscheidung`, `klaerung`, `fgProblem`, `befund` — **je ne les
ai PAS mesurés ligne par ligne**, et je ne les mets donc pas dans ce tableau. Une recherche approximative
m'a rendu des attributs composés qui appartenaient à d'autres parties des mêmes fichiers ; **je l'ai
jetée plutôt que de la publier.** C'est exactement la faute que je viens de corriger quatre fois.

## CE QUE LA LOI DEVIENT, ÉNONCÉE JUSTE

> **Une porte qui vise une ligne existante est jouable quand DEUX choses sont vraies à la fois :
> la ligne porte son id dans un ATTRIBUT (pas seulement dans la `key` React), et le geste porte
> l'id RÉEL (pas une marque de remplacement). Il en manque une, et la porte est bloquée — mais
> pas par le même camp.**

**Et cela change le paquet que j'ai envoyé à K4** : pour `lehren`, je demandais que les six gestes
portent `text`. **C'était une bonne solution à un problème mal posé.** `text` reste correct et lisible,
mais **l'id réel suffirait** — l'app a déjà fait sa part. Ce qui compte pour K4 : **ces six gestes-là
n'attendent RIEN de l'app.** Pour `dokumentregisterZeiger`, c'est l'inverse exact : les ids sont déjà
réels, **c'est l'app qui ne les pose pas**, et aucun changement de geste n'y fera rien.

**Un seul remède pour les deux camps n'existe pas. Il faut savoir, porte par porte, de quel côté est le
trou** — et cela se lit dans le balisage de la ligne, pas dans un compte.
