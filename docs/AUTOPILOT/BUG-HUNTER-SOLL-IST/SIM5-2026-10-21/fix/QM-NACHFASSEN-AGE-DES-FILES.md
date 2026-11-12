# CONCEPT — le QM voit l'âge des deux files, et peut POINTER

**Ligne** O6 · **branche** `sim5/korrektur-o6` · **22.10.2026**
**État : CONCEPT. Aucune ligne de code écrite, aucun rouge encore posé.**

---

## 1. Le Soll, vérifié au texte primaire

`CONSIGNES-SIM5.md:278`, branche `origin/sim5/kampagne`, **22.10 à 21 h 05 (heure
réelle)** — réponse de le propriétaire à ma question (1), ses mots :

> « nn il ne decident rien mais il dois lire pour pouvoir voir ce qui n a pas ete
> vite repondu et pointer cela pour que ca soit rapidemnt fait »

Ma lecture seule est **confirmée juste et reste**. Elle gagne un but, à construire
dans le même lot :

- **(a)** dans les deux files vues par le QM, l'**ÂGE** de chaque demande ouverte
  est visible, et celles qui attendent depuis trop longtemps sont **MARQUÉES** ;
- **(b)** un geste QM **« Nachfassen »** (pointer) sur une demande ouverte : il
  **notifie** le profil qui doit décider, s'inscrit au **Verlauf** avec l'auteur et
  l'heure, et **ne change pas** l'état de la demande.

Toute autre écriture du QM sur ces files reste **refusée avec motif**.

Ma question (2) est également close, et dans le même §0 bis — `CONSIGNES-SIM5.md:278`
(21 h 40) : « *Ceci RÉPOND à la question 2 d'O6 : l'Einsatzleiter GARDE son droit
d'écriture sur Unterkunft (il décide depuis le plan)* ». Ma décision de ne **rien
retirer** était donc la bonne, et pour une raison que je n'avais pas : il décide le
logement depuis le Wochenplan.

---

## 2. CE QUI EXISTE DÉJÀ — et que je réemploie au lieu de le refaire

C'est le cœur de ce concept. **Quatre mécanismes de la maison couvrent déjà des
morceaux de cette demande.** En poser un cinquième à côté serait exactement ce que
la doctrine n°326 interdit : « une seule autorité de mot pour un seul fait ».

| mécanisme | où | ce qu'il m'apporte |
|---|---|---|
| **`antragOffen` / `ANTRAG_ERLEDIGT`** | `antraege/logic.js:102-113` | **l'autorité unique** d'« ouvert » pour les Anträge |
| **`MAHN_STUFEN`** | `kraftstoff/logic.js:720-727` | le **patron** d'une échelle d'âge : table nommée `{tage, prioritaet, titel, text}`, dans la logique et non dans l'écran |
| **le Nachfassen d'Unterkunft** | `unterkunft/logic.js:300-345` | la **doctrine du geste** : « on alerte, on ne décide pas ; c'est une question » |
| **`berlinTag`** | `antraege/logic.js:140` | **un seul juge du temps** pour tout le module |

### Les cinq leçons que ces mécanismes ont déjà payées

1. **« Ouvert » veut dire « quelqu'un doit encore agir », pas « pas encore décidé »**
   (n°69, 11.08). La maison **renverse** la définition : ce qui est CLOS se nomme,
   tout le reste est ouvert — « ainsi un état ajouté demain est OUVERT par défaut :
   il se voit, au lieu de disparaître ».
   **Cela me corrige** : j'avais proposé d'exclure `rueckfrage` et `kollege` du
   marquage. Les exclure aurait fabriqué une **seconde définition** d'« ouvert ».
   Je réemploie `antragOffen` tel quel — voir §4 pour ce que je fais du « qui
   attend-on ».
2. **L'échéance se compte depuis le DERNIER REGARD**, pas depuis la naissance
   (`nachgefasstAm` sinon `von`, `unterkunft/logic.js:316-319`) : sans cela « une
   relance confirmée le lundi resonnerait le lundi suivant à l'identique, puis
   toutes les lectures d'écran, et on aurait construit une cloche qu'on apprend à
   ne plus lire ». **Donc un Nachfassen du QM doit RÉARMER l'horloge.**
3. **L'identité d'une cloche ne porte JAMAIS le compte qui change** (n°453,
   `kraftstoff/logic.js:730-740`). Un texte qui dit « depuis 3 jours » sous un
   identifiant stable fait répondre « changé » à `meldungUnveraendert`, et toute la
   liste `state:notifv2` est réécrite chaque matin avec un `created_at` neuf. L'id
   porte **l'étage**, pas le nombre de jours.
4. **En jours, jamais en millisecondes** (leçon S49) : au changement d'heure
   d'octobre « une semaine ... en dure 169, et le "lundi" proposé retombait le
   DIMANCHE 23 h » — `dates.js:562`. `setDate(+n)` traverse le 25.10 ;
   `86400000 × 7` donne un dimanche pour un lundi.

   > **Au passage, une citation périmée dans le code de la maison.** Le commentaire
   > qui m'a mis sur la piste — `unterkunft/logic.js:320` — cite cette leçon à
   > « `dates.js` (l.235) ». Elle est à la **l. 562** ; la l. 235 parle de la date
   > de Fahrgemeinschaft. Le fichier a bougé sous la citation. Rien d'urgent, mais
   > c'est exactement ce que le lecteur d'ancres LAUF-4 attrape : je le signale
   > plutôt que de recopier l'erreur.
5. **Le temps est celui de Berlin, nommé une fois** (`BERLIN_TZ`). La maison a payé
   cette leçon cher : un accord du 16 août à 00 h 30 devenait dû le **15** août,
   aussitôt en retard, et l'argent coupé sur la paie d'août.

---

## 3. UN PIÈGE À NE PAS AGGRAVER : la maison porte DEUX Werktag

Le seuil proposé est « 48 h **ouvrées** ». Or :

- `arbzg.js:448` — `if (d.getDay() !== 0) werktage += 1;` → **Werktag = tout jour
  sauf le dimanche** (le samedi compte ; c'est le Werktag légal allemand) ;
- `aenderungUebertragen.js:299` — `if (wahl === "werktage" && d > 4) continue;` →
  indices lundi-origine, donc **samedi ET dimanche exclus**.

**Deux définitions, deux endroits.** Je n'en écrirai pas une troisième. Je réemploie
celle d'`arbzg.js` — c'est le module du temps de travail de la maison, donc son
autorité — et je **nomme l'écart** ici pour qu'il soit arbitré plutôt que subi.
**À trancher** : « 48 h ouvrées » compte-t-il le samedi ? Avec `arbzg`, oui.

---

## 4. POURQUOI UNE ÉCHELLE À PART N'EST PAS UNE SECONDE AUTORITÉ

`MAHN_STUFEN` escalade déjà à **3 / 7 / 14 jours**. Le seuil proposé pour le QM est
**48 h ouvrées**. Trois échelles pour « une demande traîne » ? Non — et la
distinction est la clé de ce concept :

> `MAHN_STUFEN` **relance le Mitarbeiter** parce qu'il manque un Beleg.
> Le marquage du QM mesure **le temps de réponse de la MAISON**.

Ce sont **deux faits différents**, avec deux débiteurs différents. Une table nommée
à part est donc correcte, et non redondante — ce qui serait fautif, c'est de
recopier le *patron* au lieu de le réemployer. Je réemploie donc la **forme**
`MAHN_STUFEN` (table exportée, dans la logique, étage dans l'identité de la cloche)
pour une table propre à la réponse de la maison.

**Et c'est ce même raisonnement qui règle « qui attend-on ».** `antragOffen` dit si
quelqu'un doit agir ; il ne dit pas **qui**. Or le QM pointe pour que « ce soit
rapidement fait » :

- `beantragt`, `pruefung` → **la maison** est en retard. Marqué, et le Nachfassen va
  au décideur.
- `rueckfrage`, `kollege` → on attend **le Mitarbeiter ou un collègue**. La demande
  est **ouverte** (donc son âge se voit, je ne touche pas à `antragOffen`), mais la
  marquer « la maison tarde » **reprocherait à la maison le retard d'un autre**.
- `genehmigt` d'un Tausch ou d'un Vorschuss → ouvert, et c'est **l'Einsatzleitung ou
  le Lohn** qui doit encore agir (n°69 le dit mot pour mot).

Donc : **l'âge pour tout ce qui est ouvert ; le marquage et le Nachfassen nomment
celui qu'on attend.** Un seul mot pour un seul fait, et personne n'est accusé du
retard d'un autre.

---

## 5. QUI DÉCIDE VRAIMENT — mesuré au code, pas supposé

On m'a indiqué « Verwaltung/Disposition » pour l'Urlaub. **Le code dit autre chose** —
`App.jsx:13202-13206`, `darfEntscheiden` dans `function Antraege` :

| type | qui décide |
|---|---|
| `krank` | einsatzleiter, chefin, teamleiter, master |
| `urlaub` | chefin, teamleiter, master, **lohn** |
| autres | chefin, teamleiter, master |

**La Verwaltung n'y est pas**, bien qu'elle **écrive** le domaine `antraege`. Écrire
un domaine et décider une demande sont deux choses — et c'est précisément la
distinction de ce lot.

Pour les **Tankanfragen**, le module Kraftstoff n'a **aucune** liste de rôles en dur :
ses décideurs sont exactement les porteurs du domaine d'écriture `kraftstoff` =
`[master, chefin, kraftstoff]`. C'est plus propre, et c'est ce que le Nachfassen
notifiera.

**« Ouvert » côté Tankanfrage** : `KRAFTSTOFF_STATUS` (`kraftstoff/logic.js:232`) n'a
pas d'autorité `offen`. La maison ne doit une réponse qu'en **`eingereicht`**. Il faut
donc **créer cette autorité, une seule fois**, sur le modèle d'`ANTRAG_ERLEDIGT` : on
nomme ce qui est CLOS, le reste est ouvert.

---

## 6. La porte (b) — une écriture neuve, étroite

Le Nachfassen est la **seule** écriture que le QM gagne. Elle doit :

- passer par **`torWache`**, donc par un domaine de `SCHREIB_BEREICHE` — jamais une
  seconde liste de rôles ;
- **s'inscrire au Verlauf** avec l'auteur et l'heure ;
- **ne pas changer l'état** de la demande (doctrine d'Unterkunft : une question, pas
  une décision) ;
- **réarmer l'horloge** (leçon 2), sinon la marque resonne à l'identique ;
- laisser **tout autre geste du QM refusé avec motif** — ce que mon banc des trois
  droits mesure déjà (clauses ⑤ et ⑥) et qui doit **rester vert** ;
- laisser le **Gate Sweep** à 0 rot : une porte neuve se déclare.

---

## 7. Le train, et ce qui m'est interdit

| volet | où il vit | train |
|---|---|---|
| l'âge, les étages, l'autorité « ouvert », la porte Nachfassen, le Verlauf | module / lib | **train 2** |
| l'affichage du marquage sur la file **Urlaub** | **`function Antraege` est DÉFINIE dans `App.jsx:13197`** | **train 3 — O1** |
| l'affichage sur la file **Tank** | déjà **bloqué** par `App.jsx:15020` (`kann` exclut le QM) | **train 3 — O1** |

**Les deux affichages sont donc hors de ma main.** Je construis la logique, mesurable
sans monter d'écran — ce que `MAHN_STUFEN` dit explicitement être la bonne place
d'une règle de relance — et les deux volets d'écran partent à O1 par `ROUTAGE.jsonl`.

---

## 7 bis. CE QUI EST CONSTRUIT — volet (a) puis volet (b)

### Volet (a) — l'âge · `src/lib/antwortzeit.js` (222 l.), banc 12/12

Rouge d'abord **mesuré** : le blanc à construire (portes présentes et muettes) a
été posé **avant** le banc, pour que le rouge soit mesuré et non un « module
introuvable » — qui n'est pas un rouge mais une absence de test. **9 rouges / 3
verts**, puis 12/12. Les trois verts étaient déjà vrais, dont l'autorité
`antragOffen` **intouchée**. Voisins : 383 fichiers, 5258 tests, 0 rouge.

**La leçon S49 m'a mordu, et mes propres clauses l'ont attrapée.** Je calculais
minuit d'un jour avec le décalage de son **midi**. Le 25.10.2026, Berlin change
d'heure *dans* la journée : minuit y est en +02, midi en +01. Minuit tombait une
heure trop tard, et cette heure volée atterrissait dans le **samedi**, qui est un
Werktag. Mesuré : 25 h au lieu de 24, 145 au lieu de 144. On ne calcule plus le
décalage : on essaie les deux et on garde l'instant qui se relit « ce jour-là,
00:00 » dans le fuseau nommé. **Les clauses ④ et ⑤ existaient avant la faute.**

### Volet (b) — le geste · le domaine, la logique pure, le magasin gardé

| pièce | où | note |
|---|---|---|
| le domaine d'écriture | `roles.js:1608` | **neutre en lignes** — `SCHREIB_BEREICHE` finit l. 1752 et **cinq** citations LAUF-4 vivent après (1763 → 1890) ; deux domaines sur une ligne, à dessein |
| le nom du domaine | `audit/rechte.js` · `QM_BEREICH` | là où la maison nomme ses domaines, **sans aucune liste de profils** |
| la logique pure | `audit/nachfassen.js` (100 l.) | mesurable sans monter d'écran — la maison l'exige : « aucun banc ne peut monter ce composant » |
| le magasin gardé | `audit/nachfassenRepository.js` (127 l.) | `state:nachfassen`, `torWache`, Verlauf |

**Pourquoi un magasin à part, et non un champ dans la demande.** Écrire
`nachgefasstAm` *dans* un Antrag, c'est écrire dans `state:antraege`, dont la
porte est fermée au QM — et l'ouvrir pour un seul champ lui donnerait la file
entière. La relance est donc un **fait à elle**, avec son magasin et son domaine :
n°326 joue dans les deux sens. `antwortLage` prend `nachgefasstAm` en **entrée** ;
c'est l'appelant qui joint, et rien ne se recopie.

---

## 7 ter. LE GATE SWEEP M'A APPRIS DEUX CHOSES — trois rouges, nommés et corrigés

Ma première version du magasin a fait **3 rot** d'un coup. Je les écris, parce
qu'ils disent tous les deux quelque chose de vrai sur mon code.

**① DOUBLE CLICK + IDEMPOTENCE : mon geste EMPILAIT.** J'écrivais
`[...eintraege, eintrag]` avec un identifiant pourtant **stable**
(`nachfassId`). Le critère de la maison est plus fin que le mien, et il a
raison : « une identité FABRIQUÉE au moment d'écrire est l'inverse d'une
adresse » — et un identifiant stable ne sert à rien si l'écriture n'est pas
**adressée**. Un double clic créait donc **deux relances**.

Et le modèle juste était déjà là, dans ma propre API : seul le **dernier** regard
compte — c'est tout l'objet de `letzterRegard`. Le magasin tient donc une **case
par demande**, adressée par `nachfassId` ; l'historique vit au **Verlauf**, qui
est fait pour ça. Un second clic au même instant est **reconnu et rendu sans rien
écrire** (`wiederholung: true`), et la garde teste un **champ** du regard relu, non
son absence — « une absence ne stoppe jamais un rejeu », dit la maison, et c'est
exact.

**② WRONG ACTOR : ma garde était INVISIBLE au balayage.** J'avais écrit
`wache: torWache(QM_BEREICH.nachfassen)` — plus propre à l'œil. Or le lecteur du
Gate Sweep cherche `wache: torWache("…"` avec une **chaîne entre guillemets**
(`gate-sweep.mjs:654`). La porte ressortait « aucune vérification de droit avant
l'écriture » **alors que la garde était bien là**. C'est un piège qu'une autre
ligne peut rencontrer, donc je le nomme : **au point de garde, le domaine s'écrit
en littéral** (c'est la pratique de la maison — `notation/repository.js:1127`), et
une clause du banc vérifie que ce littéral et `QM_BEREICH.nachfassen` ne divergent
pas.

**Après correction : 677 portes, 4213 gruen, 0 rot, `ohneTor` 68** (+4 portes,
celles de ce magasin ; `ohneTor` inchangé).

---

## 7 quater. TROIS DE MES PROPRES CLAUSES PASSAIENT À VIDE

Les sondes de mutation les ont trouvées, et c'est pour cela qu'on les passe. Je
les écris toutes les trois.

| clause | pourquoi elle ne prouvait rien | ce qu'elle mesure maintenant |
|---|---|---|
| « le QM ne se relance pas lui-même » | **aucun** des deux domaines ne contient `qm` : l'assertion passait quoi qu'il arrive. Une sonde retirant le filtre laissait tout vert | le prédicat `ohneQm` est **exporté** et éprouvé sur une liste qui porte vraiment le QM (`dokumentation`) |
| « pas de destinataire → pas de cloche » | aucun cas ne l'exerçait ; une sonde rendant un objet au lieu de `null` laissait tout vert | une file inconnue avec un `refId` valide : la cloche ne part pas |
| « le Verlauf porte sa ligne » | `log.length > 0` — or le magasin du Verlauf **n'est pas vidé entre les clauses**, et une autre clause du même fichier y écrit. **Isolée**, la clause tombait bien ; dans le passage complet, non | la ligne est nommée par **son instant**, qui n'appartient qu'à cette clause — et la sonde mord désormais dans le passage complet |

La troisième est la plus instructive : **une assertion dont le verdict dépend de
ce qui a tourné avant ne prouve rien.** Elle ressemblait à un test et n'en était
pas un.

**ET JE DOIS DIRE CECI : les clauses ⑨ à ⑫ du volet (b) n'ont jamais été
rouges.** Je les ai écrites après le magasin, dans le même geste. Le rouge de (b)
a bien été capturé (3/5) mais sur la **logique pure**, pas sur le magasin. Les
quatre sondes de mutation valent ici davantage qu'un rouge rétrospectif que
j'aurais pu fabriquer — mais ce n'est pas l'ordre que le §9 demande, et je ne le
présente pas comme tel.

---

## 7 sexies. LA MATRICE DE LA MAISON M'A CORRIGÉ DEUX FOIS DE PLUS

Le domaine neuf a fait **cinq rouges** chez les voisins. Deux d'entre eux ne sont
pas de la comptabilité : ce sont des règles, et elles m'ont fait réduire le droit.

### ① « Nul ne peut ÉCRIRE un domaine sans en VOIR l'écran » (n°155, à l'envers)

`agenten-axe-r06-…-die-matrix.test.js:110` tient une carte `TUER` : **chaque
domaine, avec les écrans depuis lesquels son écriture a lieu** — et vérifie que
tout porteur du droit voit au moins l'un d'eux. Mon domaine n'y figurait pas.

Le Nachfassen n'a **pas d'écran à lui** : il se fait *sur* les deux files que le QM
lit. Son entrée est donc `nachfassen: ["antr", "abwesenheiten", "fuel"]`, et les
trois porteurs voient bien les trois écrans (mesuré).

### ② LE DROIT QUE J'AVAIS DONNÉ ÉTAIT TROP LARGE — et c'est une borne de la maison qui l'a dit

J'avais écrit `standard: ["master", "chefin", "teamleiter", "qm"]`, **par analogie**
avec `qm_freigabe`. La clause (83) du même banc garde une borne : le **troisième**
profil le mieux doté doit rester loin derrière les deux qui écrivent partout. Le
teamleiter y passait de 32 à **33**, et la borne absolue tombait.

J'aurais pu relever la borne — le fichier montre que la maison l'a déjà fait, « la
borne suit le don ». **Mais la borne avait raison et mon analogie avait tort :
l'ordre de le propriétaire nomme LE QM.** Le bon patron n'était pas `qm_freigabe` mais
celui de l'**Audit-Mappe** — `[master, chefin, qm]` — l'autre outil que le propriétaire a
donné au QM. Le droit est donc réduit à trois profils, la borne ne bouge pas, et
**il y avait un rouge de moins à corriger chez les autres**.

C'est, au mot près, la règle que ce banc énonce lui-même pour les domaines du
17.09 : « une MESURE, pas un arbitrage ». Je l'avais enfreinte sans le voir.

> **Pourquoi je ne mesure PAS ici « exactement ceux qui ouvrent l'écran ».** Cette
> règle du 04.09 servait à *régulariser des écritures de fait* : un domaine naissait
> pour nommer un droit que du code exerçait déjà en dur. `nachfassen` est
> l'inverse — un droit **neuf**, que le propriétaire donne à un profil nommé. Appliquer la
> mesure donnerait **dix** profils (tous ceux qui voient une des deux files) et
> inventerait neuf droits que personne n'a demandés.

### Les trois autres rouges étaient des inventaires, mis à jour

| banc | ce qui était figé | mise à jour |
|---|---|---|
| `…die-matrix` l.580 | `BEREICHE.length === 50` | 51 |
| `…die-matrix` l.674-676 | master et chefin écrivent 50 domaines | 51 — ce sont toujours les deux mêmes |
| `agenten-bauB-lohn-bereiche` l.254 | une **somme datée**, un terme par domaine neuf | `+ 1`, avec sa ligne de date |
| mon témoin ⑪ (lot des trois droits) | le QM écrivait 14 domaines | 15 — les quatorze d'avant sont tous là |

Tous **neutres en lignes** : `…die-matrix` est cité l. 153, 267, 521 et 600 ;
`agenten-bauB-lohn-bereiche` l. 232. Relus : 0 écart.

---

## 7 septies. CINQ LANGUES — les quatre phrases de la relance

La maison traduit **par phrase**, l'allemand étant la source *et* le repli
(`i18n.js:3630`) : une phrase absente du dictionnaire ressort en allemand **sans
bruit**, donc sans rien casser et sans rien signaler. C'est exactement ce qu'il
faut mesurer plutôt que supposer.

Les quatre phrases (le titre par défaut, le texte, et les deux titres d'étage) sont
entrées dans `fr`, `en`, `tr`, `pl`, `ro` — **sur la ligne d'ouverture de chaque
bloc**, donc neutre en lignes : `src/i18n.js` porte six citations LAUF-4 (2233 à
2869), toutes relues, 0 écart. Le fichier reste à 3650 lignes.

La clause ⑬ mesure **qu'elles sont traduites**, jamais leur libellé — épingler les
mots ferait rougir ce banc à la première relecture d'un traducteur — et vérifie que
l'allemand, lui, n'est pas traduit (il est la source).

> **Une réserve que je dois poser.** Je réponds du français et de l'anglais. Le
> turc, le polonais et le roumain sont plausibles et suivent le registre du
> dictionnaire existant, mais ils méritent l'œil de quelqu'un qui les parle. La
> clause ne tombera pas si on les réécrit : elle ne mesure pas les mots.

---

## 7 quinquies. UNE DETTE ROUTÉE À O1 — `darfEntscheiden` est enfermé dans App.jsx

Le Nachfassen doit notifier « le profil qui doit décider ». L'autorité qui tranche
cela est `darfEntscheiden` (`App.jsx:13202-13206`) — **dans une fonction de
composant**, donc hors de tout import. La recopier ici en ferait une **seconde
liste de rôles**.

Je demande donc les destinataires à la **matrice**
(`SCHREIB_BEREICHE["antraege"].standard`). C'est juste et n'invente rien, mais
c'est un **sur-ensemble** : la Verwaltung *écrit* le domaine `antraege` sans
*décider* un Antrag. La relance part donc à quelques profils de plus que
nécessaire — et je le dis plutôt que de le masquer.

**C'est la même dette que `monatsSperrSatz`**, que j'ai routée le 22.10 : une
autorité enfermée dans `App.jsx` force chaque module à la recopier ou à
l'approximer. Routée à O1 dans `ROUTAGE.jsonl`.

---

## 8. Ce que je demande avant de coder

Rien ne me bloque : je code sur les lectures ci-dessus, en les énonçant. Deux points
méritent pourtant un mot de le propriétaire, parce qu'ils changent un chiffre et un comptage :

1. **« 48 h ouvrées » compte-t-il le samedi ?** Avec l'autorité `arbzg` de la maison,
   oui. C'est réglable, et c'est son seuil.
2. **Veut-il que le QM puisse pointer une demande qui attend le Mitarbeiter**
   (`rueckfrage`, `kollege`) ? Mon §4 dit non — on ne reproche pas à la maison le
   retard d'un autre — mais « pour que ça soit rapidement fait » pourrait aussi
   vouloir dire « relance l'homme ». Je pose **non** par défaut, en le nommant.
