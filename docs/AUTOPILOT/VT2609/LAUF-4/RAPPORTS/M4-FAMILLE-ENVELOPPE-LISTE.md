# M4 · LA FAMILLE DE L'ENVELOPPE MAL FORMÉE — LA LISTE REPRODUCTIBLE, ET MON 36 QUI NE L'EST PAS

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
