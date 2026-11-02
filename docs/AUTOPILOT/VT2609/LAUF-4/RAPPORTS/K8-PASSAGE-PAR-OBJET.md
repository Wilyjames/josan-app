# K8 · le passage par objet, là où il est faux

Relevé, rien de corrigé dans l'app, aucun fichier d'un autre lot touché.
Aucune écriture sur une base, aucun navigateur, aucun déploiement.

**Tête mesurée : `03c479a29`** (lue par `git rev-parse`, pas reprise d'un
message). Périmètre : les 28 artefacts `BEWEIS-BANC-*.jsonl` de
`docs/AUTOPILOT/VT2609/LAUF-4/`, 6 783 lignes.

**Instrument posé au dépôt** : `scripts/v10/lauf4/banc/objet-exposition.mjs`.
Il se relance tel quel (`TZ=Europe/Berlin node scripts/v10/lauf4/banc/objet-exposition.mjs`),
et `--epreuve` rend son auto contrôle au lieu du compte rendu.

## I. La question posée, et ce que la lecture de la source y corrige

La question était : combien de lignes portent à la fois `aufruf.modus: "objet"`
et une porte dont `parameterNamen` échouerait, c'est à dire une porte sans
entrée dédiée dans `AUFRUFER` et dont au moins un paramètre n'est pas un nom
simple. Trois choses s'y corrigent, et la troisième change le chiffre d'un
facteur trente.

**1. « sans entrée dédiée dans `AUFRUFER` » ne trie rien.** `modus: "objet"`
(`aufrufer.mjs:1279`) est le dernier recours : il n'est atteint que si le geste
ne porte pas d'`aufruf` en liste, si `AUFRUFER[tor]` est vide, et si
`argumenteNachSignatur` (`:470`) a rendu `null`. Toute ligne « objet » est déjà
une porte sans adaptateur. Le critère est vrai de 3 261 lignes sur 3 261.

**2. « au moins un paramètre déstructuré » ne fait pas une faute.**
`argumenteNachSignatur` décline dès que `namen.length < 2`. Une porte qui prend
UN SEUL objet (`async eintragen({ maId, datum })`, la forme de la maison) tombe
donc en « objet » par construction, et lui passer un objet est exactement
juste. Elles sont **1 980**. Les compter exposées rendrait un chiffre énorme et
faux.

**3. La famille que ni la question ni mes deux premiers comptes ne voyaient.**
`chatRepository.senden` n'est pas la fonction du fichier : c'est l'enveloppe
que `mitWache` rend (`torwache.js:93`), `(...a) => wert.apply(repo, a)`, et le
chat en a une variante qui sérialise. Son unique paramètre est un RESTE, donc
`parameterNamen` rend `null` et l'arité lue vaut 1 : mon premier compte l'a
rangée dans « un seul objet, aucune exposition ». C'est l'inverse. **438 des
457 portes du corpus sont des enveloppes**, 19 seulement sont nues. L'arité
vraie est invisible depuis la fonction qu'on tient.

Et cette famille a DÉJÀ mordu la maison. `ergebnis.mjs:92-97` consigne trois
envois de chat du 26.11 comptés PASS alors que le fil restait muet, « l'appel
recevait un seul objet là où la porte prend `(konvId, msg)` ». Le correctif
posé alors lit `{ leer: true }` : il rattrape un symptôme d'une porte, pas la
famille.

**La porte citée en exemple est exposée, mais pas par le chemin annoncé.**
`chatRepository.dispoSenden` est une enveloppe ; sa déclaration vraie est
`chat/repository.js:784`, `dispoSenden(konvId, msg, { drole, schreibRechte,
nurLesen, empfaenger } = {})`, arité **3**. Ce n'est donc pas
`parameterNamen` sur la porte qui la dénonce, c'est la lecture de sa
déclaration au fichier.

## II. Ce que l'instrument décide, et pourquoi pas la forme syntaxique

Pour chaque porte, l'instrument lit la fonction brute (`tor.objekt[tor.methode]`,
comme `aufrufer.mjs:1273`, et non `tor.fn` qui est une enveloppe de plus).
Quand c'est une enveloppe, il lit la DÉCLARATION dans le fichier, par son nom,
sous les quatre formes de la maison. Puis chaque déclaration rend une décision.

| décision | ce que le passage par objet lui fait | lignes |
| --- | --- | --- |
| `EIN_OBJEKT` | un paramètre, et c'est un objet. Forme juste | 1 955 |
| `MEHRERE:n` | n ≥ 2 paramètres : l'objet entre dans le PREMIER, les autres restent vides | **1 231** |
| `OHNE` | aucun paramètre, l'objet est ignoré | 25 |
| `MEHRDEUTIG` | déclarations en désaccord : l'instrument ne tranche pas | 22 |
| `WEITERGABE` | toutes les déclarations ne font que transmettre : personne ne décide | 16 |
| `EIN_SKALAR` | un nom simple dont aucun corps ne lit de champ. Probablement exposé, NON vérifié | 12 |
| **TOTAL** | | **3 261** |

**Deux pièges évités, et chacun m'avait eu une fois.**

Un paramètre à nom simple n'est pas un scalaire. Mon deuxième compte rangeait
`fuhrparkRepository.kfzKostenSpeichern(k)` en exposée parce que `k` est un nom
simple. Lu au fichier (`fuhrpark/repository.js:665`), `k` est un OBJET :
`k && k.rolle`, `kfzKostenFehler(k)`. 27 lignes auraient été déclarées exposées
à tort. `parameterNamen` ne distingue pas `wocheLesen(tag)` de
`kfzKostenSpeichern(k)` : seul le CORPS le dit, et l'instrument regarde donc
s'il fait un accès de propriété à ce paramètre.

Un transitaire ne dit rien de la forme. `async kfzKostenSpeichern(args) {
return kv.kfzKostenSpeichern(args); }` (`:1482`) ne lit aucun champ et passe
son paramètre entier. Le prendre pour un scalaire faisait, dans mon troisième
compte, **924 lignes « indécidables » qui ne l'étaient pas**. Un transitaire
s'efface donc devant la déclaration qui décide, et quand toutes transmettent,
l'instrument le dit au lieu de choisir.

**L'épreuve de l'instrument.** Sur les portes NUES, je tiens la vérité (la
fonction elle même) ET la lecture par texte. Les confronter : **22 cas, 22
exacts, 0 faux, 0 indécis**. Vingt deux cas ne prouvent rien pour 438
enveloppes, et je ne le présente pas autrement : ce qui porte le chiffre, c'est
la vérification À LA MAIN de cinq portes, plus bas.

## III. La réponse en trois chiffres

### 1. Les lignes exposées, par corpus

**1 231 lignes, 193 portes, arités 2 à 5.**

| corpus | exposées | dont l'exposition peut mordre |
| --- | --- | --- |
| `kontrolle` | 983 | 839 |
| `deckung` | 102 | 17 |
| `v3` | 84 | 81 |
| `woche3` | 43 | 40 |
| `stoerung` | 18 | 18 |
| `regression` | 1 | 1 |
| **TOTAL** | **1 231** | **996** |

La deuxième colonne ôte **235 lignes** où le refus vient de la GARDE et non du
corps. `mitWache` (`torwache.js:78-82`) juge le droit DANS l'enveloppe, avant
d'appeler la porte : `wache(name)` ne regarde pas les arguments, il regarde le
rôle que l'enveloppe tient. Son refus (« Keine Berechtigung: Rolle „X“ darf im
Bereich „Y“ nicht schreiben ») tombe identique quelle que soit la forme de
l'appel. 223 de ces 235 sont PASS au banc, et le sont à bon droit : un essai de
droit refusé l'aurait été de toute façon. Les compter dans l'alarme la
gonflerait d'un cinquième.

Les portes les plus touchées : `verwaltungRepository.mitarbeiterEntfernt` (23,
arité 4), `dokumentAblage.archivieren` (21, arité 2),
`lohnExportRepository.hinterlegen` (18, arité 2),
`koordinationRepository.zielLoeschen`, `fuhrparkRepository.panneStatusSetzen`
et `notificationsRepository.markGelesen` (14 chacune, arité 2).

### 2. Les refus : 887, dont 652 fabriqués dans le corps

| | lignes | dont rouges au banc |
| --- | --- | --- |
| refus de la GARDE, l'appel n'a pas compté | 235 | 12 |
| refus DANS LE CORPS de la porte | **652** | **632** |

Les motifs des 652 se lisent comme une signature de l'appel, pas comme un
verdict de l'app :

| lignes | motif |
| --- | --- |
| 91 | `Dieses Dokument gibt es nicht · unbekanntes_dokument` |
| 66 | `Grund ist Pflicht` |
| 29 | `Belegung nicht gefunden.` |
| 22 | `Rolle fehlt, der Monatsabschluss wird immer unter einem Profil geführt` |
| 20 | `Ein Zeiger braucht ein Ziel: Art und Kennung. · ohne_ziel` |
| 18 | `Zuordnung nicht gefunden.` |
| 15 | `Ausgabe nicht gefunden` |
| 14 | `Zahlung nicht gefunden.` |
| 13 | `Keine Berechtigung: das AKTE-Register schreibt nur, wer projekte schreiben darf (ohne Rolle)` |

« Grund ist Pflicht » quand le `grund` est le paramètre 2, 3 ou 5. « Dieses
Dokument gibt es nicht » quand l'identifiant est le paramètre 1 et que le reste
est vide. « ohne Rolle » quand le rôle EST dans l'objet, au paramètre 1, où la
porte ne le lit pas : `aktenRepository.setzen(register, { drole, schreibRechte,
akteur, grund } = {})` (`projekte/repository.js:116`) attend la session au
SECOND paramètre, et c'est la forme de toute une famille de la maison.

Deux cas ne laissent aucun doute, parce que ce sont des `TypeError` levées par
la forme de l'appel : `(weeks || []).flatMap is not a function`
(`baustelleCascade.verwaisteBaustellendatenBereinigen(weeks = [], {...})`, 5
lignes) et `Cannot destructure property 'schreiben' of 'undefined'`
(`lohnsaetze.stammdatenSchreiben(sd, { schreiben, drole })`, dont le second
paramètre n'a même pas de valeur par défaut, 3 lignes).

Et dans 465 de ces lignes l'oracle attendait un refus : il en obtient un, donc
le verdict est le bon POUR UN MOTIF QUE LE BANC A ÉCRIT LUI MÊME. C'est la
forme la plus coûteuse : un lecteur voit « refus attendu, refus obtenu, mauvais
message » et va corriger le message de l'app. Le message de l'app est juste.

### 3. Les verts : 343, dont 168 PASS que personne n'a regardés

C'était la troisième demande, et c'est la plus grave : un objet fusionné peut
aussi faire PASSER une porte qui aurait dû refuser. **343 lignes exposées
finissent en « ok », 168 sont PASS au banc, et 17 n'ont AUCUN contrôle du
tout** (ni AUDIT, ni DOUBLE CLICK, ni GOOD ACTOR) : rien, dans la preuve, ne
regarde ce qui a été écrit.

Cinq portes lues à la main, et chacune donne une forme de dégât différente.

**`notificationsRepository.markGelesen(who, id)`** (`notifications/repository.js:199`,
14 lignes PASS). L'objet entre dans `who`, `id` reste vide. Le corps fait
`n.id === id && !n.gelesen_am` : aucune notification ne porte `undefined`, donc
**rien n'est marqué lu**, la fonction rend `undefined`, et `ergebnis.mjs:109`
lit `undefined` comme « ok ». Quatorze gestes de lecture de cloche comptent
PASS sans avoir rien lu.

**`verwaltungRepository.funktionenSetzen(maId, funktionen, akteur)`**
(`verwaltung/repository.js:2723`, 4 lignes PASS). L'objet entre dans `maId`,
qui est truthy donc la garde `if (!maId)` passe. `S.maFunktionen[maId]` donne
la clef **`"[object Object]"`**. `funktionen` est vide, donc `roh = []`, donc
aucun refus, et la porte écrit une liste de fonctions VIDE sous une clef née
d'un objet. Le geste voulait poser des fonctions ; il n'en pose aucune, et il
salit l'état. C'est la famille déjà consignée dans `aufrufer.mjs` sous
`plan:praesenz:[object Object]`.

**`projekteRepository.katalogSetzen(kunde, code, preis, akteur)`**
(`projekte/repository.js:422`, 4 lignes PASS). L'objet entre dans `kunde` ;
`clean(kunde)` rend quelque chose de non vide, sinon la porte aurait levé
« Kunde angeben ». Elle écrit donc une entrée de catalogue sous cette clef, avec
`code` et `preis` vides. Un prix au catalogue, posé sous un nom de client qui
n'existe pas, et vert.

**`wirtschaftRegelnRepository.setzen(patch, akteur)`**
(`statistik/entscheidungen.js:248`, 4 lignes PASS). L'objet entre dans `patch`.
Aucun seuil n'y figure, donc toutes les gardes `!= null` passent, et
`{ ...alt, ...p }` écrit les anciennes règles PLUS les quatre champs de session
que `mitSitzung` a ajoutés (`akteur`, `drole`, `rolle`, `schreibRechte`) dans
`WIRTSCHAFT_REGELN_KEY`. Le geste voulait changer un seuil : il n'en change
aucun, et il range la session dans les règles économiques de la maison.

**`darfEingeplantWerden(ma, schicht, kontext)`**
(`einsatzsteuerung/logic.js:418`, 1 ligne FAIL). L'inverse : l'objet entre dans
`ma`, `schicht` et `kontext` restent vides, donc l'effectif est introuvable et
le verrou du n°343 ne s'arme pas, par une décision écrite et juste (« entre
laisser passer parce qu'on ne sait pas et tout refuser parce qu'on ne sait pas,
le second casse l'écran de planification en entier »). L'oracle attendait
« Kein Mitarbeiter mit diesem Namen » et obtient « ok » : un ROUGE que l'appel
a fabriqué, sur une règle de l'app qui est correcte.

## IV. Le trou de l'instrument de preuve, et c'est le pire

**Aucune des 3 261 lignes « objet » ne garde l'objet qu'elle a passé.**

`spieler.mjs:284` écrit `aufruf = { modus, objekt: built.objekt || null, … }`,
et la branche « objet » d'`argumenteBauen` (`aufrufer.mjs:1279`) rend
`{ args, modus, aufgeloest }` SANS champ `objekt`. Donc `aufruf.objekt` est
`null` par construction, pour 3 261 lignes sur 3 261, plus les 11 lignes
`modus: "signature"`. Mesuré : 933 lignes gardent leur objet, et toutes sont
des `adaptateur`.

La preuve est donc aveugle exactement là où la question se pose. Pour écrire
ce rapport, j'ai dû relire les signatures dans le code d'aujourd'hui, et je ne
peux PAS dire, pour une ligne donnée, ce qui est réellement parti ce jour là.

**Je ne suis pas le premier à buter dessus, et par l'autre bout.**
`spieler.mjs:188-190` le consigne déjà : « JE N'AI PAS PU MESURER L'`eingabe`,
parce que la ligne de preuve ne la portait pas : elle garde `aufruf.objekt`, un
résumé que l'adaptateur choisit, pas l'entrée du geste. » Deux lots arrivent
donc au même trou depuis deux questions différentes.

**Et le remède n'est PAS de poser l'objet entier**, contrairement à ce que
j'allais écrire. Deux raisons, et la seconde est la plus forte. `objekt` est,
par conception, un RÉSUMÉ que l'adaptateur choisit (même note), et un test le
lit déjà comme tel (`banc-spielen.test.js:153`, `pose.aufruf.objekt.neueWoche`) ;
y verser la charge entière changerait le sens du champ. Surtout, les
`BEWEIS-BANC-*.jsonl` sont des artefacts POSÉS AU DÉPÔT, et l'objet fusionné
porte des noms de personnes : l'y écrire mettrait des données de personnel dans
un fichier versionné, ce que la maison refuse ailleurs.

Ce qu'il faut poser, c'est la FORME et non les valeurs : les NOMS DE CHAMPS de
l'objet passé et le nombre d'arguments réellement envoyés. C'est strictement ce
dont mon audit avait besoin, cela ne porte aucune donnée, et cela aurait rendu
tout ce rapport mesurable sans relire une seule signature.

## V. Ce que je NE dis pas

L'instrument nomme une EXPOSITION, pas un défaut. Une porte d'arité 4 appelée
avec un objet peut rendre le bon verdict si son premier paramètre est le seul
qui compte pour le chemin joué. « Exposé » veut dire « à regarder », pas
« faux ». Les cinq portes du III.3 sont lues à la main et jugées ; les 1 226
autres lignes sont des endroits où regarder, dans l'ordre que donne la
deuxième colonne du III.1.

Je ne dis pas non plus combien d'entre elles sont des défauts de l'APP. Les
quatre écritures du III.3 salissent l'état du BANC, pas celui de l'app : aucune
base n'a été touchée. Ce qu'elles abîment, c'est la valeur de la preuve.

Enfin, 38 lignes restent indécidables (22 déclarations en désaccord, 16
transitaires purs) et 12 sont « probablement scalaire, non vérifié ». Elles ne
sont dans aucun des trois chiffres, et elles sont comptées à part pour qu'on
sache qu'elles existent.
