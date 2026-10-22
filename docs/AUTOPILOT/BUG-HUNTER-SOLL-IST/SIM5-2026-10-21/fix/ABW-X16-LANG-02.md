# ABW-X16-LANG-02 · les mots des moyens qui restaient allemands

**Ligne** O6 (les moyens) · **branche** `sim5/korrektur-o6` · **21.10.2026**

## Les écarts que ce correctif couvre

Un seul geste ferme la part O6 de **dix** écarts, parce qu'ils n'ont qu'une
cause sur mes écrans. Les deux familles sont nommées ici, et le même document
est repris en pointeur sous chaque identifiant.

| Famille | Identifiants | Ce que la mesure a vu |
|---|---|---|
| libellés **sans aucune entrée** au dictionnaire | `ABW-X16-LANG-02` (fr), `-05` (en), `-08` (tr), `-11` (pl), `-14` (ro) | « Entfernung unbekannt », « Preis pro Nacht unbekannt », « Fahrt oder Unterkunft unbekannt », « Unterkunft bereits vorhanden », « Budget gesamt: offen » (écran `unterkunft`), « keine Panne » (écran `fzliste`), et les quatre intitulés du Baustellen-Postfach |
| phrases qui **portent un nombre** | `ABW-X16-LANG-03` (fr), `-06` (en), `-09` (tr), `-12` (pl), `-15` (ro) | « # Tage − # = # Nächte », « Einsatz läuft seit # Tag(en) », « # Tage in Folge », « # Tage in Folge täglich hin und zurück: … » (écran `unterkunft`), « kaum genutzt (# % der Tage) » (écran `fzliste`) |

Mesure d'origine : `ist/formes-X16.json` sur `origin/sim5/mesure-s5`, niveau
`BROWSER_STAGING`, sous `p-rolle-unterkunft` et `p-rolle-fahrgemeinschaft`, à
1440 px et 375 px, le 21.10 entre 13 h 45 et 15 h 35.

**Ce que ce correctif ne couvre PAS** : les autres libellés de ces mêmes
identifiants (JOSAN, BÜP, HELFER, STATUS, FUNKTIONEN, les quatre titres de
`bilanz`, « Anhang Anfrage », « Alles, was in diesem Zeitraum getan wurde… »,
Showroom, TEAM, et les phrases à nombre de `assistent`, `monat` et `bilanz`).
Leur cause tombe hors de mon périmètre : elles partent dans `ROUTAGE.jsonl`.
Aucun de ces dix identifiants n'est donc clos par moi seul.

## La bascule 555 : les écarts existent encore

Les mesures datent du build du lot 554 ; l'écran sert le lot 555 depuis
18 h 52. Reproduits sur la tête courante (`a4e90f89b`, fondue avec
`origin/sim5/kampagne`) : **les dix écarts tiennent**. Aucun n'est périmé par
la bascule.

## La cause, lue dans le code

Deux causes distinctes, et le banc les sépare.

**① Le dictionnaire n'a pas l'entrée.** Les quatre intitulés du
Baustellen-Postfach passent bien par le traducteur : `Sec`
(`src/modules/dateien/components/BaustellenPostfach.jsx:97` et `:99`) rend
`tt(t)` et `tt(sub)`. Mais la clef n'existait **que pour le français** — le
bloc curé de `src/i18n.js:2309` est un `Object.assign(I18N.fr, …)` sans
pendant `en`/`tr`/`pl`/`ro`. Quatre langues sur cinq retombaient en allemand
sans qu'aucun composant soit en faute. C'est exactement ce que dit la mesure :
ces quatre intitulés sont absents de `-02` (fr) et présents dans `-05`, `-08`,
`-11`, `-14`.

**② L'écran ne consulte pas le traducteur.** La décision Unterkunft et
l'efficacité Fuhrpark composent leur texte en allemand dans la logique, puis
le composant le peignait **tel quel** :

| Où | Quoi |
|---|---|
| `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:780` | `{m}` — les motifs du dossier |
| `…:863` | `{d.naechte.formel}` |
| `…:875` | `{d.fahrt.formel}` |
| `…:877` | `{a}` — les hypothèses du trajet |
| `…:889` | `{d.tank.formel}` |
| `…:910` | `{ukNeu.formel}` |
| `…:936` | `{ers.formel}` |
| `…:949` | `{g}` — les motifs de l'urgence |
| `…:744` | la fiche de recherche, composée par `suchFiche` et rendue brute |
| `src/modules/fuhrpark/components/FuhrparkBereich.jsx:180` | `{pk.grund}` — les raisons du score |

Aucune entrée de dictionnaire n'y changeait quoi que ce soit tant que l'appel
manquait : c'est pourquoi la première session, qui n'avait posé que des clefs,
aurait rendu le banc du dictionnaire vert **sans que l'écran change**.

**Et pour les phrases à nombre, la clef n'existe pas.** « 5 Tage − 1 = 4
Nächte » n'est pas une clef : le nombre change à chaque dossier. La règle de
la maison le dit depuis longtemps — « une phrase qui porte un nombre n'est pas
une clé : le gabarit garde ses marques, et la traduction se fait sur le
gabarit nu » (`src/lib/assistent/formulierung.js:19`, `src/lib/lnw.js:155`,
`src/components/SakraMappe.jsx:72`). Elle n'avait simplement pas de porte au
bord de l'écran.

## Le correctif

**`src/i18n.js`** — deux ajouts, tous deux **après** la ligne 2983, donc
aucune ligne citée par les artefacts du LAUF 4 (`i18n.js:2233`, `:2461`,
`:2831`, `:2833`, `:2863`, `:2869`) ne bouge.

1. `ttSatz(texte)` / `ttSatzFor(langue, texte)` : la porte qui manquait. Elle
   masque chaque nombre par `{0}`, `{1}`… cherche le **gabarit nu** au
   dictionnaire, et remet les nombres **après** la traduction. Sans gabarit,
   elle retombe exactement sur `tt`/`ttFor` : rien de ce qui marchait ne
   change. Le gabarit passe **avant** le pli de `ausWoerterbuch`, et c'est
   voulu : pour « kaum genutzt (12 % der Tage) », le pli des parenthèses
   essaierait « kaum genutzt » seul et rendrait une ligne à moitié traduite.
2. Les clefs, dans `nachtraege()` : onze libellés purs, seize gabarits à
   marques, et les quatre intitulés du Postfach en `en`, `tr`, `pl`, `ro` (le
   français est déjà posé l.2321-2325, on ne le double pas).

**Pourquoi dans `src/i18n.js` et pas dans `src/i18n.auto.js`.** La règle de la
maison (`i18n.js:3062`) envoie dans `i18n.auto.js` « toute chaîne d'interface »
parce que le banc `i18n.coverage` l'y exige. Ce banc lit les **littéraux**
`tt("…")` des fichiers `.jsx` : aucune de ces clefs n'en est un — elles
naissent dans `entscheidung.js`, `tankgeld.js` et `effizienz.js` et arrivent à
l'écran par une variable. Le banc ne les demande donc nulle part. Les poser
ici leur donne en plus d'être vraies **sans attendre le morceau tardif**
(`nachtraege()` tourne au chargement, et de nouveau après la fusion), et
laisse `i18n.auto.js` **intact** — ce fichier est cité par ligne par
`HERITAGE-LAUF-4.json` (`:5575`, `:8199`, `:8221`, `:11503`, `:35367`,
`:62455`), et la première session, qui y insérait 45 lignes, aurait décalé
quatre de ces six citations.

**Les deux composants** : l'appel au traducteur aux dix endroits ci-dessus.
**Aucune ligne ajoutée ni retirée** — `UnterkunftEntscheidung.jsx` reste à
1411 lignes, `FuhrparkBereich.jsx` à 2318 : remplacer, jamais insérer, dans
des fichiers que `ANCRES-TRACEUR-K12.json` cite par numéro de ligne.

La fiche de recherche se traduit **là où elle est composée** (`…:744`) et non
au moment d'être peinte, pour que le texte lu et le texte copié soient le même.

## Les tests

**Deux bancs, parce que la moitié d'une preuve en vaut zéro.**

* `src/modules/unterkunft/__tests__/sim5-x16-lang-die-worte-ohne-eintrag.test.js`
  (13 mesures) — la maison **possède** le mot dans les cinq langues. Écrit par
  la première session, relu et conservé tel quel : il dit vrai.
* `src/modules/unterkunft/__tests__/sim5-x16-lang-der-schirm-fragt-den-uebersetzer.test.jsx`
  (9 mesures) — **neuf** : il rend vraiment l'écran en français et lit ce qui
  en sort. Le banc du dictionnaire serait vert avec un dictionnaire parfait
  que personne ne consulte ; celui-ci ne peut pas l'être.

| Sortie | Fichier |
|---|---|
| rouge (sources remises à `HEAD`) | `evidence/<abw>/fix/rouge.txt` — 2 fichiers, **21 échecs sur 22** |
| vert | `evidence/<abw>/fix/vert.txt` — **22 verts sur 22** |
| les trois bancs i18n de la maison | `evidence/ABW-X16-LANG-02/fix/vert-bancs-i18n-de-la-maison.txt` — 3 fichiers, 22 verts |
| voisins du domaine | `…/vert-voisins-unterkunft.txt` — 80 fichiers, 1092 verts ; `…/vert-voisins-fuhrpark.txt` — 51 fichiers, 595 verts |
| citations du LAUF 4 | `…/vert-lauf4-citations.txt` — `code-anker-register`, `heritage`, `ecran-ankren-code` : 33 verts |
| Gate Sweep | `…/gate-sweep.txt` — 4206 gruen, **0 rot**, le niveau du départ |

Aucune porte n'a été touchée : le correctif ne sort d'aucun composant.

## Les traductions dont je doute, et qui doivent être relues

Je ne parle ni le turc, ni le polonais, ni le roumain. Ce qui est posé reste
dans le ton du dictionnaire existant, mais trois points méritent l'œil de qui
tient la langue :

1. **l'ordre du nombre et de son unité** dans les gabarits turcs (« üst üste
   {0} gün », « tek yön {0} km », « günlerin {0} %'i ») ;
2. **« Budget gesamt: offen »**, rendu « non fixé » / « not set » /
   « belirlenmedi » / « nieustalony » / « nestabilit » : « offen » veut dire
   ici *pas encore fixé*, pas *en attente*, parce que la ligne voisine donne
   un plafond chiffré ;
3. **« Einsatz läuft seit {0} Tag(en) »** en polonais (« Misja trwa od {0}
   dni ») : le polonais décline le pluriel selon le nombre, et une marque
   unique ne peut pas le rendre. La phrase est juste pour 2, 3, 4 et au-delà
   de 5 ; elle est bancale pour 1.

## La dette nommée, qui n'est pas un écart

La porte `ttSatz` est maintenant posée aux dix endroits, mais le dictionnaire
ne porte que les gabarits **que l'écran a réellement montrés** plus leurs
frères immédiats du même producteur. Les phrases que la mesure n'a pas vues
(par exemple `tankgeld.js:362`, la variante « als Mitfahrer », et
`verbund.js:216`) ressortent donc **telles quelles**, en allemand — jamais
cassées, jamais à moitié traduites. Elles se paient le jour où un écran les
montre. Je ne les ai pas inventées d'avance : « chercher des défauts avant que
l'écran en ait montré un, c'est remplir la campagne de suspicions que personne
n'a vues » (CONSIGNES §0).

## Ce que ce correctif ne prouve pas

`renderToStaticMarkup` ne pose aucun pixel. **La relecture à l'écran reste due
à la ligne de mesure S5**, qui seule ferme l'étape. Aucun déploiement : la
coordination pose.
