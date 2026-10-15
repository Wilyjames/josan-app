# LAUF 4 · LE VRAI RESTE À POSER — recompte à la source

Mesuré par ANC1 le 15.10.2026 sur `origin/v2-socle` **352cd8aa4** (train 78), à la
demande de la coordination. **Ce n'est pas une relecture de l'extraction** : les chiffres
sont recalculés depuis les trois tables du lecteur et depuis le Drehbuch lui-même.

## Pourquoi ce recompte existe

L'extraction annonce **« 378 noms, 4 724 citations »** à poser. Le nombre de NOMS est
juste — je retombe sur 378 exactement, ce qui valide la méthode. Mais ces 378 ne sont pas
378 poses : **102 d’entre eux ne sont pas du travail d’app**, et la coordination planifiait
la phase des ancres sur le chiffre brut.

## Les trois sources croisées, et aucune classe devinée

1. **Les décisions** des trois tables (`ANKER-LECTEUR-{K7,KONTROLLE,V3}.json`) : la
   `proposition` et surtout la colonne **`vocabulaire`** que K7 y tient déjà, et qui est
   juste — vérifiée sur un cas que j'ai posé moi-même (voir plus bas).
2. **Les citations**, recomptées dans `drehbuch/*.json` (`rezept.anker`,
   `rezept.ankerVorschlag`, `lesen[].anker`), pas reprises d'un total.
3. **Trois lectures du dépôt** : `codeAnker()` pour ce que le relevé voit, un balayage des
   props `anker="…"` de `src/` hors bancs, et les ids de `src/diagnose/*.json`.

## LE CHIFFRE

| classe | noms | citations | qui la traite |
|---|---:|---:|---|
| **RESTENT VRAIMENT À POSER** | **276** | **5571** | les lots ANC |
| déjà posés et VUS par le relevé — la table est périmée | 16 | 750 | **K7**, par la re-signature |
| déjà posés en prop `anker`, INVISIBLES au relevé | 13 | 337 | **K7**, une ligne (l'angle mort) |
| ids de **RECETTE d'écran P5** — pas des ancres | 69 | 276 | personne : à ranger à part |
| **dérives de nommage** encore ouvertes | 4 | 387 | **K7 / K4**, §2 |
| *total* | *378* | *7321* | |

> ⚠ **CE TABLEAU NE COUVRE QUE L UNIVERS DE L EXTRACTION** — les noms que les trois
> tables du lecteur portent. Le Drehbuch en cite **165 autres** que personne ne porte, dont
> **53 vraies poses** : voir **§3**. Le chiffre de planification de la phase est **329**, pas
> 276 ni 378.

**Le reste à poser est de 276 noms, pas 378.** L'écart est de **102 noms (27 %)**,
et il n'est pas du travail d'app : 29 sont déjà posés (dont 13 que le relevé ne voit
pas encore), 69 ne sont pas des ancres, 4 sont des dérives à trancher.

## Ce que j'ai corrigé dans mon propre classement, et comment je l'ai su

J'ai d'abord rangé les **12 noms de vocabulaire `nom-de-vue`** (511 citations : `plan` 146,
`dokumentation` 83, `notation` 61, …) avec les ids de recette, comme « pas des ancres ».
**C'était faux**, et la preuve était dans mon propre travail : `postfach` est classé
`nom-de-vue` par K7, et je l'ai posé hier — `data-anker="postfach"` sur la racine réelle de
`BaustellenPostfach.jsx` (l.1045) — **vérifié RELEVÉ**. Un `nom-de-vue` est donc une vraie
pose : le nom de la vue sur son élément racine, exactement comme `BilanzSchirm.jsx:39`.
Les 12 sont dans le « vraiment à poser ». Sans cette vérification j'aurais rendu un reste
de 264 au lieu de 276, et sous-estimé la phase de 511 citations.

La distinction tient en un mot, et c'est K7 qui l'avait déjà écrite :
`postfach` est `nom-de-vue` (**à poser**), `hoch474-postfach` est `recette-d-ecran-p5`
(**pas une ancre**). Les deux désignent le même écran ; un seul est un attribut.

## LE VRAI RESTE, PAR FICHIER DE POSE — 276 noms, 5571 citations, 47 fichiers

Rangé par poids, parce qu'un fichier ouvert une fois coûte moins que dix ouverts une fois
chacun. **La colonne « fichier » vient de `poser.datei` de K7 : elle se vérifie, elle ne se
suit pas** — sur les 21 citations que j'ai ouvertes, 4 étaient périmées.

| citations | noms | fichier |
|---:|---:|---|
| 1412 | 65 | `src/legacy/App.jsx` |
| 522 | 18 | `src/modules/statistik/components/StatistikBereich.jsx` |
| 479 | 28 | `src/modules/fuhrpark/components/FuhrparkBereich.jsx` |
| 265 | 17 | `src/modules/ln/components/LnManagementView.jsx` |
| 208 | 2 | `src/modules/chat/components/MaChatSchichten.jsx` |
| 189 | 4 | `src/modules/lohn/components/BueroTab.jsx` |
| 186 | 2 | `src/modules/antraege/components/MaSonstigeAntraege.jsx` |
| 176 | 9 | `src/modules/verwaltung/components/VerwaltungBereich.jsx` |
| 161 | 13 | `src/modules/koordination/components/TeamleiterBereich.jsx` |
| 152 | 10 | `src/modules/lohn/components/LohnBereich.jsx` |
| 147 | 4 | `src/modules/kraftstoff/components/LeitstandBelege.jsx` |
| 123 | 15 | `src/modules/diagnose/components/DiagnoseView.jsx` |
| 108 | 6 | `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` |
| 103 | 4 | `src/modules/notation/components/StellungnahmeBereich.jsx` |
| 96 | 1 | `src/modules/verwaltung/components/BestaetigungenTab.jsx` |
| 87 | 6 | `src/modules/unterkunft/components/UnterkunftVertraege.jsx` |
| 85 | 6 | `src/modules/material/components/MaterialMaBereich.jsx` |
| 83 | 1 | `src/modules/dokumentation/components/DokumentationBereich.jsx` |
| 78 | 6 | `src/modules/statistik/components/WirtschaftCockpit.jsx` |
| 71 | 5 | `src/modules/projekte/components/ProjekteBereich.jsx` |
| 59 | 4 | `src/modules/unterkunft/components/UnterkunftHaeuser.jsx` |
| 53 | 1 | `src/modules/anschlaege/components/MaAnschlaege.jsx` |
| 53 | 3 | `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` |
| 51 | 2 | `src/modules/unterkunft/components/UnterkunftBereich.jsx` |
| 51 | 4 | `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx` |
| 49 | 3 | `src/modules/abwesenheit/components/AbwesenheitenView.jsx` |
| 48 | 2 | `src/modules/lohn/components/NachweisTab.jsx` |
| 46 | 3 | `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` |
| 46 | 3 | `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx` |
| 41 | 2 | `src/modules/lohn/components/KlaerungTab.jsx` |
| 35 | 3 | `src/modules/kraftstoff/components/LeitstandAnfragen.jsx` |
| 35 | 2 | `src/modules/fahrgemeinschaft/components/FgProbleme.jsx` |
| 33 | 3 | `src/modules/koordination/components/GfCockpit.jsx` |
| 33 | 1 | `src/modules/chat/components/DispoChatFaeden.jsx` |
| 31 | 2 | `src/modules/lohn/components/LohnabzuegeTab.jsx` |
| 28 | 1 | `src/modules/datencenter/components/DatencenterView.jsx` |
| 25 | 1 | `src/modules/bestaetigung/components/GanzeWocheLeiste.jsx` |
| 21 | 1 | `src/modules/material/components/MaterialVorschlaege.jsx` |
| 18 | 2 | `src/modules/abschluss/components/MonatsAbschluss.jsx` |
| 17 | 1 | `src/modules/datencenter/components/DokumentPruefDialog.jsx` |
| 17 | 1 | `src/modules/anschlaege/components/SchwarzesBrett.jsx` |
| 16 | 3 | `src/modules/kraftstoff/components/LeitstandZuordnung.jsx` |
| 14 | 1 | `src/modules/fahrgemeinschaft/components/FgStatistik.jsx` |
| 8 | 2 | `src/modules/material/components/MaterialLageVerbrauch.jsx` |
| 6 | 1 | `src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx` |
| 5 | 1 | `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx` |
| 1 | 1 | `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json` |

## CE QUI DÉCIDE LA PHASE, et ce n'est pas le total

**`src/legacy/App.jsx` porte à lui seul 65 noms et 1412 citations** — 25 % du reste.
Et c'est le fichier qui ne se prend que par JETON, un lot à la fois, **sans jamais insérer
une ligne** (la règle qui a coûté un aller-retour à D1 : 7 lignes remplacées par 30, et
toutes les citations du LAUF 4 décalées). Les 46 autres fichiers font
4159 citations pour 211 noms, et ils se partagent entre lots sans jeton.

**Recommandation de planification** : les 211 noms hors `App.jsx` se posent en parallèle
sur des fichiers disjoints, par les trois lots ANC. `App.jsx` est une file d'attente d'un
seul, et ses 65 noms sont le chemin critique de la phase D : c'est lui qu'il faut
ordonnancer d'abord, pas le total.

## Les 4 dérives encore ouvertes (ni posables, ni à compter)

| citations | nom | lots | ce qui bloque |
|---:|---|---|---|
| 265 | `objekt` | KONTROLLE | « sans écran » pour 228 citations, mais 37 tombent sur un écran réel — le retrait se fait PAR CITATION (§1, décision ③), chez K4, et l'outil de K7 doit ranger `ohne-schirm` consommé comme porté (§2) |
| 86 | `einsatzleiter-fg-fahrer-fehlt` | K7, KONTROLLE, V3 | le fichier de pose nommé (`FgProbleme.jsx`) n'est pas dans l'arbre de rendu de `durchfuehrung` — dérive écrite par `--pruefen` |
| 21 | `master-mois-reouvrir` | K7, KONTROLLE | le fichier de pose nommé (`MonatsAbschluss.jsx`) n'est pas dans l'arbre de rendu de `lohnmonat` — et ce fichier est à ANC2 |
| 15 | `master-personalakte-trennen` | V3 | l'un des **2 noms à deux verdicts** que l'extraction laisse « rien n'est tranché ici » : KONTROLLE le dit `ohne-schirm` (7 cit.), V3 `ancre-a-poser` (1 cit.) |

Le second nom à deux verdicts, `material-mitarbeiter-entfernt`, **est tranché depuis
hier** : je l'ai posé conditionnellement dans `MaterialVerfolgung.jsx:1210`
(`data-anker={b.austrittOffen ? … : undefined}`), ce qui sert le verdict de V3 sans
contredire celui de KONTROLLE — une rangée ne revendique le nom que quand elle EST l'effet
d'un Austritt. Il est donc sorti de cette liste et compte parmi les 16 « déjà posés ».

## Rejouer ce recompte

Le script est `_outils/recompte-reste-a-poser.mjs` sur cette branche. Il ne dépend que du
dépôt : les trois tables, le Drehbuch, et `code-anker.mjs`. Il n'écrit rien dans `src/`.

---

# §2 · LES « 4 724 CITATIONS » — REPRODUITES À L'UNITÉ, ET CE QU'ELLES NE COMPTENT PAS

Le compte de NOMS de l'extraction est juste (378 = 378). Son compte de CITATIONS, je le
reproduis **exactement**, et c'est ce qui permet de dire ce qu'il laisse dehors :

| ce qui est compté | citations | compté par le tas du lecteur ? |
|---|---:|---|
| côté LECTEUR (`lesen[].anker`), dans un lot que la table portant le nom **couvre** | **4 724** | **oui — c'est le chiffre de l'extraction, au nombre près** |
| côté LECTEUR, dans un lot qu'**aucune** table portant le nom ne couvre | 211 | non |
| côté GESTE (`rezept.anker` + `rezept.ankerVorschlag`) | 2 386 | non, **par construction** |
| *poids réel des 378 noms dans le Drehbuch* | *7 321* | |

**Ce n'est pas une faute de l'extraction, c'est sa définition** : `leser-anker.mjs` bâtit le
tas depuis `lesen[].anker` seulement (l.210-228), et chaque table ne compte que les lots
qu'elle couvre (`n: e.citations.length`, l.337, citations filtrées par `g.quelle`). Le
`poser` somme ensuite ces `n` (l.80). Le chiffre est donc **« ce que les lecteurs signés
lisent »**, pas « ce que le Drehbuch demande ».

**Pourquoi ça compte pour la planification** : les 2 386 citations de geste sont celles qui
**CLIQUENT** l'ancre. Une ancre posée pour un lecteur sert une lecture ; la même ancre sert
aussi le geste qui la vise, et c'est le geste qui échoue d'abord quand l'ancre manque. En
pesant la phase sur 4 724 on sous-estime de **55 %** le travail que le Drehbuch appuie sur
ces noms.

# §3 · LE TROU QUE LE RECOMPTE A OUVERT : DEUX LOTS SANS AUCUNE TABLE

Les trois tables du lecteur couvrent `woche3`, `stoerung`, `kontrolle`, `v3`. Le Drehbuch a
**six** lots :

| lot | journées de Drehbuch | table du lecteur |
|---|---:|---|
| `kontrolle` | 16 | `ANKER-LECTEUR-KONTROLLE` |
| `v3` | 14 | `ANKER-LECTEUR-V3` |
| `stoerung` | 21 | `ANKER-LECTEUR-K7` |
| `woche3` | 7 | `ANKER-LECTEUR-K7` |
| **`deckung`** | **21** | **AUCUNE** |
| **`regression`** | **7** | **AUCUNE** |

Hors des 378 noms de l'extraction, le Drehbuch cite **165 noms (443 citations) que ni les
trois tables ni le code ne portent**. Mesurés avec les mêmes trois lectures, ils ne sont pas
tous du travail d'app — et ils ne sont pas tous du bruit non plus :

| classe | noms | cit. | ce que c'est | qui la traite |
|---|---:|---:|---|---|
| **le nom de la vue, sur l'écran du même nom, et la vue ne porte RIEN** | **48** | **239** | de vraies poses, du type que j'ai posé (`postfach`) | **les lots ANC — mais personne ne les a attribuées** |
| le nom de la vue, mais l'app porte déjà `<nom>.tor` | 4 | 60 | **dérive de nommage**, pas une pose | **K4 / K7** : redater la citation |
| écran ≠ nom — de vrais candidats d'ancre | 5 | 17 | `einsatzleiter-plan-semaine-copier` (8 cit.), `mitarbeiter-push` (3)… | à verser dans une table |
| la citation ne déclare **aucun écran** | 103 | 119 | candidats `ohne-schirm`, 1 citation chacun pour l'essentiel | **K4**, par citation (§1 décision ③) |
| **sélecteurs CSS bruts**, pas des ancres | 5 | 8 | `.kfs`, `.linkbtn`, `[data-anker="kraftstoff.beleg"]:has(…)` — `selektorVon` les passe tels quels | personne |

Les 52 noms de vue (48 + 4) viennent **tous de `deckung`**, et c'est logique : le lot de
couverture visite chaque écran et lit son nom sur sa racine. `abweichungen` 39 citations,
`monat` 23, `todos` 23, `konto` 14, `showroom` 14, `quartal` 14, `abwesenheiten` 12…

**Les 4 dérives se lisent à l'œil** : `App.jsx:6031` rend
`{view==="abweichungen"&&<div data-anker="abweichungen.tor">`, et `deckung` cite
`abweichungen` nu. L'ancre existe, le nom diffère d'un suffixe. Les 48 autres n'ont rien du
tout : `{view==="monat"&&<MonatView …/>}` — pas de balise, donc la pose va sur la racine du
composant enfant, comme pour `AufgabeSchirm` → `AufgabePanel`.

## LE CHIFFRE DE PLANIFICATION, celui sur lequel la phase s'ouvre ou se ferme

| | noms | citations |
|---|---:|---:|
| à poser, **décidés et signés** dans les trois tables | 276 | 5 571 |
| à poser, **qu'aucune table ne porte** (48 noms de vue + 5 candidats) | **53** | **256** |
| **total des poses que le Drehbuch demande** | **329** | **5 827** |
| *annoncé par l'extraction* | *378* | *4 724* |

**329, pas 378 — et 53 de ces 329 ne sont sur la table de personne.** C'est le point qui
compte plus que l'écart : fermer la phase sur les 276 signés laisserait `deckung`, 21
journées de Drehbuch, sans racine d'écran à lire. Ces 53 ne sont pas attribués à un lot ANC,
parce qu'ils ne sont dans aucune table dont le `poser` dérive les paquets.

## CE QUE JE RECOMMANDE, et ce que je ne fais pas

1. **Une quatrième table du lecteur pour `deckung`** (et `regression`), signée comme les
   trois autres, avant d'attribuer ses 53 noms. C'est `leser-anker.mjs --lots deckung` : le
   chemin existe, personne ne l'a parcouru. **C'est chez K7**, pas chez moi.
2. **Les 4 dérives `<nom>.tor`** se redatent dans le Drehbuch, elles ne se posent pas —
   poser `abweichungen` à côté de `abweichungen.tor` donnerait deux noms pour une racine.
3. **Les 103 sans écran** se tranchent par citation (§1 décision ③), chez K4. Aucun lot ANC
   ne doit poser à l'aveugle un nom dont la citation ne nomme pas l'écran.
4. **Les 2 sélecteurs cuits** (`[data-anker="kraftstoff.beleg"]:has(…)`) visent une identité
   **cuite dans le nom** — exactement ce que le schéma K16 interdit. Ils marchent
   aujourd'hui parce que `selektorVon` passe le CSS brut ; ils cassent le jour où
   `kraftstoff.beleg` se repose en `data-anker="kraftstoff-beleg" data-id={…}`. **À signaler
   à K4**, c'est son Drehbuch.

**Je ne pose rien de ce §3** : aucun de ces 53 noms n'est dans mon paquet, et la règle tient
— deux lots n'écrivent jamais le même fichier, et un nom sans table n'a pas de lot.

---

# §4 · CE QUE LA CHAÎNE ABSORBE, ET CE QU'ELLE NE PEUT PAS — mesuré des deux côtés

Le recompte ci-dessus se vérifie sans me croire : **il suffit de rejouer la chaîne**.
Mesuré sur la tête d'ANC1 (`accb89b34`), qui porte 25 poses, puis sur `origin/v2-socle`
(`352cd8aa4`) dans un arbre séparé.

| | `src/__tests__/lauf4/` |
|---|---|
| `origin/v2-socle` `352cd8aa4` — les 4 fichiers en cause | **63 / 63, vert** |
| ANC1 `accb89b34`, avant la chaîne | **9 rouges / 5 fichiers** |
| ANC1 `accb89b34`, **après** la chaîne §5.4 jouée en entier | **6 rouges / 2 fichiers** |

Les rouges viennent donc des poses, pas du socle, et chaque message les nomme avec leur
`fichier:ligne` — « décision « ancre à poser » que L'APP POSE DÉSORMAIS
(`MaterialVerfolgung.jsx:1088`) : la passer à « resolu » ».

**Absorbés par la chaîne (3)** : `kontrollen ①`, `leser-anker-poser ⑬`, `liens ⑨` — de la
périmation d'artefact, exactement ce que le §5.4 refabrique.

**NON absorbés (6)** : `leser-anker` ①③⑱ et `leser-anker-uebertragen` ⑤⑨⑫. La raison est
structurelle et vaut d'être écrite une fois : **`leser-anker.mjs --tabelle` refabrique la
table DÉRIVÉE, pas les décisions SIGNÉES.** Une décision qui dit « ancre-a-poser » pour une
ancre que l'app porte désormais ne se corrige qu'en passant à « resolu », et c'est une
signature, pas une génération.

> **Conséquence pour le train** : le §5.6 fait passer `leser-anker` et
> `leser-anker-uebertragen` au code de sortie nu, donc le §5.8 **bloque le push** tant que
> K7 n'a pas re-signé. Fusionner un lot ANC et jouer la chaîne ne suffit pas : **la
> re-signature doit être dans le MÊME train que la fusion.**

## Et la chaîne confirme le recompte, nom par nom

`leser-anker-poser.mjs` rejoué sur la tête d'ANC1 rend **362 noms / 4 084 citations** là où
l'extraction signée annonce 378 / 4 724 :

- **−16 noms exactement** : la classe « déjà posés et VUS » du §1, retrouvée par le
  générateur lui-même ;
- **362 − 86 = 276**, le reste réel au nom près (86 = 13 invisibles + 69 ids de recette + 4
  dérives) ;
- la ligne `MaterialVerfolgung.jsx` **disparaît** de l'extraction (les 12 poses),
  `VerlaufView.jsx` passe de **537 citations à 4**, `BaustellenPostfach.jsx` de 311 à 269 —
  il ne reste que `objekt` (la dérive du §2) et `hoch474-postfach` (un id de recette) ;
- `material-mitarbeiter-entfernt` **sort** de la liste des noms à deux verdicts, ce que la
  pose conditionnelle de `MaterialVerfolgung.jsx:1210` avait pour but ;
- les ancres au schéma K16 passent de **33 à 34**.

**Les 17 artefacts refabriqués pour cette mesure sont revertés** : ils renaissent côté train,
à la pose, comme le veut le §5.2.

---

# §5 · LE PLANCHER DES « CITÉES ET ABSENTES », TRANSFORMÉ EN COMPTE

La coordination a demandé : combien des « citées et absentes » de `liens.mjs` sont en
réalité des dérives de suffixe comme les quatre `.tor` ? **La réponse est : aucune de plus
qui soit du travail neuf — et c'est le résultat utile.** Les voici toutes nommées.

## Ce que la tolérance cache, mesuré avec SA logique

`liens.mjs:7214-7221` juge une citation « portée » si une ancre du code **commence par**,
**finit par**, ou **est un préfixe de** la citation. Le joueur, lui, exige l'égalité
(`selektorVon`, `_hauswahl.mjs:77`). En rejouant son verdict sur les citations de lecteur de
tout le Drehbuch :

| | noms | citations |
|---|---:|---:|
| égales à une ancre du code — le joueur les résout | 474 | 5 911 |
| jugées « portées » **par tolérance** | 78 | 1 901 |
| … dont le **registre** les sauve vraiment | 2 | 1 034 |
| … dont le joueur ne résoudra **rien** : **le trou** | **76** | **867** |
| nommées « citées et absentes » par son journal | 659 | 5 782 |

**Son journal annonce 659 noms ; le joueur en manquera 735.** (Son compteur affiche 715 et
non 659 : il bâtit son relevé sur les **2 270 ancres rattachées à une vue**, le mien sur les
**2 558** de `codeAnker()`. Je donne les deux plutôt que de maquiller l'écart.)

## Les 76, un par un, et ce qu'ils sont vraiment

| ce que le test de tolérance cachait | noms | cit. | ce que c'est | travail neuf ? |
|---|---:|---:|---|---|
| **nom de VUE lu sur son écran**, le code ne portant que des éléments **dedans** | **20** | **473** | de vraies poses de racine | **NON — toutes déjà comptées** : 7 dans les 276 signées (`plan` 139, `dokumentation` 69, `notation` 61, `antr` 49, `unterkunft` 40, `datencenter` 28, `material` 28), 13 dans les 53 sans table |
| **ids de RÈGLE de sonde d'écran** (`dokument-ansicht-r19`, `lnw-vorbereitung-r3`…) | 52 | 115 | **pas des ancres** : des entrées `SPIEL` d'une sonde (`u-dokument-ansicht.schirm.mjs:1125`) | NON — les 52 sont déjà `resolu` dans une table, et K7 a raison |
| `objekt` | 1 | **265** | la dérive ouverte du §2 | NON — mais voir ci-dessous |
| famille (`kraftstoff-belegverlust` → `…-zuruecknehmen`) | 1 | 9 | `ancre-a-poser` en table | NON |
| préfixe de mot (`stamm` → `stammdaten.…`, `koord` → `koordination.…`) | 2 | 5 | noms de vue des 53 | NON |

**Donc : zéro pose inconnue.** Les quatre `.tor` étaient la seule dérive de cette forme,
parce qu'elles étaient le seul cas où **l'app portait déjà le nom suffixé** et où **aucune
table ne couvrait la citation**. Le chiffre de planification reste **329**.

## Ce que ça coûte quand même, et c'est réel

1. **`liens.mjs` ne peut pas servir de compte.** 867 citations que le joueur manquera sont
   hors de son chiffre. « 715 » est un plancher ; le compte est **735**.
2. **Le test `endsWith` fabrique de faux « portée » par coïncidence de mot** :
   `material` apparié à `sakra-mappe-material`, `datencenter` à
   `auditmappe.paket.datencenter`, `berichte` à `gf.berichte`, `kosten` à
   `planung.ersatz-kosten`. Ces noms n'ont rien à voir ; seul le mot final coïncide.
3. **`objekt` est le cas grave** : ses **265 citations** sont comptées « portées » depuis le
   début, par coïncidence avec `verbunden-kein-objekt`. La dérive la plus lourde du §2 est
   donc **invisible à l'instrument qui devrait la nommer** — à dire à K1 avec le reste.
4. **Et les 52 ids de règle confirment la famille des `hoch474-*`** : le Drehbuch range dans
   la colonne `anker` trois choses qui n'en sont pas — ids de recette P5, ids de règle de
   sonde, et noms de vue. Un champ distinct les sortirait des comptes pour de bon.

---

# §6 · TROIS PIÈGES DE MESURE RENCONTRÉS EN UNE NUIT, ET LEUR SIGNE COMMUN

Les trois ont coûté un faux chiffre à quelqu'un, et aucun n'était un défaut de code. Ils
sont écrits ici parce que le prochain lot les rencontrera dans le même ordre.

**① LE COMPTEUR QUI TOLÈRE** (§5). `liens.mjs:7218` juge une citation portée si une ancre
**commence par**, **finit par**, ou **est un préfixe de** elle. Le joueur exige l'égalité.
Conséquence : 867 citations que le joueur manquera sont **hors** de son chiffre, et
`objekt` (265 cit.) est compté « porté » par coïncidence avec `verbunden-kein-objekt`.
**Signe** : le chiffre ne bouge pas quand le dépôt bouge. Mes 60 redatages n'ont pas changé
« 715 » d'une unité.

**② LE PÉRIMÈTRE VIDE LU COMME UN TOTAL.** `leser-anker.mjs --lots k7 --pruefen` rend
**« 0 nom au tas, 0 citation ; 77 faute(s) »**. `k7` est le nom de la TABLE ; les LOTS sont
`woche3` et `stoerung` (`:44`), et le nom de fichier venant de `lots.join("-")` (`:50`), le
bon fichier s'ouvre et le filtre ne retient rien : chaque décision devient alors une faute.
Les « 77 » sont le nombre de décisions. **Signe** : la ligne dit elle-même que sa population
est vide, **dans la même phrase que le total**. Il suffisait de la lire en entier.
**La bonne invocation est `--pruefen` sans `--lots`, ou `--lots woche3,stoerung`.**

**③ L'INSTRUMENT VOISIN PRIS POUR LE MÊME.** Sur le prop `anker` inter-fichiers,
`codeAnker().get(nom)` rendait un `fichier:ligne` tandis que `ankerPruefen(nom)` rendait
ABSENT — deux fenêtres ont mesuré chacune l'un des deux et ont conclu l'une contre l'autre.
Les deux mesures étaient justes ; **elles ne portaient pas sur le même objet**, et le
verdict n'écoute que la seconde. **Signe** : deux mesures contraires, toutes deux
reproductibles.

**LE SIGNE COMMUN, et c'est la seule leçon à retenir** : un total ne prouve jamais sa
population. Il faut ouvrir ce qu'il compte — le périmètre (②), la règle d'appariement (①),
l'instrument (③). La coordination l'a dit de son côté dans les mêmes heures, par un autre
chemin : **28+11+7+4+4+15 = 69 ET 29+11+6+4+4+15 = 69** — deux répartitions, un seul total.
**Un total qui tombe juste ne prouve pas sa répartition.**

---

# §7 · `objekt`, 265 CITATIONS : CE N'EST PAS UNE POSE, C'EST UNE LIGNE DE GÉNÉRATEUR

Attribué par la coordination comme « le plus gros morceau ouvert ». Mesuré avant toute
édition, dans l'ordre prescrit — et la mesure dit de ne pas poser.

## ① Présence ou valeur, et dans quel lot

| mesure | résultat |
|---|---|
| citations de `objekt` | **265** |
| de **PRÉSENCE** (`wert` nul) | **265** |
| de **VALEUR** | **0** |
| côté geste (`rezept.anker`) | **0** |
| lots citants | **`kontrolle` seul** (265 / 265) |

Donc, par le test que la coordination a tranché : **présence → aucune valeur à lire sur
l'élément**. Et le lot est `kontrolle`, donc dans mon périmètre — ce qui rend la suite
d'autant plus importante à dire.

## ② La forme que l'app porte déjà : AUCUNE, et elle ne peut pas en porter une

`objekt` n'est pas un nom de vue, pas un nom de geste, pas un nom d'élément.
**C'est le nom que le générateur écrit quand il n'en a pas d'autre**, et K7 l'a déjà écrit
dans son propre motif : « `objekt` est un bouche-trou, et chaque citation devrait porter le
nom de ce qu'elle lit vraiment ». Sa décision nomme **quatre** poses sœurs pour **un** nom
(`BaustellenPostfach`, `LnManagementView`, `UnterkunftVertraege`,
`SonstigeAntraegeBereich`), en disant que la table n'a qu'un champ `poser`.

**Et c'est précisément pourquoi on ne peut pas le poser** : un nom nomme UN élément. Quatre
porteurs du même `data-anker="objekt"`, et ce que la recette lit dépend de l'ordre du rendu
— la règle que `n467 ④` écrit en clair (« deux porteurs, et ce que la recette lit dépend de
l'ordre du rendu »), et qu'ANC2 a payée sur un ternaire d'état.

## ③ LA CAUSE, À LA LIGNE, ET ELLE EXPLIQUE DEUX FAMILLES À LA FOIS

`scripts/v10/lauf4/kontrollen.mjs:474`, dans `objektLesen` :

```js
const l = { profil: p, schirm: schirm || glatt(f.schirm), anker: f.anker || f.ansicht || "objekt" };
```

Trois branches, mesurées sur les **519 portes** du littéral du générateur :

| branche | portes | ce que la citation reçoit |
|---|---:|---|
| `f.anker` — la porte nomme son élément | **417** | le vrai nom : la citation est juste |
| `f.ansicht` — la porte ne nomme que sa vue | **60** | **un NOM DE VUE** (`plan`, `msgs`, `postfach`, `datencenter`…) |
| ni l'un ni l'autre | **42** | **le littéral `objekt`** — les 265 citations |

**Une seule ligne produit donc les deux familles que ce document poursuit depuis le §3** :
les 265 citations d'`objekt`, et les citations qui nomment une vue au lieu d'un élément.

Retombée mesurée sur les **17** vues nées du repli `f.ansicht` : **13 d'entre elles sont
encore « ancre-a-poser » et non posées**, pour **560 citations** — `plan` 146,
`dokumentation` 83, `notation` 61, `antr` 49, `unterkunft` 43, `msgs` 33, `datencenter` 28,
`material` 28, `fuel` 19, `rentab` 18, `fahrgemeinschaft` 18, `lohnauto` 18, `urlaubverw` 16.

## ④ CE QUE JE RECOMMANDE, et ce que je ne fais pas

1. **`objekt` ne se pose pas. La réparation est dans les DONNÉES des 42 portes**, chez K4
   (`kontrollen.mjs` est son fichier) : chaque porte nomme l'élément que sa lecture lit, et
   les 265 citations se répartissent sur de vrais noms. Tant que la ligne 474 retombe sur le
   littéral, **un nom unique pointe quatre endroits et aucune table ne sait le dire**.
2. **Les citations « sans écran » partent au retrait PAR CITATION** (décision ③, élargie à
   `v3` par la coordination). K7 en compte **235 sans écran / 30 sur un vrai chemin**, par
   citation, en lisant le refus dans les DEUX champs (`schirm` glosé et `ort`). **Je ne
   conteste pas ce partage et je ne le refais pas** : ma tentative de le reproduire par
   motif régulier donne 14 et non 30, et l'écart est dans MON motif, pas dans sa mesure —
   le jugement par citation est son instrument et le mandat de K4.
3. **Les 13 vues, elles, se posent — et c'est bon marché** : 13 poses de racine servent
   **560 citations** tout de suite, et je l'ai déjà prouvé une fois (`postfach`, posé et
   relevé, `BaustellenPostfach.jsx:1045`). Le correctif du générateur les rendrait plus
   VRAIES (la citation nommerait l'élément), mais il demanderait alors des ancres
   d'élément qui n'existent pas. **Les deux ne s'excluent pas : poser les racines maintenant,
   nommer les portes ensuite.**
4. **Et dès que K4 aura nommé les quatre éléments**, l'un d'eux est dans mon paquet
   (`BaustellenPostfach.jsx`, où j'ai déjà trois poses) : je le pose le jour où le nom
   existe. Les trois autres fichiers portent 15, 1 et 2 ancres et **aucune ne nomme l'objet
   lu** — vérifié : ce sera une pose, pas un redatage.

**Je ne pose rien ici, et c'est la mesure qui le dit, pas la prudence.** Une dérive nommée
et non posée vaut mieux qu'une pose qui double un nom.

---

# §8 · « resolu » NE VEUT PAS DIRE « LE JOUEUR LE TROUVERA » — deux prédicats, une colonne

Trouvé en posant une ligne dans `TeamleiterBereich.jsx` (voir plus bas) : les trois noms que
la porte cite sont tous décidés **`resolu`**, et tous **absents du code**. En balayant les
**378** décisions `resolu` des trois tables, avec les **quatre écritures** que le joueur
connaît (`data-anker`, `data-testid`, `#id`, `data-geste`) **plus** la passerelle
`ankerResolution()` (`ANKER-RESOLUTION-LAUF3.json`, 29 entrées) :

| classe | noms | citations | `resolu` est-il juste ? |
|---|---:|---:|---|
| RELEVÉES dans le code | 28 | 612 | **oui** |
| ids de recette P5 | 191 | 692 | **oui** — pas des ancres |
| ids de règle de sonde (`-rN`) | 16 | 21 | **oui** — pas des ancres |
| résolues par la passerelle | **0** | **0** | — |
| **ni attribut, ni recette, ni règle, ni résolution** | **143** | **2 972** | **c'est la question** |

Les 143, par côté de citation : **1 028 côté geste** (dont **962 ont une recette** —
`familie` ou `quelle` — donc le geste se joue sans viser l'ancre) et **1 945 côté LECTEUR**,
qui visent `ankerSelektor` et ne trouveraient rien. Le côté lecteur par vocabulaire :
**1 411 `fiche`**, 388 `ancre-construite`, 115 `nom-du-code`, 21 `id-d-abbildung`,
10 `nom-de-vue`.

## Ce que je prouve, et ce que je ne tranche pas

**PROUVÉ** : un nom de vocabulaire `fiche` n'est pas une ancre. `mitarbeiter-schicht-bestaetigen`
(310 citations, les trois tables) est le `szenario` « BE|mitarbeiter|… » de
`src/diagnose/seiten-abdeckung.json`, dont le chemin est écrit **en prose** dans son champ
`input` (« Onglet Plan → carte de la Schicht → bouton ✓, ? ou ✕ (App.jsx:12489) »). Il
n'existe ni comme attribut, ni comme `data-geste`. **Donc `resolu` est juste au sens « rien à
poser ».**

**NON TRANCHÉ, et je ne vais pas le deviner** : le chemin du LECTEUR sait-il se servir de la
prose d'une fiche, comme la recette d'un geste se sert de sa `familie` ? Si oui, les 1 945 se
jouent et il n'y a rien. Si non, elles manqueront leur cible. **Je ne peux pas le décider
sans jouer un écran, et c'est la phase F** : la question appartient au lot de l'écran, pas à
un lot d'ancres. Elle est posée ici avec sa mesure pour qu'elle ne se perde pas.

**CE QUI EST SÛR DANS LES DEUX CAS** : la colonne `proposition` répond à **« faut-il poser ce
nom ? »** et pas à **« le joueur le trouvera-t-il ? »**. Les deux prédicats vivent dans la
même colonne et se lisent l'un pour l'autre. C'est le piège ③ du §6 — deux instruments, deux
objets — et il est ici dans la table elle-même.

## Et la pose d'une ligne qui a ouvert tout ça

`TeamleiterBereich.jsx:821` portait `data-anker="koordination.koordination.todo-pruefung-aufheben"`
**sans** `data-koordination-key`, alors que sa voisine l.864 porte les deux avec le même
`t.id`. **Posé, 1+/1−, même ligne, en fin de balise, après l'ancre, dans l'ordre de la
voisine.** Vérifié : ancre toujours RELEVÉE à `:821`, banc `koordination` + `n467` + les deux
bancs qui lisent ce fichier → **805 essais, 44 fichiers, EXIT 0**.

**Mais elle ne ferme pas les 6 fautes annoncées, et il faut le dire** : la porte
`koordinationRepository.todoPruefungAufheben` déclare `anker: "chefin-pruefung-aufheben"`
(`kontrollen.mjs:1294`), et ses 9 gestes citent `chefin-pruefung-aufheben` (15 cit.),
`teamleiter-aufgabe-pruefung-aufheben` (4) et `einsatzleiter-todos-meine-aufgaben` (47) —
**les trois absents du code**, tandis que l'ancre qui EXISTE à `:821` **n'est citée par
personne**. La clef est donc **nécessaire et non suffisante** : elle sert le jour où la
citation nomme l'ancre de `:821`. **Ce redatage est une ligne de données de porte, chez K4** —
et c'est la troisième fois cette nuit que la réparation est là plutôt que dans `src/`.
