# À RELAYER AU COORDINATEUR CLOUD — de la part d'O6

> **Pourquoi ce fichier existe.** Le canal `send_message` vers la session de
> coordination (`session_01CDZeM7WKAVjr3981bFWJjz`) refuse depuis cette session :
> `non-retryable (elevated_session_untrusted_device)` — « proof of a trusted
> device » manquante, rien n'est envoyé. Deux tentatives, à deux moments
> différents de la session. Je n'insiste plus : un refus non réessayable se
> signale, il ne se contourne pas. Le rapport est donc déposé ici, dans le
> dossier de campagne, là où la coordination lit déjà.

## LES TROIS DROITS DE WILFRID — LIVRÉS · **TRAIN 2**

**sha `09f59bc96`** sur `sim5/korrektur-o6` (`903776dbc..09f59bc96`), plus le
commit de suite portant le cas témoin demandé.

**TRAIN 2 : `roles.js` seul suffit.** `App.jsx` ne bouge pas, aucune porte
`torWache` ne bouge, aucune seconde liste. Les tables de menu d'`App.jsx`
(l. 3479 s.) sont **globales** et filtrées par `ansichtenVon` (`App.jsx:3813`) ;
`fuel`, `antr`, `abwesenheiten`, `stamm` et `unterkunft` y figurent déjà.

## Deux corrections de fond, à relayer

**① La consigne me dirigeait vers les portes `torWache`. La maison dit le
contraire**, et elle l'écrit dans le fichier de la garde — `src/lib/torwache.js:92-96` :
« une LECTURE ne se refuse pas : le droit de regarder vit dans les vues
(`DISPO_ALLOW`), pas dans la matrice d'écriture, et un refus posé ici viderait
des écrans entiers ». Pour un droit de lecture, **l'immobilité des portes est
précisément ce qui tient l'écriture fermée** ; y toucher aurait donné
l'écriture, que Wilfrid n'a pas donnée.

**② Deux des quatre droits existaient déjà** : le QM avait `fuel`, l'Einsatzleiter
avait `unterkunft`. Les écarts réels étaient **deux**, pas quatre.

## Le correctif et sa preuve

Deux lignes, **neutres en lignes** (`roles.js` 1901 → 1901) : l. 279
`DISPO_ALLOW.einsatzleiter += "stamm"` ; l. 551 `DISPO_ALLOW.qm += "antr","abwesenheiten"`,
en **fin** de liste (n°156). Motifs en commentaire de fin de ligne — `roles.js`
porte **53 citations** LAUF-4 jusqu'à la l. 1890. Les 44 citations à ligne unique
relues une à une contre HEAD : **0 écart**. `git diff -U0` ne montre que
`@@ -279 +279 @@` et `@@ -551 +551 @@`.

- **Rouge d'abord**, banc unique des trois droits : **2 rouges / 8 verts** sur HEAD
  intouché → **11/11**. Les clauses d'écriture ⑤ ⑥ sont **vertes avant** : la
  fermeture de l'écriture est préexistante.
- **Cas témoin ⑪**, mesuré par **arbre de travail détaché sur `HEAD~1`** (et non en
  recopiant l'état courant) : 24 domaines d'écriture de l'Einsatzleiter et 14 du QM
  **identiques** ; `antr` 6→7 (`qm` seul), `abwesenheiten` 8→9 (`qm` seul), `stamm`
  4→5 (`einsatzleiter` seul) ; **aucun perdu, aucun autre profil changé**.
- **Voisins** : 748 fichiers, 9749 tests, **0 rouge**. **Gate Sweep identique** à la
  référence (673 portes, 4206 gruen, **0 rot**, ohneTor 68). LAUF-4 : 236 citations,
  0 faute de schéma.

## Trois bancs voisins figeaient l'ANCIENNE matrice — mis à jour

Vérifiés **verts avant** mon correctif (`roles.js` ramené à HEAD, 66/66) : ces
rouges sont bien les miens, et aucun n'était un défaut. Intention préservée,
mordance re-prouvée. `qm1-das-fuenfzehnte-profil`,
`agenten-bau7-die-matrix-gewinnt-zwei-bereiche`,
`agenten-szenario-s35-die-tuer-des-plans-sagt-warum`.

**Le cas s35 est à lire : il aurait pu être un vrai défaut.** Le régime des droits
se règle *dans* l'écran Stammdaten — donner cet écran pouvait ouvrir le réglage
des droits de toute la maison. **Mesuré : non.** Seul le volet « écran » tombe ;
le volet **réseau** reste vert (`darfDokumentRegel("einsatzleiter")` → `false` ;
`dokumentRegelSetzen` rejette `/Keine Berechtigung/` sans rien écrire au Verlauf).
C'est la **prémisse** du banc que Wilfrid a changée, pas la règle.

## DEUX QUESTIONS POUR WILFRID — non tranchées, c'est sa réserve

1. **L'écriture pour le QM.** `ANFORDERUNGEN-WORTLAUT.md` ne nomme **aucun** geste
   d'écriture QM sur les deux files. Lecture seule posée. **« lire » et « décider »
   sont deux droits** : s'il voulait que le QM décide un Urlaub ou valide un
   Tankbeleg, il faut qu'il le dise.
2. **Un droit déjà plus large que le mot.** Il a dit « voir les unterkunft », mais
   l'Einsatzleiter y **écrit** depuis le 08.08. **Rien retiré** : retirer n'est pas
   donner, et personne ne m'a demandé de restreindre. « Voir » valait-il
   restriction, ou confirmation ?

## Routage vers O1

`App.jsx:4376` câble le badge **et** le Leitstand des Tankanfragen sur
`[master, chefin, kraftstoff]`. Le QM ouvre l'écran mais **son compteur vivant ne
s'allume pas**. **Préexistant** à ce lot (il avait déjà `fuel`), et `App.jsx` m'est
interdit. Routé comme **question**, pas comme défaut certain : le Leitstand peut
être volontairement réservé au profil propriétaire.

## Ce que je signale sur mon propre travail

- **Deux de mes sondes de mutation ont menti** dans ce seul lot : des mutations
  *no-op* (un libellé inventé, une cible inexistante) laissaient le banc vert et ne
  prouvaient **rien**. Refaites avec assertion d'applicabilité, les clauses tombent.
- **J'avais écrit une affirmation fausse dans le fix** : « `roles.js`, module feuille,
  aucun import ». Il importe `emLow` de `./format.js` (l. 1 ; un BOM avait fait rater
  mon `grep "^import"`). Corrigé.
- **J'ai remplacé une de mes propres clauses** : la ⑨ épinglait une chaîne littérale
  d'`App.jsx` — la fragilité que j'avais moi-même diagnostiquée au lot R08/A15. Elle
  mesure maintenant la **règle** (extraction de `darfEntscheiden` par sa tête : 246
  caractères, les trois listes, aucun `qm`), tolérante à un réordonnancement légitime.

## La file d'après

Les **quatre règles Kraftstoff** (ZWEITBELEG, FREIGABE, TREFFPUNKT, DOPPELBELEG) sont
enregistrées dans `etat/O6.json` (clé `file_apres_les_trois_droits`) avec la consigne
reçue : **ne pas commencer avant la preuve à l'écran de la ligne Kraftstoff (00 h 00)**,
et le **critère du DOPPELBELEG à écrire dans le concept du fix AVANT de coder**.
**Non commencé.**

Fix complet : `fix/TROIS-DROITS-WILFRID.md`


---

# AJOUT — DEUX CHOSES À CORRIGER DANS CE QUE JE T'AI DIT

## ① « Train 2 pour les trois droits » était FAUX pour le volet Tank

En instruisant le lot suivant j'ai lu `KraftstoffFuelView` (`App.jsx:15018`) :

```js
const kann = ["master","chefin","kraftstoff"].includes(drole||"");   // l.15020
const lt   = useLeitstand({ enabled: kann });                        // l.15024
if (!kann) return <KraftstoffView {...props}/>;                      // l.15052
```

Le QM a bien la vue `fuel` et l'entrée paraît au menu — ma clause ① le mesure
juste. **Mais `kann` est faux pour lui** : le Leitstand qui porte la file des
Tankanfragen n'est **même pas chargé**, et l'écran lui rend `KraftstoffView`, qui
n'est pas la file. **Le QM atteint un écran, pas sa file.** L'ordre de 23 h 20
n'est donc **pas satisfait** par la matrice seule.

| volet | train |
|---|---|
| QM → Urlaub, Einsatzleiter → Stammdaten, → Unterkunft | **train 2** (confirmé) |
| **QM → Tankanfragen** | **train 3 — App.jsx:15020, O1** |

**Et mon routage était trop petit** : j'avais routé `App.jsx:4376` comme une
*question sur un badge*. Ce n'est pas le compteur qui manque, c'est la **file**.
L'entrée de `ROUTAGE.jsonl` est corrigée : plus une question, un **bloquant**.
Proposition à O1 (non codée) : `kann` mélange « qui peut AGIR » et « qui peut
VOIR » ; séparer un `siehtLeitstand` (master, chefin, kraftstoff, **qm**) pour le
chargement et l'affichage, `kann` inchangé pour les gestes.

Ce constat n'est **pas** écrit en clause de banc à dessein : une assertion
épinglant l'absence du QM dans `kann` deviendrait rouge **le jour où O1 corrige**
— un piège sous les pieds d'une autre ligne.

## ② Pour le lot (a)+(b), le code contredit deux de tes indications

**Qui décide l'Urlaub.** Tu dis « Verwaltung/Disposition ». Le code dit autre
chose — `App.jsx:13202-13206`, `darfEntscheiden` dans `function Antraege` :
krank `[einsatzleiter, chefin, teamleiter, master]` · urlaub
`[chefin, teamleiter, master, lohn]` · sinon `[chefin, teamleiter, master]`.
**La Verwaltung n'y est pas**, bien qu'elle écrive le domaine `antraege`. Le
Nachfassen notifiera **ceux que le code nomme**. Pour les Tankanfragen, Kraftstoff
n'a aucune liste de rôles en dur : les décideurs sont les porteurs du domaine
d'écriture `kraftstoff` = `[master, chefin, kraftstoff]`.

**Le Nachfassen existe déjà dans la maison** — et il porte déjà la doctrine de
Wilfrid : `src/modules/unterkunft/logic.js:300-345`, « on alerte, on ne décide
pas ; c'est une question ». Je le **réemploie** au lieu d'en poser un second
(doctrine n°326). Trois leçons que j'en tire et que je porterai :
un **seuil nommé unique** ; l'échéance comptée **depuis le dernier regard**
(sinon la cloche resonne à l'identique et on apprend à ne plus la lire — donc un
Nachfassen du QM doit **réarmer** l'horloge) ; et le calcul **en jours, jamais en
millisecondes** (au changement d'heure une semaine dure 169 h).

**Une question à trancher avant de coder, et je ne la tranche pas seul.** Wilfrid
a dit « ce qui n'a pas été vite **répondu** ». Dans `antraege`, `rueckfrage` et
`kollege` attendent **le Mitarbeiter ou un collègue**, pas la maison : une demande
en Rückfrage *a reçu* une réponse. Les marquer reprocherait à la maison le retard
d'un autre. Je propose de **ne marquer que `beantragt` et `pruefung`**, et de
l'écrire dans le concept. Dis-moi si Wilfrid veut l'inverse.

**Train pressenti pour (a)+(b)** : la logique (âge, seuil, porte Nachfassen,
torWache, Verlauf) en module/lib → **train 2** ; l'affichage du marquage sur la
file **Urlaub** exige `App.jsx` (`function Antraege` y est **définie**, l. 13197),
donc **train 3 / O1** pour ce volet. À confirmer avant de coder.
