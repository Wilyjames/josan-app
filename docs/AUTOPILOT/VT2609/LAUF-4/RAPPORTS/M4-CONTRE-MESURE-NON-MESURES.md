# M4 · CONTRE-MESURE DES NON MESURÉS, DU FAUX VERT ET DES TROIS CAUSES DE D1

**Juge** : M4, seconde fenêtre (`session_01Nt2EGb`), branche **`l4c-m4-b`**.
Je n'écris aucun fichier de la première fenêtre M4 : ce rapport AJOUTE.
**Socle** : `origin/v2-socle` = `352cd8aa4` (train 78). **Matière** : les 28
`BEWEIS-BANC-<jour>.jsonl` du socle, le Drehbuch, `JOUBAR-TABELLE.json`,
`scripts/v10/lauf4/banc/pruefer.mjs`, `aufrufer.mjs`, `src/lib/storage.js`.

## CE QUE CETTE CONTRE-MESURE NE CASSE PAS — d'abord, par la règle de K2

- **Les 28 jours du socle restent valides tels que mesurés.** Aucun verdict ne
  change ici.
- **Aucun des chiffres de la première fenêtre M4 n'est démenti** : la file des
  défauts garde ses 2 579 gestes rangés et son code de sortie 0.
- **Les quatre clefs de mesure du banc ne polluent aucun verdict** (vérifié,
  §4).
- **Et le résultat le plus rassurant est une absence** : **aucun** des 2 698
  verts du banc n'est un vert vide au sens de la §1bis.

## MON AVEU DE CONTAMINATION, avant tout chiffre

La coordination m'a demandé de dire si mon accord vient de la mesure ou de ses
chiffres. Ligne par ligne, honnêtement :

| mesure | contaminée ? |
|---|---|
| §1 les non mesurés, 5 causes | **non** pour la définition et le chemin ; je savais que « 690 sur 12 jours » existait, je n'ai pas cherché à y tomber, et je mesure 28 jours : les deux ne sont pas comparables |
| §1bis le vert vide | **non** : définition et idée miennes |
| §2 les verts à `geschrieben` vide | **OUI, en partie** : les quatre lignes (`:279`, `:303`, `:357`, `:408`) m'ont été données, donc la DÉFINITION vient d'elle. Le chiffre est mesuré, et **le partage par état de départ (§2b) est à moi seul** — c'est lui qui change le sens |
| §3 la famille du faux vert | **OUI, en partie** : les 8 portes et les noms de paramètre viennent de K2, qui les a lus à la source. Le compte (11 / 25 / 36) est à moi, et **il diverge vers le haut** |
| §3b les lignes de bilan | **non**, et elle a corrigé une fausse mesure à moi (voir §3b) |
| §5 les trois causes de D1 | **non** pour le chemin ; les trois FORMES viennent de D1 |

---

## 0. D'ABORD, UNE PRÉMISSE À RETIRER : **LE JOUBAR N'EST PAS CONTAMINÉ PAR UN GESTE NON MESURÉ**

La consigne dit : « un geste non mesuré compté comme joué fausse le JOUBAR ».
**Mesuré : non.** Le JOUBAR ne lit aucun verdict du banc.

```
JOUBAR-TABELLE.json · ligneEtat : « 3941 des 7283 gestes jouables, 54,1 %, socle 4f70dd84c »
JOUBAR-TABELLE.json · synthese.text : « jouables 3941/7283 (54,1 %), à blanc 231 de plus
                                        (recette à écrire), écartés 1390, fautifs 1952 … »
```

Et le module porte une décision de vocabulaire, déjà prise le 12.10 :

```js
// scripts/v10/lauf4/joubar.mjs:264  (en-tête de `ligneEtat`)
//  JOUABLE (au banc ET à l'écran, ce tableau) n'est pas JOUÉ (K13, le banc
//  seul) ; la phrase porte toujours le mot, le dénominateur et le hash du
//  socle mesuré, pour qu'un lecteur ne confonde jamais les deux chiffres
```

Le juge du JOUBAR est celui de l'écran (`ecran/pruefen.mjs`), sans navigateur :
il mesure si un geste est **JOUABLE**, pas s'il a prouvé quelque chose. **Les
3 941 ne prétendent rien avoir prouvé.** Le chiffre qui PEUT être contaminé par
un vert vide est celui de K13 — « 2 598 verts sur 5 909 joués » du
`BILAN-LAUF-4.md` — et c'est lui qu'il faut surveiller.

---

## 1. LES NON MESURÉS · **MA DÉFINITION, ÉCRITE AVANT MON CHIFFRE**

> **Est NON MESURÉ tout geste dont le verdict du banc n'est ni `PASS` ni
> `FAIL`.** C'est la seule définition qui ne demande rien d'autre que le relevé,
> et qui ne suppose pas d'avance quelles causes existent. Je ne compte PAS les
> gestes absents du relevé (ils ne sont pas joués, c'est autre chose).

**Chemin** : lecture des 28 `BEWEIS-BANC-<jour>.jsonl`, un passage, `verdict`
lu au premier rang, cause lue dans le `motif` du geste. Reproductible :

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/… (script de mesure, §6)
```

**MON CHIFFRE : 1 506 non mesurés sur 6 783 gestes joués au banc, soit 22,2 %.**

| gestes | portes | cause | exemple nommé |
|---|---|---|---|
| **615** | 32 | **M · l'objet du geste n'est pas dans le monde** | `2026-11-26\|einsatzleiter\|wochenplan-lesen\|B02-abgelehnt#stoerung` — « 16 lignes au plan de la semaine 23.11-29.11.26, aucune ne porte « M10 ✕ Arzttermin am Nachmittag » » |
| **400** | 29 | **E · la porte vit dans un COMPOSANT de l'app, pas dans le magasin : c'est un geste d'écran** | `dispoNachricht.senden` — « est nommée dans un composant de l'app (`src/legacy/App.jsx`), pas dans le magasin : ce geste se joue à l'écran » |
| **393** | 69 | **D · l'entrée du geste décrit sa DONNÉE au lieu des arguments de la porte** | `anschlaegeRepository.aendern` · `2026-11-26\|projektmanager\|ohne-g0\|…#kontrolle` |
| **77** | 12 | **O · le geste ne NOMME pas son objet** (fil de chat, logement, article, demande, semaine, relevé) | `fuhrparkRepository.protokollAnlegen` — « le geste écrit « km: nach Tacho » : il ne nomme pas le relevé du compteur, et le banc n'en invente pas un » |
| **21** | 8 | **F · l'outil a cassé pendant le geste** | `notificationsRepository.zurueckziehen` — « aucun lecteur au banc pour l'écran « Chargement de la Verwaltung » » |

**CINQ CAUSES, PAS DEUX NI TROIS.** Les deux que la coordination nomme se
retrouvent dans ma cause **D** (l'entrée décrit sa donnée) et dans ma cause
**O** (l'objet n'est pas nommé). Ma cause **E** — 400 gestes dont la porte vit
dans l'écran — **est la deuxième plus grosse et n'était pas dans la consigne** :
ce sont des gestes que le banc ne peut pas jouer par nature, et qui attendent
la phase écran.

**POURQUOI MON CHIFFRE N'EST PAS COMPARABLE À 690** : 690 porte sur 12 jours du
rejeu de K2 (5 588 gestes), le mien sur les 28 jours du socle (6 783 gestes).
Le taux, lui, se compare : **22,2 % chez moi, 12,3 % chez elle**. L'écart est
grand et je ne le moyenne pas : il se nomme. Deux explications possibles, et je
ne tranche pas sans son relevé — (a) son rejeu a RÉPARÉ des causes que le socle
porte encore, (b) nos définitions diffèrent, et la mienne inclut les 400 gestes
d'écran que la sienne range peut-être ailleurs. **La mesure qui tranche** : jouer
ma définition sur SES 12 jours. Je la jouerai dès que sa branche portera son
relevé.

### 1ter. **MA PRÉDICTION, ÉCRITE AVANT SON RELEVÉ, POUR QU'ELLE PUISSE ÊTRE RÉFUTÉE**

La coordination me demande de poser la question dans les DEUX sens et non dans
le mien. Voici donc, **avant de voir ses 12 jours**, ce que mes propres chiffres
m'obligent déjà à concéder, et ce qu'ils ne concèdent pas.

**CE QUE JE CONCÈDE DÉJÀ : l'hypothèse (b) ne peut pas porter tout l'écart.**
C'est de l'arithmétique sur des chiffres déjà publiés, pas une mesure neuve. Si
sa définition rangeait ailleurs la TOTALITÉ de mes 400 gestes d'écran — le cas
le plus favorable à (b) — mon taux tomberait à **1 106 / 6 783 = 16,3 %**, et
non à 12,3 %. La cause E vaut **5,9 points** sur un écart de **9,9 points** :
elle en explique au mieux **60 %**. Il reste **4,0 points, soit environ 271
gestes**, que (b) seule n'explique pas.

**DONC L'UNE DES TROIS AU MOINS EST VRAIE, et je n'en choisis aucune :**

| | hypothèse | ce qui la confirmerait sur SON relevé |
|---|---|---|
| (a) | son rejeu a **RÉPARÉ** des causes que le socle porte encore | les gestes non mesurés chez moi et mesurés chez elle se concentrent dans mes causes **M**, **D** et **O** — et c'est une BONNE nouvelle mesurable : elle dit quelles réparations marchent |
| (b) | nos **définitions** diffèrent | l'écart se concentre dans ma cause **E** — et il plafonne alors à 5,9 points, donc il en reste |
| (c) | **la composition des jours diffère** | ses 12 jours ne sont pas un douzième-vingt-huitième représentatif : le taux par jour varie, et je n'ai pas vérifié que mes 28 jours sont homogènes |

**(c) est l'hypothèse que je n'avais pas nommée dans mon premier envoi, et c'est
la moins flatteuse pour moi** : elle dit que comparer un taux de 28 jours à un
taux de 12 jours peut être illégitime même si nos définitions coïncident. Je ne
l'ai pas mesurée — mon taux par jour, je ne l'ai pas regardé. Tant que je ne
l'ai pas fait, **mon 22,2 % est un taux global et non une prévision pour douze
jours quelconques.**

**CE QUI ME RÉFUTERAIT** : si, sur ses 12 jours, MA définition rend un taux
proche de 12,3 %, alors mon chiffre ne décrit pas l'instrument mais le socle, et
c'est (a) — j'aurai mesuré juste et conclu trop large. J'écris cela maintenant
pour ne pas pouvoir le réécrire après.

### 1bis. **LE VERT VIDE : ZÉRO.** Ma définition, puis mon chiffre

> **Est un VERT VIDE un geste `PASS` dont AUCUN contrôle n'a été joué (tous
> absents ou `NICHT_SPIELBAR`), AUCUNE lecture n'a été vraie, et AUCUNE valeur
> n'a été vérifiée hors écran.** Un tel vert dirait seulement « la porte n'a pas
> levé ».

**Mesuré : 0 sur 2 698 `PASS`.** Chacun des 2 698 verts porte au moins un
contrôle joué, une lecture vraie ou une valeur vérifiée. **La crainte générale
est donc levée** — et elle est remplacée par une crainte PRÉCISE, la §2.

---

## 2. LES VERTS ACCORDÉS SANS LIRE L'ÉCRITURE — **mesuré 82, dont 9 seulement concluent**

Les quatre lignes qui accordent `PASS` sur le seul `h.ergebnis === "ok"` sont
des **branches de CODE du registre** — l'affirmation vient du registre, le banc
la croit :

| ligne | contrôle | ce que le registre affirme |
|---|---|---|
| `pruefer.mjs:279` | WRONG ACTOR, code **W3** | « un constat ne se refuse pas, et il passe » |
| `:303` | LIVE RIGHT REMOVED, code **V1** | « aucune garde, l'écriture passe encore » |
| `:357` | CLOSED MONTH, code **M2** | « la porte n'écrit ni date ni montant, elle écrit encore après la clôture » |
| `:408` | MISSING REASON, code **G0** | « sans le champ, l'écriture passe » |

**MON COMPTE SUR LES 28 JOURS :**

| branche | verts accordés | `geschrieben` vide | non vide |
|---|---|---|---|
| **M2** · CLOSED MONTH | 164 | **73** | 91 |
| **V1** · LIVE RIGHT REMOVED | 9 | **8** | 1 |
| **G0** · MISSING REASON | 6 | **1** | 5 |
| **W3** · WRONG ACTOR | **0** | 0 | 0 |
| **total** | **179** | **82** | 97 |

**W3 n'a accordé AUCUN vert** sur les 28 jours : la branche existe et ne sert
pas.

### 2b. **ET 73 DES 82 NE PROUVENT RIEN, PARCE QUE LEUR ÉTAT DE DÉPART N'EST PAS LE MÊME**

C'est la partie de cette contre-mesure que personne ne m'a donnée, et c'est elle
qui change la conclusion. **Un seul des quatre contrôles ne compare pas au monde
d'avant :**

```js
pruefer.mjs:276   const ab = abweichung(k.vor,       nach, { mitMeldungen: false });  // W3
pruefer.mjs:300   const ab = abweichung(k.vor,       nach, { mitMeldungen: false });  // V1
pruefer.mjs:353   const ab = abweichung(geschlossen, nach, { mitMeldungen: false });  // M2  ← AUTRE DÉPART
pruefer.mjs:404   const ab = abweichung(k.vor,       nach, { mitMeldungen: false });  // G0
```

Pour **M2**, `geschrieben` est l'écart au monde **DÉJÀ CLOS**, pas au monde
d'avant le geste. Et le motif de la branche le dit lui-même : « la porte
**n'écrit ni date ni montant** ». Un `geschrieben` vide y signifie donc « rien
de datable ni de chiffrable n'a bougé depuis la clôture » — **pas** « rien n'a
bougé ». **L'inférence « vert sans écriture » n'y tient pas.**

**CE QUI RESTE, ET QUI TIENT : 9 verts** — 8 sur `V1`, 1 sur `G0` —, tous
mesurés depuis `k.vor`. Pour ceux-là, le registre affirme que l'écriture passe,
rien n'a bougé, et l'affirmation **n'est ni confirmée ni démentie**. Le verdict
juste est `NICHT_SPIELBAR`, comme le banc le fait déjà dans l'autre sens à
`pruefer.mjs:376`.

**ET C'EST EXACTEMENT L'OBJECTION QUE K2 AVAIT DÉJÀ PUBLIÉE CONTRE SA PROPRE
RÈGLE** (« pour CLOSED MONTH il se mesure contre l'état CLOS et non contre
l'état d'avant »). Retirer les portes d'avis ne la répare pas : le défaut de M2
n'est pas le filtre des Meldungen, **c'est l'état de départ.** Une règle qui
reprend les 82 reprendrait 73 innocents.

---

## 3. LA FAMILLE DU FAUX VERT — elle est plus GRANDE que 25 : **36**

**Ce qu'elle n'est pas** : un défaut d'app. Vérifié à la source, et la
coordination l'a tranché : aucune des 8 portes n'est déclarée dans
`aufrufer.mjs` (mesuré : 0 sur 8), donc toutes tombent au repli `objet`, et
**l'écran ne passe jamais d'enveloppe**. Je les traite en gestes **NON
MESURÉS**.

**Le compte dépend de la règle, et c'est là qu'est la divergence :**

| règle | gestes |
|---|---|
| la clef du geste est la SEULE clef, et porte le nom du paramètre | **11** |
| la clef est présente À CÔTÉ d'une clef de mesure (`basis`, `_zweitesOnglet`) | **25** |
| **les clefs de mesure retirées, la clef utile est unique et porte le nom du paramètre** | **36** |

**Les 25 de K2 sont le second cas seulement.** Les 11 du premier tombent au même
repli et reçoivent la même enveloppe : **la famille est de 36.** La preuve que
`basis` est bien une clef de mesure et non une donnée est dans le banc lui-même :

```js
// scripts/v10/lauf4/banc/aufrufer.mjs:852
//  Rien d'autre n'entre : `basis` est l'essai interdit par la base, pas une
//  donnée de la porte, et le repli le lui passait.
```

| gestes | porte | paramètre unique |
|---|---|---|
| 7 | `notationRepository.regelnZuruecksetzen` | `grund` |
| 5 | `notificationsRepository.markAlleGelesen` | `who` |
| 5 | `notificationsRepository.sende` | `n` |
| 5 | `notificationsRepository.sendeAlle` | `liste` |
| 5 | `notificationsRepository.zurueckziehenAlle` | `ids` |
| 5 | `verwaltungRepository.psaBestellungLiefern` | `id` |
| 2 | `fuhrparkRepository.speichern` | `fahrzeug` |
| 2 | `materialRepository.inventarSpeichern` | `artikel` |

**LEURS VERDICTS AU BANC, sur les 28 jours : 22 rouges, 9 VERTS** (31 joués, 5
hors relevé). **Ce sont 9 verts à sortir des comptes, pas 7** — et l'écart vient
du périmètre (36 contre 25), pas d'un désaccord de méthode.

### 3b. LA PORTÉE DE LA CONTAMINATION DU REGISTRE — **112 lignes de bilan, dans 15 bilans sur 30**

**Et je commence par ma propre fausse mesure, parce qu'elle illustre la règle de
la nuit.** J'ai d'abord compté les lignes de bilan citant l'un des 36 gestes
**par son identifiant** et j'ai trouvé **0**. Le zéro était faux : **aucun bilan
ne cite jamais un identifiant de geste** — mesuré, 0 identifiant dans les 30
bilans. Les bilans citent les **PORTES**. Une mesure qui rend 0 doit toujours
être retournée avant d'être rapportée.

| lignes | fichier |
|---|---|
| 28 | `BILAN-2026-11-26.md` |
| **25** | **`BILAN-LAUF-4.md`** — le bilan d'ensemble |
| 22 | `BILAN-2026-11-30.md` |
| 8 | `BILAN-2026-11-28.md` |
| 7 | `BILAN-2026-12-04.md` |
| 6 | `BILAN-2026-11-29.md` |
| 3 + 3 + 2 + 2 + 2 + 1 + 1 + 1 + 1 | neuf autres bilans |
| **112** | **total, 15 fichiers sur 30** |

Par porte : `sende` 35, `psaBestellungLiefern` 19, `sendeAlle` 16,
`speichern` 14, `regelnZuruecksetzen` 13, `zurueckziehenAlle` 11,
`inventarSpeichern` 11, `markAlleGelesen` 9.

**CE QUE CE CHIFFRE VEUT DIRE, ET CE QU'IL NE VEUT PAS** : 112 lignes NOMMENT
une de ces portes. Elles ne sont pas 112 lignes fausses : une ligne qui nomme la
porte dans un relevé de couverture reste juste. **Les 9 verts, eux, sont dans le
« 2 598 verts » du `BILAN-LAUF-4.md`**, et c'est le seul chiffre à corriger.

---

## 4. LES CLEFS DE MESURE DANS LE MONDE MESURÉ — **dette d'instrument, et elle ne casse rien**

**Ce qu'elle ne casse pas, d'abord** : aucun verdict ne change, aucun motif de
contrôle, aucune clef d'écart. Vérifié par moi sur les 28 jours :

| où `basis` / `_zweitesOnglet` apparaissent | occurrences |
|---|---|
| motifs de **contrôle** | **0** |
| clefs d'**écart** / `geschrieben` | **0** |
| motifs d'**issue** | **0** |
| motifs de **verdict** | **4** |

**UNE CORRECTION À LA CONTENANCE, et elle est petite** : la contenance est dite
« aucun motif de verdict » ; j'en trouve **quatre**. Les quatre sont des
`NICHT_SPIELBAR` sur `planungRepository.writeIndex`, et le mot y est le MOTIF DE
L'ABSTENTION, pas une pollution : « le geste ne nomme pas la liste des semaines
(attendu « tags »), et l'index du plan ne s'invente pas : **basis** ». **Le banc
s'abstient à bon droit, et ces 4 sont déjà comptés dans ma cause O.** La
contenance tient donc en substance ; la phrase doit dire « aucun verdict
CHANGÉ » et non « aucun motif ».

**À INSCRIRE COMME DETTE** : un contrôle futur qui comparerait le CONTENU des
enregistrements, et non les clefs d'état de premier rang, trébucherait sur ces
clefs. `abweichung` (`pruefer.mjs:127`) compare les clefs de premier rang : la
pollution est aujourd'hui **sous le seuil où le banc regarde**, et pas ailleurs.

---

## 5. LES TROIS CAUSES DE D1, COMPTÉES SUR LA FILE ENTIÈRE

| cause de D1 | sur la file entière | ce que j'ai mesuré |
|---|---|---|
| ① le contrôle attend un REFUS là où la porte **SAUTE** | **NON MESURABLE** | voir ci-dessous |
| ② le registre promet un **AVIS** que la maison a refusé, ou qu'il n'y a personne pour recevoir | **50** | 45 « aucun avis n'est parti » · 4 « N0 affirmé et un avis part » · 1 autre |
| ③ le contrôle vise le **TRANSPORT** au lieu de la porte du métier | **10** | 6 `chatRepository`, 4 `notificationsRepository` |

### ① n'est pas « zéro » : elle est HORS DE PORTÉE DU RELEVÉ, et c'est une dette

Ma sonde a rendu 0, et **un zéro doit toujours se retourner**. La raison du 0
n'est pas l'absence de la cause : **le relevé du banc ne garde PAS ce que la
porte a rendu.**

```
ergebnis = { erwartet, erhalten, motif, art, motifErwartet, nachlauf }
```

Ni `uebersprungen`, ni `anzahl`, ni le retour de la porte. Sur les 28 jours,
« uebersprungen » apparaît **1 fois** et « anzahl » **1 fois** — dans un texte,
pas dans un champ. **On ne peut donc pas RE-compter cette cause après coup : il
faut rejouer.** Et c'est une dette d'instrument qui dépasse D1 : tout contrôle
qui doit distinguer « refusé » de « sauté » est irréjugeable sur preuve.

**MA RECOMMANDATION** : le relevé garde le retour de la porte, ou au moins un
drapeau « sauté », à côté de `ergebnis`. Sans lui, les 17 gestes que D1 nomme ne
sont vérifiables que par D1, sur son banc — et personne ne peut la
contre-mesurer.

---

## 6. CE QUE JE N'AI PAS MESURÉ, ET QUI RESTE À QUELQU'UN

- **Les 12 jours du rejeu de K2** : ils ne sont pas sur le socle. Mon écart de
  taux (22,2 % contre 12,3 %) ne se tranchera qu'en jouant MA définition sur SON
  relevé.
- **Les 5 gestes de la famille du faux vert absents du relevé** (36 au Drehbuch,
  31 joués).
- **La cause ① de D1**, pour la raison du §5.
- **Les 91 verts `M2` à `geschrieben` NON vide** : ils ont écrit quelque chose,
  et je n'ai pas regardé QUOI.
