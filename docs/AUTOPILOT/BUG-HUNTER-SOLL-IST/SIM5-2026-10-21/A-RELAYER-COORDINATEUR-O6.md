# À RELAYER AU COORDINATEUR CLOUD — de la part d'O6

> **Pourquoi ce fichier existe.** Le canal `send_message` vers la session de
> coordination (`session_01CDZeM7WKAVjr3981bFWJjz`) refuse depuis cette session :
> `non-retryable (elevated_session_untrusted_device)` — « proof of a trusted
> device » manquante, rien n'est envoyé. Deux tentatives, à deux moments
> différents de la session. Je n'insiste plus : un refus non réessayable se
> signale, il ne se contourne pas. Le rapport est donc déposé ici, dans le
> dossier de campagne, là où la coordination lit déjà.

## LES TROIS DROITS DE LE PROPRIÉTAIRE — LIVRÉS · **TRAIN 2**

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
l'écriture, que le propriétaire n'a pas donnée.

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
C'est la **prémisse** du banc que le propriétaire a changée, pas la règle.

## DEUX QUESTIONS POUR LE PROPRIÉTAIRE — non tranchées, c'est sa réserve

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

Fix complet : `fix/TROIS-DROITS-LE PROPRIÉTAIRE.md`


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
le propriétaire : `src/modules/unterkunft/logic.js:300-345`, « on alerte, on ne décide
pas ; c'est une question ». Je le **réemploie** au lieu d'en poser un second
(doctrine n°326). Trois leçons que j'en tire et que je porterai :
un **seuil nommé unique** ; l'échéance comptée **depuis le dernier regard**
(sinon la cloche resonne à l'identique et on apprend à ne plus la lire — donc un
Nachfassen du QM doit **réarmer** l'horloge) ; et le calcul **en jours, jamais en
millisecondes** (au changement d'heure une semaine dure 169 h).

**Une question à trancher avant de coder, et je ne la tranche pas seul.** le propriétaire
a dit « ce qui n'a pas été vite **répondu** ». Dans `antraege`, `rueckfrage` et
`kollege` attendent **le Mitarbeiter ou un collègue**, pas la maison : une demande
en Rückfrage *a reçu* une réponse. Les marquer reprocherait à la maison le retard
d'un autre. Je propose de **ne marquer que `beantragt` et `pruefung`**, et de
l'écrire dans le concept. Dis-moi si le propriétaire veut l'inverse.

**Train pressenti pour (a)+(b)** : la logique (âge, seuil, porte Nachfassen,
torWache, Verlauf) en module/lib → **train 2** ; l'affichage du marquage sur la
file **Urlaub** exige `App.jsx` (`function Antraege` y est **définie**, l. 13197),
donc **train 3 / O1** pour ce volet. À confirmer avant de coder.

---

## 23.10 — SERRURE DU RÉSEAU : alerte reçue, vérifiée, agie (poussé `345796a4c`)

*Canal `send_message` toujours refusé (`elevated_session_untrusted_device`,
non rejouable). Quatrième tentative, même refus.*

**Vérifié avant d'agir** — je ne prends pas un relais pour une source :
- la règle est **le commit de le propriétaire lui-même** (`9015f749d`, son adresse,
  22.10 à 22 h 33) : « aucune suite sans serrure, cloud compris » ;
- la serrure `cebd49571` n'a pas *supposé* le danger, elle l'a **mesuré** :
  74 sorties réelles depuis 7 fichiers, dont vers l'hôte de **production** ;
- mes `setupFiles` n'en portaient effectivement aucune.

J'ai **arrêté la suite en cours dès la lecture**, avant toute autre chose.

**(3) La fenêtre, pour la vérification en lecture seule :** du
**2026-10-22T20:19:11Z** au **2026-10-22T20:55:16Z**, sur
`sim5/korrektur-o6`, `npx vitest run --maxWorkers=1`, 488 fichiers.
**Interrompue par moi — elle n'a donc rendu aucun bilan, et je n'en publie
pas un.** Inscrite dans `etat/O6.json`.

**(1) Pris : la serrure.** Cherry-pick de `cebd49571` (`netzsperre.test.js`,
`setup-netzsperre.mjs`, `vite.config.js` setupFiles — 5 fichiers, 230 lignes,
autonome). `netzsperre.test.js` **vert 5/5**. Module Unterkunft rejoué **avec**
la serrure : **81 fichiers, 1109 clauses, 0 rouge** — A15 ne devait rien au
réseau.

**Pas pris, et je le dis plutôt que de le taire.** La fusion de
`sim5/korrektur-r26` apporte **43 commits, 102 fichiers, +47 986 / −4 285
lignes**, dont des migrations SQL et `src/supabase.js` : le travail d'autres
lignes dont je ne peux pas répondre et qui me serait attribué s'il rougissait.
Ce n'est pas « la serrure », c'est une intégration. Le **but** de la règle de
le propriétaire est que la serrure soit active : elle l'est. Ma branche porte donc le
**contenu** de la serrure, pas le sha `c018d8e19` — lequel n'est que le
procès-verbal de la mesure et touche `LOT-A.json` et le `ROUTAGE` d'une **autre
ligne**, que je n'ai pas à réécrire. Si la campagne exige ce sha pour sa
comptabilité, **la fusion complète est une décision de train, pas d'une ligne
de correction.**

**(4) Le coordinateur a raison, et c'était ma faute.** Mon `git add -A` avait
balayé **cinq** artefacts réécrits par la suite : `gate-sweep.json`,
`seiten-abdeckung.json` (632 lignes),
`REPRISE-2026-10-01/mesures/k3-datencenter-messung.json`,
`V10/WORTLAUT-ABDECKUNG.md`, et `VT10F/WELT-DUMP.json` (apparu au tour
suivant).

*Une correction sur un point de la consigne :* ils **sont** lus par des bancs
(22, 13, 1 et 2 respectivement) — la réponse n'est donc pas « aucun banc ne les
exige ». Mais **les miens venaient d'une suite interrompue et sans serrure** :
je ne peux pas en répondre, et un artefact dont on ne peut pas répondre ne vaut
pas mieux qu'un artefact absent. Les cinq sont remis à la base (`bd63fa375`) ;
leur régénération revient à leurs générateurs, serrure posée. `gate-sweep.json`
surtout « se réécrit **par l'outil seul** » (le propriétaire, 23.10 00 h 05) : le
laisser passer dans un commit de correction était exactement ce que cette règle
interdit.

**(2) Le différentiel n'est pas lancé.** Mes 25 rouges venaient tous de
répertoires que mes passages ciblés n'avaient jamais couverts
(`src/__tests__`, `modules/demo`, `modules/diagnose` : des bancs d'inventaire
et de méta-mesure) et je soupçonne qu'ils sont **antérieurs** — mais c'est une
hypothèse, pas une mesure, et je ne la présente pas autrement. Le worktree
détaché à `bd63fa375` reste prêt. **Je ne relancerai pas une suite large sans
un mot de le propriétaire sur le périmètre** : la leçon du jour est précisément qu'une
suite large n'est pas un geste anodin dans un conteneur cloud.

**Deux choses non fermées, côté O1 :** le droit Tank du QM reste une ligne
morte tant que `App.jsx:15020` n'ouvre pas le Leitstand au QM ; et
`darfEntscheiden` est toujours enfermé dans `App.jsx` (même dette que
`monatsSperrSatz`).

**Et sur A15 :** la source primaire me confie « le domaine Unterkunft », **pas
A15 en entier** — les cloches sont à O7, l'écran MA et le Kasten à O1. J'ai
fait ma part, pas la leur.

---

## 23.10 — DIFFÉRENTIEL FAIT, et trois réponses (poussé `a3fee1dd8`)

*Cinquième refus du canal `send_message` (`elevated_session_untrusted_device`).*

**Le différentiel : les 18 rouges sont ANTÉRIEURS, aucun n'est le mien.** Les 9
fichiers rejoués des deux côtés, **sous serrure des deux côtés** (je l'ai posée
dans le worktree de base aussi — je n'allais pas répéter la faute pour la
mesurer) : **18 échecs / 293 verts (311)** sur ma branche, **18 / 293 (311)** à
la base `bd63fa375`, **diff des listes vide**. Ce sont des bancs d'inventaire et
de méta-mesure — et c'est cohérent : ils comparent des fichiers générés au code,
et ces fichiers sont à la base.

**Correction de mon propre chiffre :** j'ai annoncé 25 rouges. 25 était un
compte de **lignes** dans une sortie partielle (doublons de relance). Les
clauses **distinctes** sont **18**.

**La serrure, vérifiée octet pour octet.** Mes deux fichiers sont **identiques
(sha256)** à ceux de `c018d8e19`. Et `vite.config.js` **est cité par ligne** dans
LAUF-4 (l.110) : vérifié, la citation est **inchangée** — la serrure s'insère à
la l.116+, donc en dessous. Le remplacement 1:1 que tu demandais visait à
protéger les citations ; elles le sont. **Je n'ai pas fusionné r26** : ta
rectification, corroborée par O1 (`8c5af2c91`), rejoint la décision que j'avais
prise seul.

**UNE LACUNE DANS LA VÉRIFICATION PRODUCTION.** Tu dis 20 h 30 – 21 h 05 UTC,
rien d'écrit. **Ma fenêtre commençait à 20:19:11Z.** Les **onze premières
minutes** (20:19:11 → 20:30:00 UTC) **ne sont pas couvertes**. Je ne sais pas ce
qui est sorti pendant ces onze minutes ; je sais que rien ne l'empêchait — la
serrure mesure **seize** requêtes réelles pour **un seul** banc vers l'hôte que
`src/supabase.js` l.40 nomme production. À faire vérifier.

**KASTEN-01 : je le route à O1, mesure à l'appui.** `bcard` est une **classe
CSS** (`src/styles.js:476`) — une *carte* de l'écran. `bcard_count=0` sous KW45
veut donc dire qu'**aucune carte ne se peint** cette semaine-là, ce qui est **en
amont** du contrôle de logement : celui-ci **existe** (`App.jsx:10923`, un
`JosanWahl` qui appelle `unterkunftRepository.tagSetzen`) et porte ses ancres
(`App.jsx:10949-10953`). Une carte qui ne se peint pas est soit un écran, soit
une **fixture sans donnée pour KW45** — dans les deux cas `App.jsx`, dont
l'écriture m'est absolument interdite. Question posée à O1 dans `ROUTAGE.jsonl`.

**`bedarfGlocken` : je ne l'ai pas reconstruite, et je ne m'y branche pas non
plus — voici pourquoi.** Elle lit le **plan** et rend un **compte par chantier**
(« 2 ohne Unterkunft »). Ma tâche nommée lit les **décisions** et rend *qui,
quelles nuits, quel chantier*. Ce sont **deux faits différents de deux sources
différentes** : le besoin constaté au plan, et la décision prise. Les fondre
mettrait deux faits sur une cloche (n°326) et la tâche du manager disparaîtrait
dès qu'une place est *prévue*, alors que le propriétaire dit « ne disparaît que quand le
logement est **réservé** ». Si tu veux quand même un seul objet, dis-le et je le
construirai — mais je voulais que le choix soit explicite plutôt que subi.

**Reste à moi :** les 4 règles Kraftstoff. Et je ne touche pas au « Schicht ohne
Auto » de `verbrauchSchaetzung.js`, noté.

---

## Règle ③ TREFFPUNKT livrée — et les quatre règles sont toutes traitées

**Deux construites, deux routées avec leur motif. Le lot Kraftstoff de le propriétaire
(§0 bis) est clos de ma part.**

- **④ Doppelbeleg** — livrée (`e21d04bb2`, `782cc8cd1`, `5de8960a8`).
- **③ Treffpunkt** — livrée ci-dessous.
- **① ZWEITBELEG** — le magasin **ne masque rien** : il remplace par
  `transaktionId`, et c'est le comportement juste. La règle porte sur les
  **écrans qui résument**, hors de mon périmètre. **À router au train
  Kraftstoff / O1.** Ma part, si on la veut : des clauses prouvant qu'aucun
  résumé de module ne perd un Beleg.
- **② FREIGABE** — **aucun défaut de code.** Je l'ai annoncé à tort et je l'ai
  corrigé au concept et deux fois à le propriétaire : pour une demande `eingereicht` le
  geste est `annehmen`, qui fixe le montant **et** accepte en un appel ; l'écran
  le fait déjà ; `freigabeKorrigieren` est câblé ; et `annehmen` exige déjà une
  notiz — ma seconde réserve était fausse aussi. **Question d'écran, routée.**

**Ce que la règle ③ a trouvé.** Le mot `Treffpunkt` est **absent du module
kraftstoff**. Il vit dans `src/lib/treffpunkt.js` et le champ `tp` d'une case de
plan. Et la maison **nomme elle-même le piège** : `App.jsx:373` écrit « le
Treffpunkt est un champ libre — parfois une adresse, parfois… », et
`dispoImport.js` compte **199** cases `Treffpunkt: 07:00`. Dans les données
réelles, le champ censé porter un **lieu** contient souvent une **heure**.

`src/modules/kraftstoff/treffpunkt.js` (117 l., neuf) refuse **en disant
pourquoi** — `zeit`, `ohneStrasse`, `nurLink` — et, quand deux entrées d'un même
chantier se contredisent, **ne rend rien** : pas « la première », car l'ordre
d'une liste n'est pas une autorité. Aucune seconde autorité de mot : `plzVon`,
`treffpunktTeile`, `gleicherName`.

**Mesures.** Banc 13/13 (rouge d'abord 12/13 sur les langues). Quatre sondes,
chacune avec son assertion d'applicabilité, mordent sur la clause attendue.
Voisinage sous serrure 333 fichiers / 4663 clauses / 0 rouge. Gate Sweep 677
portes / 0 rot. `i18n.js` 3649 → 3649 lignes, six citations relues, 0 écart.
`src/diagnose/gate-sweep.json` rendu à sa base avant l'index.

**Une erreur de méthode à signaler, parce qu'elle peut mordre un autre.** J'ai
d'abord contrôlé `i18n.js` sur une liste de citations **tirée de ma mémoire** —
2233/2404/2538/2672/2806/2869. Re-dérivée de la source, la vraie liste est
**2233/2461/2831/2833/2863/2869** : quatre de mes six contrôles portaient sur des
lignes non citées. Les six vraies sont identiques, donc la livraison tient — mais
la méthode était fausse, et c'est la même faute que le différentiel dont la base
était fausse. **Une liste de citations se re-dérive de la source à chaque lot.**

**Ce qui reste ouvert et m'appartient**, mesuré et non construit : `tagSetzen`
(la porte du plan) ne consulte pas `monatSperrePruefen`, alors que toutes les
autres écritures qui déplacent une nuit le font ; et le verrou d'`App.jsx:10920`
est incomplet — il teste le mois du jour affiché, pas le mois de l'ancien `bis`
d'un séjour raccourci. Le second est dans `App.jsx`, donc chez O1.

---

## Règle ① ZWEITBELEG — je me reprends : il y avait bien quelque chose

Tu as relancé trois fois sur ZWEITBELEG. J'avais répondu trois fois que la règle
ne portait que sur les écrans. **Vrai pour le magasin, faux pour le résumé** —
j'ai remesuré, et il y avait un défaut, avec de l'argent au bout.

**À l'honneur de la maison** : `belegErgaenzen` somme les montants, unit les
fichiers, concatène les tickets OCR, ne porte au compte que le delta.
`LeitstandBelege.jsx:135` lit le pluriel avec repli et pose un lien **par**
fichier. Rien à corriger là.

**Le défaut** : `tankbelegeLeitstand` ne rendait que `dateiId`, le **premier**
fichier. L'écran de Zuordnung ne connaît le Beleg que par cette ligne — il
montrait **un** justificatif et **un montant qui est la somme des deux**. Le
gestionnaire rattache le plein à un Baustellenkasten sur une photo qui n'en
explique qu'une part.

Corrigé en **deux lignes strictement neutres** (les citations LAUF-4 sont
**sous** les deux points de touche : 1521/1538 dans `logic.js`, 148/157 dans le
composant — un seul `+1` les décalait toutes). 27 citations relues, 0 écart.
Aucune autorité neuve : j'ai suivi l'idiome du Datencenter. Banc 11 clauses,
rouge d'abord **6/11**, puis 11/11 ; cinq sondes mordent.

**Et un rouge que je ne masque pas et que je n'écris pas moi-même.** Le voisinage
élargi (336 fichiers / 4872 clauses) rend **un** rouge :
`audit-schirm-rendu.test.js`, 33 écrans vides au lieu de 32. Le surnuméraire est
`schale/ZeitumstellungHinweis`, qui rend `null` **par dessein** hors de la semaine
de bascule — son en-tête le dit — et qui n'a **jamais** été inscrit dans
l'inventaire `VIDE_PAR_DESSEIN`. Antériorité **mesurée** : la pièce naît en
`d62166362`, ancêtre de `903776dbc` (la vraie base de ma branche), l'inventaire ne
la connaissait pas à la base non plus, et le rouge est identique avec et sans mes
retouches. `schale/` et ce banc ne sont dans aucun de mes cinq modules → routé,
avec le correctif exact, la contrepartie qui la rend non vide, et la note que les
citations du banc sont toutes au-dessus de l'inventaire (donc une insertion n'en
déplace aucune).

**Règle ② : toujours aucun défaut, et cette fois sur le chemin entier.**
`freigabeKorrigieren` est gardée dur par `if (a.status !== "angenommen") throw` —
elle ne tourne que sur une demande déjà accordée et la laisse `angenommen` : le
montant bouge **à l'intérieur** de l'état accordé, montant et état ne divergent
jamais. Et une seule porte vivante crée un Beleg avec transaktion
(`repository.js:1203`, dans `annehmen`, au même geste que la transaktion) : une
Anfrage ne porte donc qu'un Beleg, et le singulier `a.beleg` ne perd rien.

**Enfin, un rappel de l'ordre lui-même**, puisque tes relances mettent ① et ②
avant ③ : la source primaire (`CONSIGNES-SIM5.md` l.318) dit « **À PROUVER À
L'ÉCRAN D'ABORD par le train Kraftstoff** […] **puis O6 (module kraftstoff),
rouge d'abord** ». La preuve à l'écran m'est interdite (aucun compte staging,
aucun navigateur). J'ai fait ma part des quatre : trois construites, et pour ②
la mesure qui dit qu'il n'y a rien à construire.

---

## Règle ② FREIGABE — O6 : file vide

Tu as relancé cinq fois sur FREIGABE, « rouge d'abord ». **Je ne fabriquerai pas
un rouge sur un défaut qui n'existe pas** — ce serait te mentir, et j'ai déjà
annoncé un défaut imaginaire sur cette règle. Mais j'avais été pris deux fois
pour avoir mesuré la moitié d'un chemin, alors j'ai tourné la dernière pierre, et
il y avait quelque chose à faire, qui n'est pas ce qu'on cherchait.

**L'audit est complet, cette fois, sur tout le dépôt.** Deux écrivains de
`betragFreigegeben` seulement : `annehmen` (écrit l'état **et** le montant dans
le même objet, et exige le montant) et `freigabeKorrigieren` (gardée dur, ne
tourne que sur une demande accordée, la laisse accordée). Tout le reste est une
lecture — les trois occurrences d'`App.jsx` comprises — ou une graine de démo. Le
seul autre `status: "angenommen"` du dépôt parle des variantes de faisabilité
d'un Auftrag, pas d'une Tankanfrage. **Les deux directions tiennent.**

**Ce qui manquait n'était pas le garde, c'était son gardien.** Le garde de
l'absence existe parce qu'un montant manquant devenait — son propre commentaire
le dit — « une Freigabe de 0,00 €, transaction à 0 €, Tankbeleg *fehlt* et ses
Mahnungen 3/7/14 pour un plein jamais payé, et une cloche au Mitarbeiter ».
**Aucune clause de comportement ne le gardait** : le seul banc proche épingle le
texte source du fichier, ce qui tient la ligne et ne prouve rien de son effet.

Banc de 12 clauses, **vert à sa naissance — et je te le dis**. La preuve qu'il
mord est faite par **sonde**, en retirant les gardes : c'est la seule forme
honnête de « rouge d'abord » devant un code sain. Les clauses qui valent le plus
sont ⑥ et ⑦ : après un refus, aucune transaction à 0 €, aucun Beleg qui lancera
ses Mahnungen, aucune cloche qui annonce au salarié une somme qui n'existe pas.

**Et l'assertion d'applicabilité a servi une quatrième fois** : ma sonde du garde
négatif s'est déclarée inapplicable parce que `if (!(betrag >= 0))` existe **deux
fois** (l.1175 et l.1583). Je n'avais donc rien prouvé, et mon banc ne gardait
qu'un des deux exemplaires. Clause ajoutée pour la correction négative, puis
sonde par numéro de ligne. Les cinq mordent.

Voisinage 335 fichiers / 4686 clauses / 0 rouge. Gate Sweep 677 portes / 0 rot.

**O6 : file vide.** Les quatre règles sont closes de ma part — ④ et ③ construites,
① corrigée au résumé, ② mesurée sans défaut et désormais gardée.

Ce qui reste n'est pas dans ma file :
- **La preuve à l'écran**, que la source primaire place **avant** ma part
  (`CONSIGNES-SIM5.md` l.318) : elle m'est interdite, aucun compte staging, aucun
  navigateur. Elle est au train Kraftstoff.
- **`AUDIT-SCHIRM-ZEITUMSTELLUNG-01`** — routé, hors de mes cinq modules.
- **La chaîne LAUF-4** (liens ④⑧⑩, kontrollen ①) — au poseur, train 3.
- **`App.jsx:15020`**, **`darfEntscheiden`**, **`ABW-PLAN-UNTERKUNFT-KASTEN-01`** — chez O1.
- **`tagSetzen` qui ne consulte pas `monatSperrePruefen`** — ouvert, **à moi**,
  mesuré et non construit. C'est ce que je prends ensuite si rien ne me redirige.
- **Réserve permanente** : tr/pl/ro méritent un œil natif, pas le mien.

---

## Le verrou de mois de `tagSetzen` — construit. **O6 : file vide.**

C'était le dernier point ouvert qui **m'appartenait**, et tu avais raison de le
mettre au pas suivant.

**Le fait.** `tagSetzen` (`unterkunft/repository.js:522`) est la porte
jour-par-jour du plan : elle borne à la veille le séjour d'une **autre** maison
(l'homme a déménagé), ou le supprime s'il ne durait qu'un jour. Elle déplace donc
des **nuits**, et une nuit est un loyer. **Vingt** appels de `monatSperrePruefen`
gardent chaque autre porte du module — `belegen`, `freigeben`,
`auszugZuruecknehmen`, six portes de paiement, la Zuordnung, le Vertrag, quatre
portes d'Entscheidung. `tagSetzen` : **aucun**.

**Le dégât, chiffrable.** Un séjour 10.09 → 30.09 dans un septembre **clos** ; un
clic sur le 15 le borne au 14 : **quinze nuits de loyer disparaissent d'un mois
arrêté**, sans un mot. Et dans l'autre sens, poser une journée dans un mois clos y
fait **apparaître** un loyer.

**La règle appliquée est celle de la maison**, pas une autre : `belegungPatchen`
l'énonce depuis le train 4 — « les mois **changés** se demandent au verrou,
l'ancienne borne comme la nouvelle ». Des bornes, pas des étendues.

**Construit** : `monatsTore.js` (95 l., neuf, **pur**, et il ne refuse rien — il
rend les mois changés ; le refus reste dans `monatSperrePruefen`, seule autorité).
Autorités empruntées : `deckt`, `tagVorher`, `gleicherName`, `berlinTagPlus`.
Deux retouches **strictement neutres** : l'import en bout de la l.43, le verrou en
bout de la l.525 — et **la l.526 est citée**, elle n'a pas bougé d'un cran.
2271 → 2271 lignes, **373 citations relues, 0 écart**.

**Rouge d'abord 7/10**, puis 10/10. La clause décisive est ④ : séjour
25.09 → 10.10, **septembre ouvert et octobre clos**, un clic sur le 28.09 ferait
disparaître **tout octobre**. Un verrou qui ne lirait que le mois du jour cliqué
laisserait passer — c'est le demi-correctif, et la sonde le prouve : remplacer
l'appel par `[datum.slice(0,7)]` allume **④ et elle seule**. La clause symétrique
⑩ garde l'autre bord : un verrou qui refuse **trop** rend la colonne inutilisable.

Voisinage sous la serrure, **tous** les bancs de `tagSetzen` compris : **353
fichiers / 5191 clauses / 0 rouge** — un verrou trop zélé aurait allumé les
scénarios. Gate Sweep 677 portes / 0 rot.

**Deux choses routées, et la première est une question pour le propriétaire, pas un
défaut.** `MONATSSPERRE-BORNES-OU-ETENDUES-01` : un séjour 25.09 → 10.12
raccourci au 27.09 fait aussi changer **octobre et novembre**, que la convention
des bornes ne regarde pas. C'est vrai de `belegungPatchen` depuis le train 4.
Rendre **ma** porte plus stricte que sa voisine créerait deux vocabulaires pour un
seul fait — ce que la maison se reproche elle-même. La question porte sur une
vingtaine d'appels : je ne la tranche pas seul, et je peux l'écrire sur un mot.
Puis `ABW-PLAN-VERROU-MOIS-ECRAN-01` : `App.jsx:10920` gagnerait à **prévenir
avant** le clic plutôt qu'à rendre une erreur après — le dépôt le refuse
désormais, donc l'argent est gardé, mais `App.jsx` m'est interdit.

**O6 : file vide.** Plus aucun point ouvert ne m'appartient. Ce qui reste est chez
d'autres, ou attend un mot de le propriétaire.

---

## 23.10.2026, 03 h 40 — DEUX ROUGES DU BANC DU TRAIN 3, RENDUS

Base : `sim5/train-3-compo` **e7ccca3b1**, ma branche avancée en **fast-forward**
(aucune réécriture ; mon `15dc5fe61` en était déjà l'ancêtre).

### La première passe ne mesurait rien, et c'est la leçon du lot

Les deux rouges annoncés **ne reproduisaient pas**. Ce que je mesurais à la
place : trois autres rouges, sur `projekte` et sur la fiche `punktGeprueft` du
lot C. Cause : **le banc lit `src/diagnose/gate-sweep.json` tel qu'il est
commité**, et celui du train est d'**avant plusieurs portes** — 674 au lieu de
684, `tagSetzen#CLOSED MONTH` encore à `ohne / M2`, c'est-à-dire un balayage
d'avant mon propre verrou. Régénéré (`gate-sweep.test.js`), il donne **684
portes, 522 écrivantes, 0 rot**, et `tagSetzen#CLOSED MONTH` passe à **`gruen`
ligne 525**. Les deux rouges annoncés apparaissent alors, exactement.

**À dire à quiconque mesure la chaîne : régénérer le balayage AVANT, sinon on
corrige des rouges qui ne sont pas les vrais.**

### ① Mon verrou avait rendu ma propre fiche fausse — `6411a4b59`

La fiche FAKTEN de `unterkunftRepository.tagSetzen` était restée d'avant
`7c16de720` et disait l'inverse de la source : « la porte ne juge aucun mois ».
Deux rouges en sortaient (②bis `kontrollFaktenFehlen`, et ③ le contrôle plus
couvert du tout).

Le bloc `monat` est écrit dans la forme **exacte** des trois voisines qui
partagent ce verrou — l'essai, le motif en **gabarit**, sa ligne de source
(`repository.js:65`, relue). Pas de `motifKonkret` : les voisines du même verrou
n'en portent pas, et le gabarit est déjà l'autorité du mot.

**L'essai ne dépend d'aucun autre geste**, et c'est pourquoi il ne reprend pas
l'entrée morte. Tobias Reim est **m10**, résident de `vt2609-uk-01` du 26.11 au
09.12 (`welt.js:291`). Poser sa nuit du **29.11** dans `vt2609-uk-02` : le
logement visé ne la couvre pas → le mois du jour est demandé ; son séjour de
uk-01 la couvre → les mois de ses bornes aussi. **2026-11 est dans l'ensemble par
les deux chemins**, et il est clos au 03.12 : le refus est certain. Le 27.11 de
la fiche, lui, est joué par le geste principal **et** par son Rückweg — son issue
aurait dépendu de la leur.

Et **l'entrée `ohne.CLOSED MONTH` est retirée**, pas laissée à côté. Le
générateur ne la lit plus (`separat` exige `stand === "ohne"`), donc elle ne
gênait aucune mesure : elle affirmait seulement, dans le registre, le contraire
de ce que fait la source. *Une fiche qui se tait vaut mieux qu'une fiche qui
mente.* Remplacement 1:1, **2000 lignes avant comme après**.

### ② La décision d'ancre de `qmcockpit.nachfassen` — `a978351dc`

Mesuré, pas déduit : l'écran `qmcockpit` n'a **qu'un** fichier dans son arbre de
rendu (`QmUebersicht.jsx`, 249 lignes, lues) ; le seul nom en `qmcockpit.*` que
l'app pose est **`qmcockpit.tor`** (`App.jsx:5731`), la porte de la vue ; le
composant a son propre vocabulaire, en **`qm.*`** ; et hors bancs **aucun**
fichier de `src/` n'appelle `nachfassenRepository.nachfassen` — **le geste n'a pas
encore de bouton.**

Donc **`ancre-a-poser`** : l'ancre se pose **avec** le bouton qui la portera. Ni
`resolu` (l'app ne la pose pas), ni `ohne-schirm` (la clause ⑪ fige cette
proposition aux deux noms de la coordination, et l'écran existe). Mon nom est l'un
des **156** que l'instrument range en « vocabulaire de fiche » : la catégorie est
ordinaire.

**J'ai écrit dans la décision ce que je ne tranche pas** : par le vocabulaire de
cet écran, le nom serait `qm.nachfassen`. Si c'est sous ce nom qu'on la pose, le
champ `anker` de ma fiche doit suivre **dans le même commit** — une seule autorité
de mot pour un seul fait.

J'ai aussi corrigé les deux phrases que mon arrivée rendait fausses
(`ce_qui_reste.decide` 264 → 265, et `a_lire` qui disait « 0 noms, 100 % de
décidé »). Les autres comptes de la table sont datés d'une autre tête : je ne les
réécris pas comme si je les avais re-mesurés.

### CE QUI RESTE ROUGE N'EST PAS DE MOI — `ANKER-MSGS-ENVOYER-01`, routé

La clause ⑪ nomme encore **`einsatzleiter-msgs-envoyer`** (7 citations, écran
`msgs`, « Mitteilungen › Disposition-Chat › un fil ouvert › ➤ »), porté par la
fiche FAKTEN de **`chatRepository.dispoSenden`** — lot C, arrivée au train 3.
`src/modules/chat/` n'est dans aucun de mes cinq modules, et trancher une ancre
demande de **lire l'écran** : je ne le fais pas sur un écran qui n'est pas le
mien. Tout ce qu'il faut à sa décision est relevé dans `ROUTAGE.jsonl` — les 7
fichiers de l'arbre de `msgs`, la forme exigée, la voisine à copier
(`pm-aushang-suivi`, même écran), et l'avertissement sur le balayage.

Au passage : **`FAKTEN-CHAT-DISPOSENDEN-01` est clos** — le lot C a écrit la
fiche, `fehlendeFakten` rend 0 et la chaîne converge au point fixe en 2 passes
(3234 gestes, 0 faute de schéma).

### Mesure

Chaîne au **point fixe en 2 passes**, 3234 gestes sur 16 jours, **0 faute de
schéma**, `fehlendeFakten` **0**. `kontrollen.test.js` **22/22**.
`leser-anker --lots kontrolle --tabelle` : **0 faute**, 1 dérive (celle de
`verwaltung-urlaub-vorlage`, préexistante) et **aucune à mon nom** — donc mon
fichier de pose est bien dans l'arbre de l'écran. `leser-anker-uebertragen`
**12/13**, le seul rouge est le nom du lot C. **Aucun artefact poussé** :
seuls `kontrollen.mjs` et `ANKER-LECTEUR-KONTROLLE.json`.

---

## 23.10.2026, 04 h 05 — LE MOT DE LE PROPRIÉTAIRE, ET LA PREUVE QU'IL DEMANDE N'EST PAS JOUABLE

**Authentifié à la source primaire, et c'est bien lui.** `origin/sim5/kampagne`,
`CONSIGNES-SIM5.md`, commit **`7e3542f45` signé le propriétaire** (23.10, 03 h 58) — ses
mots, pas une délégation du coordinateur, et je l'ai vérifié avant de l'inscrire :

> « Oui, le QM peut écrire un Nachfassen pour pointer une demande qui traîne :
> pose la migration n° 7 avec le train 3. »

Ma migration `20261023001500` rentre donc dans la pose, **staging d'abord**, avec
les six autres et `notify`. La pose n'est pas de moi : mes interdits excluent
tout compte staging, tout navigateur, tout déploiement.

### Il demande aussi une preuve d'écran, et elle ne peut pas se jouer aujourd'hui

Ses mots : « sous QM, le geste Nachfassen écrit et se voit (âge de la demande,
pointage visible par le décideur), un autre profil sans ce domaine est refusé
avec motif ».

**Mesuré, hors bancs :**

| ce que la preuve suppose | ce que la mesure donne |
| --- | --- |
| un bouton qui appelle la porte | les **trois** portes de `nachfassenRepository` ont **zéro appelant** dans `src/` hors du fichier lui-même |
| l'âge de la demande affiché | `antwortLage` (`lib/antwortzeit.js:206`) n'est rendu par **aucun** composant |
| les deux files sous les yeux du QM | `QmUebersicht.jsx` (249 lignes, lues) ne les montre **pas** — aucune occurrence de `Tankanfrage`, `antraege`, `Urlaub` |

L'écran du QM n'a donc **ni la file, ni l'âge, ni le bouton, ni l'ancre**.

**Ce n'est pas une raison de retenir la migration**, et je ne le demande pas : le
droit de profil est tranché par le propriétaire, et la migration ne propose aucun droit
que `roles.js:1608` ne tienne déjà (`master`, `chefin`, `qm` — recopiés mot pour
mot). Ce qui manque est le **rendu**, pas le droit. Je le dis pour qu'on ne
croie pas la preuve faite.

### Ce qu'il faut construire, relevé — `QM-NACHFASSEN-PREUVE-ECRAN-01`

Dans `src/modules/audit/components/QmUebersicht.jsx` : les deux files ouvertes
avec, par ligne, l'âge rendu par `antwortLage` nourri du `nachgefasstAm` que rend
`letzterRegard` (ou **`regardJe` pour toute la file en une lecture** — elle est
écrite pour ça), puis le bouton portant son ancre.

**L'ancre est déjà décidée par moi** (`a978351dc`) : `qmcockpit.nachfassen`,
`ancre-a-poser`, `poser.datei` = ce fichier. Avec l'avertissement que j'y ai
écrit : par le vocabulaire de cet écran le nom serait plutôt `qm.nachfassen`, et
alors le champ `anker` de ma fiche doit suivre **dans le même commit**.

**Le refus avec motif n'est pas à écrire** : la garde existe —
`torWache("nachfassen")` au repository, donc `darfSchreiben`, donc `roles.js`.
L'écran n'a qu'à l'afficher.

Et **ce que le geste ne doit pas faire** reste l'ordre du 22.10 21 h 05 : aucun
accord, refus ni validation par le QM. Le magasin est à part exprès — écrire
`nachgefasstAm` *dans* un Antrag toucherait `state:antraege`, dont la porte est
fermée au QM, et la lui ouvrir pour un seul champ lui donnerait la file entière.

### Est-ce à moi ?

**Je ne me l'attribue pas sans qu'on me le dise, et je ne le refuse pas.**
`src/modules/audit/` n'est dans aucun de mes cinq modules ; le *repository* m'a
été confié, l'**écran** ne m'a jamais été assigné. Qu'on me le donne et je le
construis — rouge d'abord, avec la preuve d'écran que le propriétaire nomme.

---

## 23.10.2026, 05 h 20 — A15 ②, LA TÂCHE DU MANAGER EST À L'ÉCRAN

**Ordre servi** : le propriétaire, 23.10 à 04 h 43 (`38267cb2f`, **ses mots** — le texte
le dit de lui-même), point **(1)**.

**Ce que la mesure a trouvé avant toute écriture.** `planFreigabe.js` portait
**déjà** les trois faits d'A15, avec son banc. Mais **aucun fichier de production
ne les appelait** : seul le banc les importait. Des faits sans écran — la forme
exacte que j'avais nommée pour la porte Nachfassen du QM. Le défaut n'était pas
dans le calcul, il était dans l'absence d'écran.

**Rendu** (`evidence/A15-TACHE-MANAGER/fix/`, note `fix/A15-TACHE-MANAGER.md`) :

* panneau **pur** `SucheAufgabenTafel` dans un fichier **neuf** ;
* monté dans `UnterkunftUebersicht.jsx` — **cité 25 fois, la plus haute l.794** —
  **sans décaler une seule ligne** (`3 3`, 806 lignes avant comme après, l.794
  intacte à l'octet) ;
* la **lecture** et la composition au cockpit `UnterkunftBereich.jsx` — **cité 15
  fois** — également **neutre en lignes** (`3 3`, 362 avant comme après) ;
* **6/6** ; module **85 fichiers / 1 137 clauses / 0 rouge** ; **9 bancs hors
  module / 147 clauses / 0 rouge**.

### JE ME SUIS TROMPÉ EN CHEMIN, DEUX FOIS, ET C'EST LA MESURE QUI L'A DIT

1. **Un enfant lecteur greffé dans un écran pur : 17 clauses existantes rouges**,
   dans **trois fichiers que je n'ai pas écrits** (« No QueryClient set »). Mon
   premier panneau faisait la lecture lui-même, par `useQuery`. Or cet écran est
   **pur** : il prend tout en props, et c'est le **cockpit** qui lit — ce que
   `anker.js:7` énonce noir sur blanc, et ses bancs le rendent donc **sans
   fournisseur**. La lecture est remontée à l'étage qui lit. **La clause ⑥ rend
   ce retour impossible sans bruit** : elle rend l'écran nu et exige qu'il ne
   jette pas. *Leçon : avant de greffer un enfant dans un écran, mesurer QUI LIT
   dans ce module.*
2. **Ma clause ① ne prouvait rien, et c'est la sonde qui l'a dit.** Elle
   cherchait le *mot* « UnterkunftSucheAufgaben » dans l'écran — que la ligne
   d'import porte. Retirer le **montage** la laissait verte. Un import sans
   montage, c'est le défaut même qu'on corrige. Import et montage se jugent
   désormais **séparément**.

Et deux corrections de mesure : le nom sortait **deux** fois et les nuits
**trois** (`sucheAufgabe` découpe maintenant une fois et **recompose** `text` au
caractère près pour la cloche) ; ma clause disait **sept** nuits, il y en a
**six** du 02 au 08 novembre — la maison compte les **nuits**, pas les jours.

### CE QUI N'EST PAS À MOI : NOMMÉ, PAS TOUCHÉ (ROUTAGE.jsonl, 137 lignes)

| écart | à qui | ce qui est déjà prêt |
| --- | --- | --- |
| `A15-WOCHENPLAN-KASTEN-01` | **coordination principale** (`einsatzsteuerung`, où elle fait la Doppelbelegung) | `sucheOffen`, `gewaehlteUnterkunft`, `naechteDesDossiers` — pures, avec banc |
| `A15-SALARIE-FREIGEGEBEN-01` | **O1** (`App.jsx`, interdit d'écriture pour moi) | **`freigabeHinweis`**, déjà écrit et mesuré : un appel, un rendu |
| `A15-I18N-CINQ-LANGUES-01` | **O1** | quatre mots neufs par `tt()` ; l'allemand s'affiche en attendant — **mot non traduit, pas rouge masqué** |

**Ensuite, pour moi** : MONATSSPERRE étendues, porte **`freigeben`/Auszug**
(l.687), une porte par commit, rouge d'abord.

---

## 23.10.2026, 05 h 55 — QUATRE ROUGES ÉTAIENT À MOI, ET JE LES AI TROUVÉS EN REJOUANT LES INVENTAIRES

En rejouant les inventaires d'ancres du LAUF 4 après l'A15, j'ai compté **13
rouges**. Mesure de référence dans un **arbre de travail séparé sur `e7ccca3b1`**
— l'état d'**avant** mes commits de ce lot — : **9**.

**Les quatre autres étaient à moi**, et ils ne venaient pas de l'A15 mais de ma
**décision d'ancre** du commit `a978351dc` : `leser-anker` ⑱ et
`leser-anker-uebertragen` ⑤/⑨/⑫ — « décision *ancre à poser* dont le nom a quitté
le tas sans être résolu ». **Je ne les avais jamais rejoués sur ce fichier.**

**La cause, mesurée.** Aucune ligne du Drehbuch ne joue
`nachfassenRepository.nachfassen` — **ma propre fiche FAKTEN le disait** en
`zweifel`. Son ancre n'entre donc **jamais** au tas (0 fichier de jour la porte,
vérifié **après régénération locale** : ce n'est **pas** la péremption des
artefacts), et cette table ne décide **que des noms du tas**. Ma décision était
juste sur le **fond** et fausse de **place**.

**Ce que j'ai fait** : décision **retirée** (264 décisions, juge à **0 faute**,
`leser-anker` + `leser-anker-uebertragen` **41/41**). Le libellé
`ce_qui_reste.decide` **dit le retrait et sa raison** plutôt que de revenir en
silence à 264. **Le texte entier de la décision est dans `ROUTAGE.jsonl`**
(`QM-NACHFASSEN-ANCRE-01`) : O1 l'y trouvera avec le bouton, et le jour où l'ancre
est posée, `leser-anker.mjs --resigner` la passe à « resolu » **toute seule**.

**Les neuf autres ne sont pas à moi, et je l'ai vérifié au lieu de le supposer** :
identiques avant et après (`kontrollen` ①/③/⑦, `leser-anker-poser` ⑬, `liens`
④/⑦/⑧/⑨/⑩). Ce sont les artefacts périmés que la coordination a tranchés —
régénérés par la passe unique du train. **Rien de régénéré n'est poussé.**

**Ma leçon, et elle est à moi** : j'avais vérifié **mes compteurs** et le
round-trip d'octets du fichier ; **je n'avais pas fait jouer son juge**. Un
artefact signé a un banc qui le juge, et le rejouer coûte dix minutes. Désormais
toute écriture dans un artefact du LAUF 4 se termine par son propre inventaire —
et par une mesure de référence sur l'état d'avant mes commits quand le compte ne
retombe pas à zéro.

---

## 23.10.2026, 07 h 00 — SEPT PORTES POSÉES, ET UN CONSTAT PLUS LOURD QUE LES ÉTENDUES

**Les sept portes**, une par commit, rouge d'abord, sonde à chaque fois :
① `tagSetzen` · ② `belegungAendern` · ③ `freigeben`/Auszug · ④
`belegungWiederOeffnen` · ⑤ `zuordnungWiederOeffnen` · ⑥ `vertragWiederOeffnen`
· ⑦ `zuordnungBeenden`.

**La famille des trois retours est complète** et partage **un seul** calcul
(`wiederOeffnenMonate`) ; les deux troncatures partagent `auszugMonate`. **Aucune
ligne n'a été ajoutée à `repository.js`** : chaque ligne de verrou est
**remplacée**, ou le verrou vient **derrière** un acte cité, sur sa propre ligne.

### LE CONSTAT NEUF : `MONATSSPERRE-VERROU-ABSENT-01`

**Huit** portes de ce fichier écrivent ou déplacent une **période** dans un mois
**clos** et ne demandaient **aucun** verrou. Mesuré **en jouant les portes**
(août 2026 clos, `evidence/VERROU-ABSENT/releve.txt`) : `belegen` (à travers août
**et entièrement dans** août), `zuordnung.anlegen`, `vertrag.anlegen`,
`zuordnung.aendern` / `.beenden`, `vertrag.aendern` / `.beenden`.

**L'asymétrie est le cœur** : les trois `wiederOeffnen` demandent le verrou,
leurs jumelles `beenden` non. **On vidait un mois clos librement, sans pouvoir le
remplir.** `BEFUNDE-M4` relu : sa ligne 5 est la même famille (n°466, « le verrou
ne juge que le début de la période ») mais pour le module **`ln`**, pas à moi.

**Posé et non touché** : **`belegen` est une décision de politique**, pas une
mesure. Refuser de **loger un homme** sur une période qui touche un mois clos
arrête un geste du quotidien. Je mesure, je nomme, je ne l'impose pas. Mon ordre
de passage recommandé est dans le routage ; porte ⑦ faite, **restent**
`vertragBeenden`, les deux `aendern`, les deux `anlegen`.

### DEUX FOIS LA SONDE M'A APPRIS CE QUE LA RELECTURE NE DIT PAS

* **Porte ⑤** : ma clause ③ ne distinguait **rien** — sans le terme reposé, le
  calcul court jusqu'à *maintenant* et demande **davantage** de mois. **Le
  demi-correctif n'est pas moins strict, il est trop strict**, et un mois demandé
  en trop est une faute à part entière. D'où la clause ⑧, et la même clause
  écrite **d'emblée** à la porte ⑥.
* **Porte ⑦** : une sonde de **position** (le verrou placé avant le garde de
  forme) prouve que ma clause ⑥ **fixe l'endroit** de l'appel — une date à
  l'envers doit nommer **sa** faute, pas celle du mois.

### ET UN ROUGE DE MON A15 QUE MON FILET NE POUVAIT PAS VOIR

`src/__tests__/audit-schirm-rendu.test.js` **balaie** tous les composants de
`src/modules/.../components` : il ne nomme aucun de mes identifiants, donc **mon
grep de voisins ne pouvait pas le trouver**. Trois choses corrigées : l'export
par défaut (plutôt qu'une dispense dans `SANS_DEFAUT`), l'inscription du panneau
dans la liste figée des écrans qui se taisent **avec sa raison** — et un
commentaire **en bloc** qui citait un chemin à jokers dont la suite *étoile,
barre oblique* **ferme le bloc** : la fin de ma phrase était devenue du code, le
fichier ne s'importait plus, **quatre** clauses rouges. 186/186 maintenant.

**Désormais** : un fichier **neuf** dans un dossier surveillé demande qu'on joue
l'**inventaire du dossier**, et tout commentaire qui cite un chemin à jokers est
un commentaire **de ligne**.
