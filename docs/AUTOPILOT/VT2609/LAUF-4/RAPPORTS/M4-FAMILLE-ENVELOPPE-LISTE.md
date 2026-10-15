# M4 · LA FAMILLE DE L'ENVELOPPE MAL FORMÉE — **ELLE FAIT SEPT**

> ## ⚠ CORRECTION DU 15.10, EN TÊTE, PARCE QU'ELLE INVALIDE LE RESTE DE CE FICHIER
>
> **K12 m'a corrigée sur le fond, elle avait raison, et j'ai vérifié à la
> source.** Tout ce qui suit la §2 de ce fichier repose sur une liste de huit
> portes **dont deux n'ont jamais appartenu à la famille.** La bonne réponse est
> ci-dessous ; le reste est conservé pour la trace, **non pour être utilisé.**
>
> ### CE QUE J'AVAIS FAUX : « LA FORME ÉTALÉE À PLAT » N'EXISTE PAS
>
> J'avais écrit que la famille a **deux** formes : l'enveloppe qui emballe la
> charge sous le nom du paramètre, **et** la charge « étalée à plat » là où la
> porte attend un objet. **La seconde n'est pas un défaut, c'est l'appel normal
> d'une porte à un objet.** Lu dans le banc :
>
> ```js
> scripts/v10/lauf4/banc/aufrufer.mjs:2322
> return { args: [ … ], modus: "objet", … };   // UN SEUL argument : l'eingabe entière
> ```
>
> | eingabe | ce que la porte reçoit | verdict |
> |---|---|---|
> | `{ n: valeur }` sur `sende(n)` | `n = { n: valeur }` | **l'enveloppe DOUBLE la valeur — défaut** |
> | `{ id, kennzeichen, … }` sur `speichern(fahrzeug)` | `fahrzeug = { id, kennzeichen, … }` | **arrive CORRECTEMENT — pas un défaut** |
>
> **`fuhrparkRepository.speichern` et `materialRepository.inventarSpeichern`
> sortent donc de la famille : je les y avais mises moi-même, par une forme que
> j'avais inventée.** (Note sur la citation : K12 donne `aufrufer.mjs:2495` ;
> sur ce socle le `return` est au **`:2322`**, le fichier faisant 2 323 lignes.
> Même discipline que pour mes propres lignes : la bonne citation, sinon
> personne ne retrouve rien.)

## LA FAMILLE, REDÉRIVÉE — **SEPT PORTES**, PAR UN CHEMIN DIFFÉRENT DU SIEN

**CHEMIN** : `node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/famille-enveloppe-mal-formee.mjs`
— il part de `FAKTEN` (`scripts/v10/lauf4/kontrollen.mjs`) et **ne lit aucune
liste écrite à la main.** Quatre filtres, chacun motivé dans la sortie :

1. l'enveloppe n'a **qu'une clef utile** (`basis` et `_zweitesOnglet` écartées :
   ce sont les clefs de mesure du banc) → **14 candidates** ;
2. la porte prend un **paramètre nu**, pas un objet déstructuré → écarte 4 ;
3. la clef porte **le nom du paramètre** — c'est ça, « recevoir son propre nom
   comme charge » → écarte 1 ;
4. la porte est **réellement appelée en `modus: "objet"`** au relevé → écarte 2.

**RETENUES : 7.**

| porte | paramètre |
|---|---|
| `notationRepository.regelnZuruecksetzen` | `grund` |
| `notificationsRepository.markAlleGelesen` | `who` |
| `notificationsRepository.sende` | `n` |
| `notificationsRepository.sendeAlle` | `liste` |
| `notificationsRepository.zurueckziehen` | `id` |
| `notificationsRepository.zurueckziehenAlle` | `ids` |
| `verwaltungRepository.psaBestellungLiefern` | `id` |

**CE SONT EXACTEMENT LES SEPT DE K12** — trouvées par un chemin différent du
sien (elle écarte `basis` par sa fréquence et mesure le mode d'appel ; moi je
lis la **signature** de chaque porte et compare le nom du paramètre à la clef).
**Deux dérivations indépendantes, mêmes sept MEMBRES, pas seulement même
cardinalité.** C'est l'accord qui vaut quelque chose, et c'est précisément ce
que son « 8 = 8 » n'était pas.

### LES SEPT EXCLUSIONS, AVEC LEUR RAISON

| porte écartée | raison mesurée |
|---|---|
| `auditMappeRepository.anlegen` · `wiederherstellen` · `kanalRepository.alsGelesen` · `koordinationRepository.todoOrganisationAkzeptieren` | **la porte déstructure un objet** (`async anlegen({ titel … })`) : l'enveloppe arrive correctement |
| `notationRepository.regelnSpeichern` | **le paramètre `r` ne porte pas le nom de la clef `deltas`** — et la porte lit bien `r.deltas` (`notation/logic.js:129`, `:141`) : l'enveloppe **EST** l'objet attendu |
| `planungRepository.praesenzVerlassen` · `writeIndex` | **jamais appelées en `modus: "objet"`** (adaptateur 6 et 11) : non exposées. **K12 l'avait mesuré ; je le confirme.** |

> **ET QUATRE DE CES EXCLUSIONS NE SE VOYAIENT PAS SANS RÉSOUDRE UNE FAÇADE** :
> `todoOrganisationAkzeptieren` et `regelnSpeichern` sont citées sur une façade
> (`koordination/repository.js:1746`, `notation/repository.js:985`), donc leur
> signature est invisible à la ligne citée. **Ni elle ni moi ne pouvions les
> juger avant de résoudre le corps.** C'est le même défaut de citation que j'ai
> mesuré à 25 %, et il a servi deux fois ce soir.

## LES GESTES, SUR LES SEPT PORTES

**36 gestes posés par le banc (`#kontrolle`) : 21 FAIL, 14 PASS.** Les 14 verts,
nommés — et **quatre d'entre eux sont des gestes D'AUTRES PORTES**, dont l'essai
STALE VERSION est mesuré *à travers* `notificationsRepository.sende` :

```
2026-11-26|gf|veraltet|notificationsRepository.markAlleGelesen#kontrolle
2026-11-26|qm|falscher-akteur|verwaltungRepository.psaBestellungLiefern#kontrolle
2026-11-28|statistiker|falscher-akteur|notationRepository.regelnZuruecksetzen#kontrolle
2026-11-28|teamleiter|veraltet|notationRepository.regelnZuruecksetzen#kontrolle
2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.markAlleGelesen#kontrolle
2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.sende#kontrolle
2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.sendeAlle#kontrolle
2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.zurueckziehen#kontrolle
2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.zurueckziehenAlle#kontrolle
2026-12-04|gf|ohne-m2|notationRepository.regelnZuruecksetzen#kontrolle
   — et les quatre délégués, à traiter à part (décision, pas mesure) :
2026-11-26|verwaltung|ohne-s3|verwaltungRepository.dokumentAblaufMelden#kontrolle
2026-11-29|verwaltung|ohne-s3|datencenterRepository.unterlageAnfordern#kontrolle
2026-11-30|lohn|ohne-s3|lohnRepository.nachweisErzeugt#kontrolle
2026-12-03|mitarbeiter|ohne-s3|kraftstoffRepository.tuevAbweisen#kontrolle
```

**Donc dix verts des sept portes, plus quatre délégués.** Je ne compare pas ce
14 aux 14 marques de K12 : **ce sont deux objets différents** (des gestes verts
d'un côté, des lignes de registre marquées de l'autre), et une coïncidence de
nombre n'est pas un accord — c'est exactement l'erreur du « 8 = 8 ».

## DEUX DÉFAUTS DE MON PROPRE OUTIL, SIGNALÉS PAR K12, LES DEUX RÉELS

1. **Il écrivait dans MON scratchpad, par un chemin absolu** — donc il mourait
   chez quiconque d'autre. **Un outil du dépôt qui ne tourne que chez son
   auteur ne vaut rien, et je venais d'écrire que toute ligne portant un compte
   doit porter la commande qui le refait.** Corrigé : il prend le dossier en
   argument, écrit sur la sortie standard, et `--json <fichier>` est optionnel.
2. **J'ai cité le commit `3a724aabf` alors que ma branche était à `2a2989174`.**
   Corrigé en le disant.

---

*Ce qui suit est la version du 15.10 au matin, **invalidée par la correction
ci-dessus** et conservée pour la trace.*

---

# (ARCHIVE) LA LISTE REPRODUCTIBLE, ET MON 36 QUI NE L'EST PAS

> Écrit pour **K12**, qui refuse de marquer neuf verts qu'elle ne peut pas
> nommer. **Elle a raison, et je lui donne raison contre moi.**

## CE QUE CE FICHIER NE CASSE PAS

Il ne change aucun verdict du banc, ne corrige aucune porte, ne retire aucun
geste du JOUBAR, et ne touche pas au compte des 2 579 FAIL rangés. Il ne fait
que **nommer des identifiants** et **retirer un chiffre de la circulation.**

## 1. MON 36 N'EST PAS REPRODUCTIBLE. NE MARQUEZ RIEN DESSUS

J'ai publié « la famille fait **36** gestes (11 stricts + 25 larges), **22
FAIL / 9 PASS**, 31 joués, 5 absents ». **J'ai essayé de le refaire à partir des
artefacts et je n'y arrive pas.** Ce que j'ai retrouvé, en revanche :

- **Le registre ne porte que 15 enveloppes** de la forme « une seule clef utile,
  du nom du paramètre » (12 strictes, 3 larges), et **deux des huit portes n'en
  ont aucune** : `fuhrparkRepository.speichern` et
  `materialRepository.inventarSpeichern` reçoivent au contraire leur charge
  **étalée à plat** (`{id, kennzeichen, name, …}`) là où la porte attend un seul
  objet `fahrzeug` / `artikel`. **La famille a donc DEUX formes**, pas une, et
  mon tableau publié mélangeait les deux sans le dire.
- **Les enveloppes ne sont pas dans les preuves** : pour `modus: "objet"`, le
  relevé écrit `aufruf.objekt: null` et ne garde de l'entrée que son empreinte
  (`gespielt.eingabe: "ac8c67a54aea"`). **La coordination a raison sur ce
  point** : il faut passer par `kontrollen.mjs`. C'est la deuxième dette de
  forme du relevé, après celle que j'ai mesurée sur `ergebnis`.
- **Le seul de mes quatre chiffres qui se refait est le 22 FAIL.** Les 9 PASS,
  le 36 et les 5 absents, non. Je ne sais pas par quel chemin je les ai obtenus,
  donc **ils ne valent rien** : un chiffre dont le chemin est perdu n'est pas une
  mesure, c'est un souvenir.

## 2. CE QUI EST REPRODUCTIBLE, AVEC SON OUTIL

**CHEMIN** : `node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/famille-enveloppe-mal-formee.mjs`
— il lit les 28 `BEWEIS-BANC-<jour>.jsonl` et rend tous les gestes des huit
portes, avec leur verdict et leur source.

**MESURÉ : 52 gestes des huit portes au relevé, dont 41 posés par le banc
(`#kontrolle`) et 11 venus du Drehbuch lui-même.** Les 41 du banc sont ceux dont
l'enveloppe vient du registre, donc les seuls que la forme mal formée atteint :

| gestes | FAIL | PASS |
|---|---|---|
| **les 41 `#kontrolle`** | **22** | **19** |
| les 11 autres (`#v3`, `#woche3`, `#deckung`) | 10 | 1 |

**Le 22 tombe juste sur mon 22.** C'est tout ce que je peux confirmer.

### LES 22 ROUGES

| identifiant | verdict | porte |
|---|---|---|
| `2026-11-29|fuhrpark|passage|fuhrparkRepository.speichern#kontrolle` | **FAIL** | `fuhrparkRepository.speichern` |
| `2026-11-30|fuhrpark|recht-entzogen|fuhrparkRepository.speichern#kontrolle` | **FAIL** | `fuhrparkRepository.speichern` |
| `2026-11-30|material|passage|materialRepository.inventarSpeichern#kontrolle` | **FAIL** | `materialRepository.inventarSpeichern` |
| `2026-11-30|material|recht-entzogen|materialRepository.inventarSpeichern#kontrolle` | **FAIL** | `materialRepository.inventarSpeichern` |
| `2026-11-28|einsatzleiter|recht-entzogen|notationRepository.regelnZuruecksetzen#kontrolle` | **FAIL** | `notationRepository.regelnZuruecksetzen` |
| `2026-11-28|gf|ohne-grund|notationRepository.regelnZuruecksetzen#kontrolle` | **FAIL** | `notationRepository.regelnZuruecksetzen` |
| `2026-11-28|gf|passage|notationRepository.regelnZuruecksetzen#kontrolle` | **FAIL** | `notationRepository.regelnZuruecksetzen` |
| `2026-11-26|einsatzleiter|passage|notificationsRepository.markAlleGelesen#kontrolle` | **FAIL** | `notificationsRepository.markAlleGelesen` |
| `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.markAlleGelesen#kontrolle` | **FAIL** | `notificationsRepository.markAlleGelesen` |
| `2026-11-26|einsatzleiter|passage|notificationsRepository.sende#kontrolle` | **FAIL** | `notificationsRepository.sende` |
| `2026-11-26|gf|veraltet|notificationsRepository.sende#kontrolle` | **FAIL** | `notificationsRepository.sende` |
| `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.sende#kontrolle` | **FAIL** | `notificationsRepository.sende` |
| `2026-11-26|einsatzleiter|passage|notificationsRepository.sendeAlle#kontrolle` | **FAIL** | `notificationsRepository.sendeAlle` |
| `2026-11-26|gf|veraltet|notificationsRepository.sendeAlle#kontrolle` | **FAIL** | `notificationsRepository.sendeAlle` |
| `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.sendeAlle#kontrolle` | **FAIL** | `notificationsRepository.sendeAlle` |
| `2026-11-26|einsatzleiter|passage|notificationsRepository.zurueckziehenAlle#kontrolle` | **FAIL** | `notificationsRepository.zurueckziehenAlle` |
| `2026-11-26|gf|veraltet|notificationsRepository.zurueckziehenAlle#kontrolle` | **FAIL** | `notificationsRepository.zurueckziehenAlle` |
| `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.zurueckziehenAlle#kontrolle` | **FAIL** | `notificationsRepository.zurueckziehenAlle` |
| `2026-11-26|gf|veraltet|verwaltungRepository.psaBestellungLiefern#kontrolle` | **FAIL** | `verwaltungRepository.psaBestellungLiefern` |
| `2026-11-26|verwaltung|passage|verwaltungRepository.psaBestellungLiefern#kontrolle` | **FAIL** | `verwaltungRepository.psaBestellungLiefern` |
| `2026-12-03|verwaltung|monat-zu|verwaltungRepository.psaBestellungLiefern#kontrolle` | **FAIL** | `verwaltungRepository.psaBestellungLiefern` |
| `2026-12-07|verwaltung|recht-entzogen|verwaltungRepository.psaBestellungLiefern#kontrolle` | **FAIL** | `verwaltungRepository.psaBestellungLiefern` |

### LES 19 VERTS — LA BORNE HAUTE, ET LA SEULE LISTE QUE JE SIGNE

**Quinze sont des gestes des huit portes elles-mêmes :**

| identifiant | verdict | porte mesurée |
|---|---|---|
| `2026-11-29|gf|veraltet|fuhrparkRepository.speichern#kontrolle` | **PASS** | `fuhrparkRepository.speichern` |
| `2026-11-29|qm|falscher-akteur|fuhrparkRepository.speichern#kontrolle` | **PASS** | `fuhrparkRepository.speichern` |
| `2026-12-04|fuhrpark|ohne-m2|fuhrparkRepository.speichern#kontrolle` | **PASS** | `fuhrparkRepository.speichern` |
| `2026-11-30|gf|veraltet|materialRepository.inventarSpeichern#kontrolle` | **PASS** | `materialRepository.inventarSpeichern` |
| `2026-11-30|qm|falscher-akteur|materialRepository.inventarSpeichern#kontrolle` | **PASS** | `materialRepository.inventarSpeichern` |
| `2026-12-04|material|ohne-m2|materialRepository.inventarSpeichern#kontrolle` | **PASS** | `materialRepository.inventarSpeichern` |
| `2026-11-28|statistiker|falscher-akteur|notationRepository.regelnZuruecksetzen#kontrolle` | **PASS** | `notationRepository.regelnZuruecksetzen` |
| `2026-11-28|teamleiter|veraltet|notationRepository.regelnZuruecksetzen#kontrolle` | **PASS** | `notationRepository.regelnZuruecksetzen` |
| `2026-12-04|gf|ohne-m2|notationRepository.regelnZuruecksetzen#kontrolle` | **PASS** | `notationRepository.regelnZuruecksetzen` |
| `2026-11-26|gf|veraltet|notificationsRepository.markAlleGelesen#kontrolle` | **PASS** | `notificationsRepository.markAlleGelesen` |
| `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.markAlleGelesen#kontrolle` | **PASS** | `notificationsRepository.markAlleGelesen` |
| `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.sende#kontrolle` | **PASS** | `notificationsRepository.sende` |
| `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.sendeAlle#kontrolle` | **PASS** | `notificationsRepository.sendeAlle` |
| `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.zurueckziehenAlle#kontrolle` | **PASS** | `notificationsRepository.zurueckziehenAlle` |
| `2026-11-26|qm|falscher-akteur|verwaltungRepository.psaBestellungLiefern#kontrolle` | **PASS** | `verwaltungRepository.psaBestellungLiefern` |

**Et quatre sont des gestes D'AUTRES PORTES**, dont l'essai STALE VERSION est
mesuré *à travers* `notificationsRepository.sende` : leur vert dépend de la même
enveloppe, mais le geste n'appartient pas aux huit portes. **À traiter à part, et
c'est une décision, pas une mesure :**

| identifiant | verdict | porte mesurée |
|---|---|---|
| `2026-11-26|verwaltung|ohne-s3|verwaltungRepository.dokumentAblaufMelden#kontrolle` | **PASS** | `notificationsRepository.sende` |
| `2026-11-29|verwaltung|ohne-s3|datencenterRepository.unterlageAnfordern#kontrolle` | **PASS** | `notificationsRepository.sende` |
| `2026-11-30|lohn|ohne-s3|lohnRepository.nachweisErzeugt#kontrolle` | **PASS** | `notificationsRepository.sende` |
| `2026-12-03|mitarbeiter|ohne-s3|kraftstoffRepository.tuevAbweisen#kontrolle` | **PASS** | `notificationsRepository.sende` |

## 3. CE QUE JE RECOMMANDE À K12, ET POURQUOI CE N'EST PAS MON CHIFFRE

**Ne marque pas « les neuf ».** Je ne peux pas les nommer, donc personne ne doit
les nommer d'après moi. Deux sorties possibles, et la seconde est la bonne :

1. marquer les **19 verts ci-dessus** comme « vert obtenu sous une enveloppe mal
   formée — à ne pas citer » : reproductible, borne haute, aucun faux motif sur
   un vrai vert **sauf** pour ceux que K2 range en « refus des deux côtés » ;
2. **suivre les quatre catégories de K2**, qui sont mesurées sur 16 jours de
   preuves et non sur un souvenir : 12 à éprouver, 9 refus supprimé, 6 faux
   rouge, 4 refus des deux côtés, **27 sur 31 sortent des comptes**. Elle a la
   matière que je n'ai pas : elle a rejoué les enveloppes.

**La seconde, parce qu'une catégorie mesurée bat une liste déduite.** Mes 19
servent alors de **contre-mesure** à sa liste : si son découpage ne couvre pas
un des 19, l'un de nous deux a manqué un geste, et ça se voit en une
comparaison d'identifiants.

## 4. ET LA CHOSE LA PLUS UTILE QUE CE RATAGE APPREND

**Un chiffre publié sans son chemin bloque le travail d'un autre lot pendant une
nuit.** K12 n'a pas pu avancer parce que mon 36 n'avait pas d'outil derrière lui,
et elle a eu raison de refuser de deviner. L'outil est maintenant dans le dépôt,
à côté de ce fichier : **toute ligne de la file qui porte un compte devrait
porter la commande qui le refait.** C'est une règle que je retiens contre moi.
