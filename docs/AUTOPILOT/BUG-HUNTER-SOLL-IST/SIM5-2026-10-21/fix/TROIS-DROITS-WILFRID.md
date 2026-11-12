# Les TROIS DROITS de le propriétaire — QM : Tank + Urlaub · Einsatzleiter : Stammdaten + Unterkunft

**Ligne** O6 (« les moyens ») · **branche** `sim5/korrektur-o6` · **22.10.2026**
**Réponse à la question de la coordination : TRAIN 2 — `src/lib/roles.js` seul suffit.**
`src/legacy/App.jsx` ne bouge pas. Aucune porte `torWache` ne bouge. Aucune seconde liste.

---

## 1. La source, vérifiée au texte primaire — pas sur parole

L'ordre m'est arrivé par un message d'une session pair. Je ne l'ai pas exécuté
sur cette foi : je suis allé lire le texte primaire, parce que mon périmètre
était *étendu* par cet ordre, et qu'une extension de périmètre se vérifie.

`CONSIGNES-SIM5.md` §0 bis, branche `origin/sim5/kampagne` (mon exemplaire de
branche s'arrête à 14 h 45 et ne les porte pas) :

| ligne | heure | les mots de le propriétaire |
|---|---|---|
| 280 | 23 h 20 | « le profil QM doit avoir acces au anfrage de tank et aux urlaub » |
| 278 | 23 h 25 | « le einsatzleiter doit pouvoir voir les stammdaten » |
| 274 | 23 h 30 | « il doit aussi voir les unterkunft » |

`l.276` (23 h 35) confie les trois à O6 **de bout en bout, en UN SEUL lot
`roles.js` et UN SEUL banc de matrice** — « une seule main, une seule liste ».

**Le message relayé ne m'avait transmis que le droit QM.** La source primaire en
porte **trois**, et exige un seul banc pour les trois. C'est la source qui a été
suivie, pas le message : c'est tout l'objet de la vérification.

---

## 2. Ce que la mesure a trouvé — deux écarts sur quatre, pas quatre

Relevé par **appel direct** de `src/lib/roles.js` sur HEAD `903776dbc`, sans
dépendance ajoutée.

> **Correction d'une affirmation que j'avais d'abord écrite ici.** J'ai noté
> « module feuille, aucun import » : **c'est faux**. `roles.js:1` importe
> `{ emLow } from "./format.js"` ; mon `grep "^import"` l'avait raté parce que
> la ligne 1 porte un BOM. L'appel direct fonctionne quand même (le voisin est
> là), mais la raison que j'avais donnée n'était pas la bonne, et c'est ce qui
> a fait échouer ma première tentative de mesure différentielle hors du dépôt.
> Faite ensuite par **arbre de travail détaché** sur `HEAD~1`.

| droit demandé | vue de la maison | état mesuré AVANT |
|---|---|---|
| QM → Anfragen de Tank | `fuel` | **déjà acquis** |
| QM → Urlaub | `antr` + `abwesenheiten` | **MANQUANT** ← corrigé |
| Einsatzleiter → Stammdaten | `stamm` | **MANQUANT** ← corrigé |
| Einsatzleiter → Unterkunft | `unterkunft` | **déjà acquis** |

Deux des quatre droits étaient déjà dans la matrice. Je ne les ai pas « re-donnés » :
les clauses ① et ④ du banc les épinglent en garde-fou, pour que le prochain lot
ne les perde pas.

---

## 3. Où vit un droit de LECTURE — et pourquoi les portes ne bougent pas

Le message relayé me dirigeait vers « les portes `torWache` de `kraftstoff` et
d'`antraege`/abwesenheit ». **La maison dit le contraire, et elle l'écrit dans le
fichier de la garde** — `src/lib/torwache.js:92-96` :

> « `nurLesen` se déclare ici comme là-bas : une LECTURE ne se refuse pas — le
> droit de regarder vit dans **les vues (`DISPO_ALLOW`)**, pas dans la matrice
> d'écriture, et un refus posé ici viderait des écrans entiers. »

Un droit de lecture se code donc dans `DISPO_ALLOW`, et les portes `torWache`
restent **immobiles** : c'est précisément leur immobilité qui tient l'écriture
fermée. Y toucher aurait donné l'écriture — que le propriétaire n'a pas donnée.

Mesuré, et non supposé (clauses ⑤ et ⑥, **vertes AVANT le correctif**) :

| domaine d'écriture | standard | QM | Einsatzleiter |
|---|---|---|---|
| `kraftstoff` | `[master, chefin, kraftstoff]` | fermé | fermé |
| `tankbeleg_zuordnung` | `[master, chefin, lnb, kraftstoff]` | fermé | fermé |
| `antraege` | `[master, chefin, teamleiter, einsatzleiter, verwaltung, lohn]` | fermé | — |
| `abwesenheit` | `[…, verwaltung, lohn]` | fermé | — |
| `verwaltung` (le registre) | `[master, chefin, verwaltung]` | — | **fermé** |

Et le **décider** d'un Antrag reste fermé au QM par `App.jsx:13203-13206`, que je
n'ai pas touché : ses trois listes ne le nomment pas.

---

## 4. Le correctif — deux lignes, neutres en lignes

`src/lib/roles.js` : **1901 → 1901 lignes**. `git diff -U0` ne montre que deux
en-têtes, `@@ -279 +279 @@` et `@@ -551 +551 @@`.

- **l.279** — `DISPO_ALLOW.einsatzleiter` gagne `"stamm"`, **en fin de liste**.
- **l.551** — `DISPO_ALLOW.qm` gagne `"antr","abwesenheiten"`, **en fin de liste**.

Le motif est en commentaire **de fin de ligne**, jamais sur une ligne neuve :
`src/lib/roles.js` porte **53 citations** par ligne dans les artefacts LAUF-4,
jusqu'à la l.1890, et une ligne insérée les aurait toutes décalées.
Les 44 citations à ligne unique ont été relues une à une contre HEAD : **0 écart**.
Les lignes 279 et 551 ne sont elles-mêmes citées par personne.

« En fin de liste, jamais en tête » est la doctrine écrite de `DISPO_ALLOW`
(`roles.js:218-220`) : `allow[0]` est la vue d'atterrissage. Clause ⑦ : les deux
profils atterrissent toujours sur `lage`.

---

## 5. Le banc — un seul, pour les trois droits

`src/lib/__tests__/sim5-drei-rechte-proprietaire-qm-urlaub-einsatzleiter-stammdaten.test.js` (151 l.)

**ROUGE D'ABORD, capturé avec le banc définitif sur HEAD intouché : 2 rouges / 8 verts.**
Les deux rouges sont exactement les deux écarts (② QM Urlaub, ③ EL Stammdaten).
Les huit verts sont les garde-fous — dont ⑤ et ⑥, **vertes avant le correctif** :
la fermeture de l'écriture est *préexistante*, et non une chose que ce lot fabrique.

**APRÈS : 10 / 10 vert.**

| clause | ce qu'elle tient |
|---|---|
| ① | QM garde l'entrée Tank (`fuel`) |
| ② | QM voit les **deux** entrées Urlaub (`antr`, `abwesenheiten`) ← était rouge |
| ③ | EL voit Stammdaten (`stamm`) ← était rouge |
| ④ | EL garde Unterkunft |
| ⑤ | QM : écrire les deux files est refusé **avec le motif exact** de `torwache.js` |
| ⑥ | EL : « voir » n'est pas « modifier » — écrire le registre est refusé avec motif |
| ⑦ | l'atterrissage ne bouge pour personne (`lage`) |
| ⑧ | aucun droit retiré : les 33 vues QM et 35 vues EL d'avant sont toutes là |
| ⑨ | jamais une seconde liste : les entrées vivent déjà dans les tables de menu d'App.jsx |
| ⑩ | le fait signalé du §7 ci-dessous, épinglé au banc |
| ⑪ | **le cas témoin** : les 24 domaines d'écriture de l'Einsatzleiter et les 14 du QM sont inchangés, et chaque vue donnée ne gagne QUE le profil nommé par le propriétaire |

### Les assertions mordent — cinq affaiblissements soumis

| sonde | verdict |
|---|---|
| retirer `antr` du QM | ② tombe |
| retirer `abwesenheiten` du QM | ② tombe |
| retirer `stamm` de l'EL | ③ tombe |
| ouvrir `kraftstoff` au QM | ⑤ tombe |
| ouvrir `verwaltung` à l'EL | ⑥ tombe |
| donner à l'EL une écriture de plus (`kraftstoff`) | ⑪ tombe |
| donner `antr` à `material`, hors de l'ordre | ⑪ tombe |

**Une sonde a d'abord menti, et je le dis** : mon premier essai sur `verwaltung`
visait un libellé que j'avais inventé (« Stammdaten & Dossiers ») ; le vrai est
« Personalakte & Verwaltung ». La mutation était donc un **no-op** et le banc
passait 10/10 — ce qui n'était pas « l'assertion ne mord pas », mais « la sonde
n'a rien testé ». Refaite avec assertion d'applicabilité, elle fait tomber ⑥.
C'est le quatrième faux signal de mon propre instrument sur cette campagne ; je
l'épingle plutôt que de le taire.

---

## 5 bis. Trois bancs voisins épinglaient l'ANCIENNE matrice — mis à jour

Le droit donné par le propriétaire a fait **quatre rouges** chez les voisins, dans trois
fichiers. Vérifié d'abord, et non supposé : les deux fichiers de `src/lib/__tests__`
étaient **verts avant** mon correctif (66/66, `roles.js` ramené à HEAD pour la
mesure). Ces rouges sont donc bien les miens.

Aucun n'était un défaut : les trois bancs figent **à la lettre** l'état de la
matrice tel qu'il était à leur date. Un ordre de le propriétaire prime sur une liste
figée — ces bancs étaient devenus faux *sur la règle*, pas détecteurs d'un défaut.
Je les ai donc mis à jour, en conservant l'intention de chaque clause.

| banc | ce qui était figé | mise à jour |
|---|---|---|
| `qm1-das-fuenfzehnte-profil` l.97 | `VUES` = la liste QM mot pour mot, dans l'ordre | `+ "antr", "abwesenheiten"` en fin de liste |
| `qm1-das-fuenfzehnte-profil` l.104 | `einsatzleiter: [32, "cockpit"]` | `[33, …]` — un **gain**, et la clause s'appelle « personne d'autre n'a rien perdu » |
| `agenten-bau7-die-matrix-gewinnt-zwei-bereiche` l.160, l.170 | l'ensemble **fermé** des porteurs de `stamm` | l'Einsatzleiter rejoint l'ensemble |
| `agenten-szenario-s35-die-tuer-des-plans-sagt-warum` l.204 | « le menu ne lui donne pas Stammdaten » | il OUVRE l'écran ; la **commande** reste fermée |

### Le cas s35 mérite d'être lu : il aurait pu être un vrai défaut

Sa clause s'appelle « l'EINSATZLEITUNG ne bascule pas le régime — ni à l'écran, ni
au réseau », et le régime des droits se règle **dans l'écran Stammdaten**. Donner
cet écran à l'Einsatzleiter pouvait donc lui ouvrir le réglage des droits de toute
la maison. **Mesuré : non.** La clause a deux volets, et seul le volet « écran »
tombe. Son volet **réseau** reste vert :

- `darfDokumentRegel("einsatzleiter")` rend toujours `false`
  (`DOKUMENTREGEL_ROLLEN = ["master","chefin","teamleiter","verwaltung"]`) ;
- `dokumentRegelSetzen(…, { drole: "einsatzleiter" })` rejette toujours
  `/Keine Berechtigung/`, et « un refus n'écrit rien » (`verlaufListe` vide).

Ce que mon ajout a cassé, c'est la **prémisse** du banc — « il n'a pas l'écran du
tout, donc il ne peut pas atteindre la commande ». le propriétaire a changé cette prémisse.
La règle, elle, tient : la commande du régime est refusée *à l'écran aussi*, par
`darfDokumentRegel`, et la ligne suivante de la clause le prouve déjà. Le titre de
la clause reste donc exact — c'est son commentaire qui a été corrigé.

### Mordance re-prouvée après mise à jour

| sonde | verdict |
|---|---|
| retirer les deux droits (`stamm` + les deux files) | qm1 ② tombe, qm1 ⑥ tombe, bau7 ③ tombe |
| donner `stamm` à `material` indûment | bau7 ③ **et** ④ tombent |

**Et une sonde a encore menti.** Ma première tentative contre la clause ④ visait
`material:["material"…`, qui n'existe pas (la vraie ligne est
`material:[...STATS_BASE,"material",…`). La mutation fut un **no-op** et le banc
passa 24/24 — ce qui ne prouvait rien du tout. Refaite par index de ligne avec
assertion d'applicabilité, elle fait tomber ④. C'est le **cinquième** faux signal
de mon propre instrument sur cette campagne, et le second dans ce seul lot : je
n'affirme plus qu'une assertion mord sans avoir prouvé que la mutation s'applique.

---

## 5 ter. Le cas témoin — « pas de droit perdu, pas de droit gagné hors de l'ordre »

Mesuré par **arbre de travail détaché sur `HEAD~1` (`903776dbc`)**, et non en
recopiant l'état courant : une liste copiée depuis « après » ne prouverait rien.

| mesure | avant | après |
|---|---|---|
| domaines d'écriture de l'Einsatzleiter | 24 | **24, identiques** |
| domaines d'écriture du QM | 14 | **14, identiques** |
| porteurs de `antr` | 6 | 7 — **`qm` seul gagné**, aucun perdu |
| porteurs de `abwesenheiten` | 8 | 9 — **`qm` seul gagné**, aucun perdu |
| porteurs de `stamm` | 4 | 5 — **`einsatzleiter` seul gagné**, aucun perdu |
| tout autre profil | — | **aucun changement, pour aucun** |

Les écritures sont inchangées *par construction* — ce lot ne touche que
`DISPO_ALLOW`, et `darfSchreiben` ne lit pas `DISPO_ALLOW`. La clause ⑪ le
**vérifie** au lieu de s'en contenter.

---

## 6. Pourquoi TRAIN 2 — et non train 3

Les tables de menu de `src/legacy/App.jsx` (l.3479 et suivantes) sont des listes
**globales** de `[vue, libellé, icône]`, filtrées par `ansichtenVon` (`App.jsx:3813`).
Les cinq vues concernées — `fuel`, `antr`, `abwesenheiten`, `stamm`, `unterkunft` —
**y figurent déjà**. Ajouter la vue à la matrice fait donc paraître l'entrée dans
le menu sans toucher une ligne d'App.jsx. Clause ⑨ le vérifie en lecture seule.

**`roles.js` seul suffit → train 2.** (Et c'est heureux : `App.jsx` m'est interdit
en écriture — c'est le fichier d'O1.)

---

## 6 bis. CORRECTION DE MON PROPRE RAPPORT — le volet Tank n'est PAS atteignable

**J'ai annoncé « train 2 » pour les trois droits. C'est faux pour le volet Tank,
et je le corrige ici plutôt que de le laisser passer.**

Après la livraison, en instruisant le lot suivant, j'ai lu
`KraftstoffFuelView` (`src/legacy/App.jsx:15018`) :

```js
const kann = ["master","chefin","kraftstoff"].includes(drole||"");   // l.15020
const lt   = useLeitstand({ enabled: kann });                        // l.15024
…
if (!kann) return <KraftstoffView {...props}/>;                      // l.15052
```

Le QM a bien la vue `fuel` — ma clause ① le mesure correctement, et le menu
affiche l'entrée. **Mais `kann` est faux pour lui**, donc le Leitstand qui porte
la file des Tankanfragen n'est **même pas chargé** (`useLeitstand`, plus quatre
`useQuery` en `enabled: kann`), et l'écran lui rend `KraftstoffView` — qui n'est
pas la file. **Le QM atteint un écran, pas sa file.**

Donc l'ordre du §0 bis l. 280 (23 h 20, « acces au anfrage de tank ») **n'est pas
satisfait par la matrice seule.** Ce qui reste vrai, et que le banc prouve :

| volet du droit | atteignable par `roles.js` seul ? |
|---|---|
| QM → Urlaub (`antr`, `abwesenheiten`) | **oui** — train 2 |
| Einsatzleiter → Stammdaten (`stamm`) | **oui** — train 2 |
| Einsatzleiter → Unterkunft | **oui**, déjà acquis |
| **QM → Tankanfragen** | **NON — App.jsx:15020, train 3, O1** |

**Et ma première version du routage était trop petite.** J'avais routé
`App.jsx:4376` comme une *question sur un badge* (« son compteur vivant ne
s'allume pas »). Ce n'est pas le compteur qui manque, c'est **la file**. L'entrée
de `ROUTAGE.jsonl` est corrigée en conséquence, et elle n'est plus une question
mais un **bloquant**.

**Ce que je propose à O1** (sans le coder — `App.jsx` m'est interdit) : le mot
`kann` mélange deux choses, « qui peut AGIR sur le Leitstand » et « qui peut le
VOIR ». Les séparer : un `siehtLeitstand` (master, chefin, kraftstoff, **qm**)
pour le chargement et l'affichage, et `kann` inchangé pour les gestes. Sinon le
QM lit une file vide, et le droit de le propriétaire reste une ligne morte dans la
matrice.

**Pourquoi ce constat n'est PAS écrit en clause de banc.** Une assertion qui
épinglerait l'absence du QM dans `kann` deviendrait **rouge le jour où O1
corrige** — un piège posé sous les pieds d'une autre ligne. Le fait vit donc ici
et dans `ROUTAGE.jsonl`, pas dans une clause.

---

## 7. DEUX QUESTIONS POUR LE PROPRIÉTAIRE — « lire » et « décider » sont deux droits

**① L'écriture, pour le QM.** `docs/ANFORDERUNGEN-WORTLAUT.md` ne nomme **aucun**
geste d'écriture QM sur les deux files (ses seules occurrences QM + Tank/Urlaub
portent sur la *QM-Freigabe des Vorlagen*, que le profil détient déjà par
`qm_freigabe`). J'ai donc posé la **lecture seule**, la portée la plus petite qui
satisfait « acces ». **Si le propriétaire voulait que le QM *décide* un Urlaub ou valide
un Tankbeleg, il faut qu'il le dise : ce n'est pas dans ses mots.**

**② Un droit déjà plus large que le mot.** le propriétaire a dit « voir les unterkunft ».
La matrice donne à l'Einsatzleiter l'**ÉCRITURE** du domaine `unterkunft` depuis
le 08.08 (`SCHREIB_BEREICHE.unterkunft`). Ce lot n'y a pas touché : **retirer** un
droit existant n'est pas « en donner un », et personne ne m'a demandé de
restreindre. Le fait est épinglé par la clause ⑩ pour qu'il soit lisible.
**À arbitrer par le propriétaire : « voir » valait-il restriction, ou confirmation ?**

---

## 8. Hypothèses écartées

- **Poser le droit dans `torWache` / `SCHREIB_BEREICHE`** — écarté : cela aurait
  donné l'ÉCRITURE, que le propriétaire n'a pas donnée (§3).
- **Ajouter `urlaubverw` au QM** — écarté : c'est la *gestion* de l'Urlaub
  (profil `verwaltung`), donc un geste de décision, pas une lecture.
- **Ajouter `dokumente` à l'Einsatzleiter** pour les Stammdaten — écarté : l'écran
  du registre est `stamm` ; `dokumente` est « Dokumente & Scheine », un autre écran.
- **Toucher `DROLE_START`** — écarté : l'atterrissage ne devait pas bouger (⑦).
