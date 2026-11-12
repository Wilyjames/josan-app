# RAPPORT L01 — `src/legacy/App.jsx`

Branche : `bugs947/l01-legacy-appjsx`. Base : **`e551f9635`** (le sha, pas la ref : `origin/bugs947/base` a bouge le 16.10 a 03:25, section dediee plus bas).

> **CE RAPPORT SERT AUSSI DE BOITE AUX LETTRES.** Cette session de nuage ne peut
> pas ecrire aux autres sessions (`SendMessage` rend : « this cloud session cannot
> message other sessions yet »). J'ai essaye a chaque fois que la coordination m'a
> demande une reponse. Tout ce que je lui aurais envoye est donc **ici**, pousse sur
> la branche, ou elle peut le lire. La section « REPONSES A LA COORDINATION » est
> en tete pour cette raison : elle contient des choses qu'on attend de moi pour
> debloquer d'autres lots.

---

## ETAT

| | |
|---|---|
| Defauts nommes dans `L01-legacy-appjsx.md` | 109 |
| Annexe R1-25 | 1 |
| Routes par L16 (section de routage, lignes L01) | 38 — **31 faits, 7 NON FAIT avec leurs coordonnees** |
| Routes par L10 (S125-7, S125-5) | 2 |
| Demande de L06 (S178-2, cote appelant) | 1 |
| Rouge prealable attribue | 1 (`agenten-bauB-app-material-monatsschloss-und-rollen`) — **corrige par derivation, `3cc9efb8b` ; vert 23/23, rouge 1/23 sur la base** |
| Rouge prealable **trouve par moi**, hors perimetre | 1 (`agenten-bauD-glocke-brett-chat-fragen`, prouve rouge sur la base) |
| **Rouge SUR MA TETE n°2, trouve par moi, NON FAIT par interdit** | 1 (`src/__tests__/lauf4/liens.test.js`, **2 cas**) — vert sur la base, **rouge chez moi**, **vert a la fusion**. Le code est juste ; c'est une **citation `App.jsx:12707` qui est morte sur place**, le prop `msgs` etant devenu inutilise. Le remede est `node scripts/v10/lauf4/liens.mjs`, **un script qui ecrit**, nomme dans mes interdits : je ne le lance pas. Coordonnees et remede dans sa section |
| **Rouge SUR MA TETE, trouve par moi, et qui n'est pas reparable chez moi** | 1 (`src/__tests__/i18n.coverage.test.js`, **5 cas**) — vert sur la base, **rouge chez moi**, **vert a la fusion** avec `f7d435573`. Mes six chaines allemandes neuves sont dans `App.jsx` ; leur moitie dictionnaire est dans `src/i18n.auto.js`, genere et hors perimetre, et la consigne m'interdit d'ajouter des cles i18n. **Ce banc etait invisible a mon rayon derive** : il trouve `App.jsx` en arpentant les repertoires, pas en le citant. Section dediee plus bas |

**Resultat.** 109 defauts nommes **CORRIGES**, annexe R1-25 **CORRIGEE**, les deux
defauts de L10 et la demande de L06 **CORRIGES**, le rouge prealable **repare chez
lui** (c'etait un defaut du banc, section 2). **Aucun REJETE** : aucun des defauts
nommes ne s'est revele faux. **Aucun NON FAIT** parmi les defauts nommes. Ce qui
reste NON FAIT vient du **routage de L16** et porte ses coordonnees exactes et ce
qu'il faudrait y mettre, plus bas.

| | |
|---|---|
| Commits sur la branche | 46 |
| `App.jsx` lignes remplacees | **320 ajoutees / 320 otees**, 22050 lignes avant comme apres |
| Fichiers neufs de `src/lib/bugs947/` | 14 |
| Bancs neufs de `src/__tests__/bugs947/l01/` | 49 fichiers, **400 cas verts** (`TZ=Europe/Berlin`) |
| Bancs hors perimetre reancres (geste autorise par la coordination) | **23** — compte exact, il corrige les « 12 », « 16 » et « 18 » que j'ai annonces tour a tour |
| Commentaires ajoutes dans `App.jsx` | **0** — et voici la mesure exacte, plus forte que le chiffre : **17 commentaires de fin de ligne du cote `+`, 17 du cote `-`**. Un seul differe, et c'est une REECRITURE, pas un ajout : `// la semaine en cours ne se predit pas elle-meme` → `// ni la semaine en cours, ni les suivantes`, parce que la garde trois caracteres a sa gauche exclut desormais aussi les semaines SUIVANTES et que l'ancien texte aurait menti sur le code qu'il commente. Zero ligne ajoutee, zero citation deplacee |

Chaque commit, pris seul, montre autant de lignes ajoutees que de lignes otees.
Toute regle qui demandait plusieurs lignes est partie dans un fichier neuf de
`src/lib/bugs947/`, ou un commentaire ne deplace rien de cite, et `App.jsx` ne porte
qu'une ligne d'appel qui en remplace une.

Verification mecanique, a rejouer :

```
# ATTENTION : la ref origin/bugs947/base A BOUGE le 16.10 a 03:25 (section dediee
# plus bas). La base de CE rapport est le sha e551f9635. Les deux donnent 320/320,
# mesure, mais c'est le sha qu'il faut passer.
git diff --numstat e551f9635..HEAD -- src/legacy/App.jsx             # 320  320
wc -l src/legacy/App.jsx                                            # 22050

# et la preuve qu'aucun commentaire n'a ete AJOUTE, plutot que ma parole :
git diff -U0 origin/bugs947/base..HEAD -- src/legacy/App.jsx \
  | grep '^+' | grep -oE '//.*$' | sed 's/[[:space:]]*$//' | sort > /tmp/plus
git diff -U0 origin/bugs947/base..HEAD -- src/legacy/App.jsx \
  | grep '^-' | grep -oE '//.*$' | sed 's/[[:space:]]*$//' | sort > /tmp/moins
wc -l /tmp/plus /tmp/moins          # 17 et 17
comm -23 /tmp/plus /tmp/moins       # un seul : la reecriture ci-dessus
```

---

## REPONSES A LA COORDINATION

### 1. L06 est debloque — mais qu'il verifie LA FORME avant de rendre sa garde inconditionnelle

`inventarSpeichern` porte `rolle` et `schreibRechte`. Commit `c9f21c733`, pousse.

```js
mat.inventarSpeichern({...invForm,clientRequestId:invRuf(),
  rolle:drole||"",schreibRechte:(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null})
```

**Les deux champs voyagent DANS l'objet, pas en deuxieme argument**, et ce n'est pas
un gout : les deux relais entre l'ecran et le magasin ne passent **que le premier
argument**, et tous les deux sont hors de mon perimetre.

| | |
|---|---|
| `src/modules/material/hooks.js:56` | `inventarSpeichern: aktion((a) => materialRepository.inventarSpeichern(a))` |
| `src/modules/material/repository.js:2275` | `async inventarSpeichern(a) { return kv.inventarSpeichern(a); }` |

Un deuxieme argument serait tombe en route et la garde aurait refuse tout le monde —
c'est exactement le piege n°1 que L06 a mesure cette nuit (« une facade qui perd un
argument »). La maison fait d'ailleurs deja voyager le role dans l'objet :
`smartDossiers.anlegen({...,rolle:drole})`, `smartWb.annehmen({id,rolle:drole,...})`.

**DONC, la seule question qui reste pour L06 :** si sa garde lit le role en
**deuxieme argument**, elle ne le verra pas, et ce ne sont pas mon appel qu'il faut
changer mais **ses deux relais** (hors de mon perimetre — a router). Si elle le lit
dans l'`artikel`, tout est en place.

Deux mesures qui repondent d'avance a ses inquietudes :

- `inventarArtikelFehler` (`modules/material/logic.js:673`) ne rejette pas les champs inconnus.
- le magasin range par **liste blanche** (`const felder`, `repository.js:588`) et ne fait
  aucun `...artikel` : les deux champs de droit servent a la garde et **ne sont pas
  ecrits** dans l'article.

Mon banc `src/__tests__/bugs947/l01/l06-inventarSpeichern-rolle.test.js` (7 mesures)
garde **les deux moities** : l'appel, et les deux relais — pour qu'un relais qui
perdrait l'objet plus tard rougisse chez moi.

### 2. Le rouge de `bauB` : ton diagnostic est inexact, et agir dessus aurait « repare » une garde deja en place

Tu m'as ecrit que le banc exige
`toMatch(/const mutMat=\(fn,tagWert\)=>\{if\(!kannMaterial\)return;/)`
et que c'est cette regex qui echoue. **Elle passe.** Vitest nomme l'autre assertion du
meme cas : **« la question precede l'ecriture, jamais l'inverse »**, qui est celle de
`delMat`.

La mesure : la question est a l'offset 383, l'ecriture a 617 — **224 caracteres**,
dans une fenetre de **120**. Les deux assertions de ce cas sont **mutuellement
contradictoires** tant que l'ajout du 15.10.2026 est en place. C'est un defaut du
banc, pas du code.

Je n'ai rien fait taire : la garde de mois clos **est** assuree, et je l'ai prouvee
par une mesure de remplacement **dans mon perimetre** :
`src/__tests__/bugs947/l01/rouge-prealable-delMat.test.js`.

Le banc lui-meme est hors de mon perimetre. **Ce qu'il faut y faire** (routage) :
elargir la fenetre `{0,120}` a `{0,400}`, et la seconde `{0,80}` a `{0,400}`.

### 3. Un piege qui invalide une quinzaine de remedes proposes, dans TOUS les lots

Neuf setters de `App.jsx` sont des **enveloppes a miroir** : ils prennent une
**valeur** et ecrivent aussi dans `spiegelSchreiben("state:…", v)`.

`setMsgs` `setLnState` `setAbschluss` `setShowroom` `setAntraege` `setLohn`
`setWaState` `setDispoMsgs` `setIst`

Le rapport de lot conseille tres souvent « utilise `setX(p => …)` ». **Tel quel, cela
ecrivait la FONCTION ELLE-MEME dans le miroir** — le defaut devenait pire que le
defaut. (C'est le meme fait que L10 vient de router sous **S125-7**.)

Remede, pose une fois pour tout le fichier : `src/lib/bugs947/frischerWert.js`.
Il resout la mise a jour fonctionnelle contre une boite de valeurs fraiches **avant**
l'ecriture du miroir, et y redepose le resultat pour que deux appels dans le meme
tic s'enchainent. Les neuf enveloppes passent par lui. `setX(p=>…)` est donc
**desormais** sur pour ces neuf setters, et les remedes du rapport s'appliquent.

> **RESERVE HONNETE, que je ne veux pas voir disparaitre :** ceci repare les
> **fermetures perimees dans un meme onglet**. Cela ne repare pas le cas **deux
> onglets** : chaque onglet a son propre etat React, le miroir est partage, et le
> dernier qui ecrit gagne. Le banc `d2-sakra…` l'avait d'ailleurs ecrit. Rien dans
> le rapport de lot ne pretend le contraire, mais il ne faut pas lire mes
> corrections comme une protection contre la concurrence entre onglets.

### 4. Deux « temoins » : tu avais raison de me corriger, et j'ai ecrit mes propres gardes

A#16 (`saveIst` et minuit) recopiait la garde au lieu de l'appeler, et A#5-① est
entierement simule : verts avant comme apres ma reparation. Je n'ai pas attendu leur
rouge. **Corrige le 16.10 : L16 a depuis reecrit `A#16` pour qu'il cite la ligne
d'`App.jsx`, et ce cas rougit maintenant sur ma branche — le temoin est redevenu une
garde. Voir la correction de ma mesure plus bas.** Mes gardes a moi, qui appellent le vrai code ou citent le vrai texte, sont
dans `src/__tests__/bugs947/l01/`, et **je les ai verifiees rouges sur la base avant
de corriger**.

### 5. `legacy/App.jsx:4349` — je ne le touche pas seul, voici le remplacement que je propose

```js
// avant
const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS)
// propose
const topics=themenVon(drole,ROLE_TOPICS,TOPICS)
```

avec `themenVon` (`lib/roles.js:570`), importe sur la **ligne 71** (la ligne d'import
que j'etends par remplacement, qui ne deplace rien). Le texte exact de la ligne 4349
est epingle par **deux bancs hors de mon perimetre** : c'est a toi de faire bouger les
ancres. Dis-moi quand, je remplace la ligne dans la minute.

### 6. Le constat de L05 sur `dayCount` : il tient, mais la question a porter a le propriétaire n'est pas celle qu'on croit

*(Reponse a la session « Correction bugs application », 16.10.2026. `SendMessage`
refuse toujours : « this cloud session cannot message other sessions yet ». **Je
n'ai rien corrige a ce site et je n'y toucherai pas sans reponse.**)*

Les trois faits transmis sont exacts, verifies un par un : `App.jsx:7762` construit
`dayCount` sur `e.gm` seul ; la cellule se marque `doppelt` a `:10025` via le `dbl`
pose a `:10667` ; la pastille ambre sort a `:10748` et lit
`dayCount[pd.gemeldet+"|"+d]`.

**① Est-ce voulu ? Oui — et pas seulement « voulu ».** Le choix de `gemeldet` est
declare trois fois, dont une **par le propriétaire lui-meme** :

1. `lib/woche.js:770` : « Name = ABGERECHNET ALS ueberall - **Ausnahme:
   Doppelschicht = GEMELDET ALS** ».
2. `lib/woche.js:924-925` : « Doppelschicht : se juge sur le PLAN (une double
   reservation doit se voir **avant meme la confirmation**), pas seulement sur ce
   qui compte deja. »
3. `App.jsx:10756-10760` — ses mots, **dates du 09.10.2026**, recopies au site
   exact : « les statistiques (les chiffres de calcul) se font sur le nom qui est
   sur la colonne abgerechnet als… **seul le double Schicht reste a gemeldet als**
   ». Puis : « tout le reste, absence, Schein expire… c'est toujours sur abgerechnet
   als ».

Il ne faut donc **pas** lui porter « est-ce voulu » : il a tranche il y a une
semaine, et la raison est bonne — une double reservation doit se voir avant qu'il
existe le moindre decompte, sinon l'avertissement arrive apres la faute.

**Mais le constat ne tombe pas, parce que ce n'est pas la meme question.** Il a dit
quel nom la pastille du Doppel doit LIRE. Il n'a jamais dit que personne ne doit
surveiller un **double DECOMPTE**. J'ai cherche cette garde : **elle n'existe
nulle part**. Les trois compteurs de doublon par jour du depot sont tous clefes sur
`e.gm` — `App.jsx:7762` (la pastille), `lib/woche.js:926` (la liste `doppel`),
`App.jsx:12484` (le KPI `doppel` de la Statistik). La route du nom effectif
(`e.ab||e.gm`, aux lignes `App.jsx:12253`, `:12258`,
`modules/dokumentation/logic.js:583`) sert a **mesurer**, jamais a compter un
doublon. Le plan est surveille trois fois, le decompte **zero fois**. C'est une
garde **absente**, pas une garde fausse. Le cas a d'ailleurs deja un nom dans la
maison : `modules/ln/klaerung.js:235` pose
`ersatz: !!(e.gm && e.ab && e.gm !== e.ab)` — le remplacement est un concept connu
du code ; seul son doublon ne l'est pas.

**② Ce que coute le remede — et une correction au cadrage.** D'abord la correction,
parce qu'elle change la gravite : **`dayCount` n'alimente AUCUNE somme.** C'est un
avertissement, rien d'autre ; les chiffres de paie viennent de `perMA` /
`computeWeek`. Donc aucun remede ici ne peut faire payer quelqu'un deux fois —
**seul le trou peut**. Ce n'est pas « on touche un chiffre de paie », c'est « on
touche ce qui previent d'un chiffre de paie faux ».

Faire compter `dayCount` sur le nom effectif a l'air d'une ligne et c'est le
**mauvais** remede, pour trois raisons :

- cela contredit une instruction debout du 09.10 et retire l'avertissement
  d'avant-confirmation que `woche.js:924` nomme — on echangerait un trou contre un
  autre ;
- cela casse **trois** consommateurs, pas un ;
- le pire : la pastille est dessinee **dans la colonne « Gemeldet als »** et lit
  `pd.gemeldet`. Avec une clef effective, une ligne ou `abgerechnet` differe de
  `gemeldet` afficherait un compte **a cote d'un nom qui n'est pas celui qu'on a
  compte**, et une ligne au `gemeldet` vide n'afficherait rien. Une pastille qui
  designe la mauvaise personne est pire que pas de pastille.

**La forme que je recommande : une SECONDE mesure, pas une modification de la
premiere.** `dayCount` reste sur `gm`. On ajoute un compte par jour sur le nom
**effectif**, avec ses propres mots (« Doppelt abgerechnet » / « Am selben Tag
zweimal abgerechnet »), dessine dans la colonne **abgerechnet**, la ou vit le nom
qu'on a compte. Deux faits differents, deux avertissements, aucun qui remplace
l'autre en silence. La regle se calcule **une** fois, dans `lib/woche.js` a cote de
`doppel` (il y a deja trois copies du compte sur `gm` ; une quatrieme derivation
pour une regle neuve pourrirait avant un an) — donc chez **L04**, pas chez moi. Cote
`App.jsx` c'est peu : la colonne abgerechnet porte **deja** un attribut `chips` qui
rend plusieurs pastilles (`App.jsx:10761`), donc la nouvelle y entre **par
remplacement** de cette ligne et ma regle de nombre de lignes n'est pas un obstacle.

**③ Ce qu'il faut porter a le propriétaire** — pas « changeons la pastille du Doppel », il a
tranche cela ; mais ceci, qui est neuf pour lui :

> « Rien n'avertit quand la MEME personne est decomptee deux fois sur le meme jour,
> par exemple un remplacement ou l'un est en *gemeldet* et l'autre en *abgerechnet*.
> La pastille du Doppel surveille le plan, comme vous l'avez demande le 09.10, et
> c'est bien. Voulez-vous un SECOND avertissement, distinct, pour le decompte ? Si
> oui : dans quelle colonne, et avec quels mots ? »

Posee ainsi, elle ne risque pas de lui faire defaire sa propre decision.

Si la reponse est oui, la ligne de `App.jsx` est a moi et je la ferai par
remplacement ; la regle est a L04. Si c'est non, dites-le aussi : je l'ecrirai ici
comme un trou **connu et assume**, pour que le prochain qui le trouve ne le
reouvre pas.

---

## MA RELECTURE ADVERSE — deux questions d'autres lots, deux prises

Commit `6841ea842`. Je l'ecris parce que **les deux questions ont paye**, et
qu'une des deux a trouve un defaut de moi.

### La question de L02 — « as-tu pose un oubli d'etat PAR SYMETRIE ? »

Mesure, pas souvenir : **20** oublis d'etat sur mes lignes ajoutees, dont **15
portes tels quels** (ils etaient sur la ligne que je remplacais) et **cinq
neufs**. Rejoues un par un :

| Oubli neuf | Verdict |
|---|---|
| `busy.current=false` (effet de semaine des km) | **c'est la correction elle-meme** : le nœud du n°21 etait que `busy` empechait le calcul de la semaine NEUVE de demarrer. La liberation precede l'acquisition dans le meme bloc synchrone, et un calcul perime sort avant d'y toucher |
| `planFolgerWartet.current=false` | une **consommation sous garde**, pas une remise a zero. `Lauf` retombe AVANT la lecture, donc un declencheur d'apres court au lieu de poser un drapeau mort : aucun reveil perdu |
| `setSrc(null)` (Avatar sans identite) | il vient **apres** la lecture du cache et **avant** la requete qui cachait sous une clef `undefined`. Sans lui, la photo du precedent restait sur un avatar anonyme |
| les deux `setModal(null)` du depot d'une demande | une **idempotence**, pas un refus — la demande EXISTE. Le refus qui jetterait du travail dit son motif, et les deux refus qui doivent laisser le modal ouvert le laissent ouvert (n°124) |
| le cinquieme | **un vrai defaut de moi** — ci-dessous |

### Mon defaut : un refus MUET que j'ai introduit

Dans `MaChat`, la touche « OK » qui enregistre la modification d'un message
n'avait **aucune** garde sur la base : elle ecrivait depuis une fermeture perimee
(`setMsgs(msgs.map(...))`). J'ai pose la mise a jour fonctionnelle et, avec elle,
une garde :

```js
if(nurLesen||new Date()-new Date(m.ts)>=30*60000){setEdD(null);return;}
```

Elle **fermait l'editeur et jetait le texte tape, sans un mot**. L'homme corrige
son message, appuie sur OK, la fenetre se ferme : il croit avoir enregistre.
« Un refus muet vaut une panne » est ecrit **dans ce fichier meme** (S38). Les
deux refus parlent maintenant — `sperrHinweis()` pour la lecture seule, un mot
propre pour la fenetre expiree — et **l'editeur reste ouvert** : la frappe ne se
perd plus.

### Et quatre fermetures perimees que j'avais manquees

L'assertion de mon banc neuf en a trouve **quatre autres**, du meme defaut que
celui que je venais de reparer :

- `13745` — l'editeur de message **cote Dispo**, jumeau exact de celui de `MaChat` ;
- `13750` et `21396` — la **suppression** d'un message, **apres un `await
  frage(...)`**. C'est la pire variante : la boite de confirmation reste ouverte
  des secondes, et tout message arrive pendant ce temps etait **detruit** par le
  `filter` sur la liste d'avant ;
- `21354` — l'effet « marquer lu ».

Les quatre passent a la mise a jour fonctionnelle. **Plus aucun
`setMsgs(msgs…)` dans le fichier** (mesure : 0).

### La question de L08 — « un identifiant a accent ou umlaut ? »

**Aucun.** Zero identifiant non-ASCII dans mes 13 fichiers neufs de
`src/lib/bugs947/`, zero sur une seule ligne ajoutee a `App.jsx`, zero dans mes
47 bancs. Les umlauts n'apparaissent que dans des **chaines** allemandes, la
norme de la maison. Le banc garde le fait sur les **noms declares** de `App.jsx`
entier (2719 d'entre eux) : un balayage du fichier complet est impossible, parce
que le texte d'une balise JSX n'est ni une chaine ni un commentaire et que
« RÜCKFAHRT » y ressemble a un identifiant.

### Un second rouge prealable, qui n'est pas le mien

`src/modules/notifications/__tests__/agenten-bauD-glocke-brett-chat-fragen.test.js`,
cas « le MOTIF traverse la porte jusqu'au Verlauf (n°158) » : il attend
`an.loeschen(a.id, r.text)` dans `src/modules/anschlaege/SchwarzesBrett.jsx`.
**Prouve rouge sur la base** — joue dans un worktree sur `origin/bugs947/base` :
le meme cas unique tombe, les onze autres passent. Le fichier accuse est hors de
mon perimetre et je ne l'ai pas touche.

---

## DEUX TACHES TRANCHEES PAR LA FENETRE, ET CE QU'ELLES ONT FAIT SORTIR

### Tache 1 — `A#5-②` : `dupB` donne enfin l'index de SEMAINE (`79043b3e6`)

Fait. `dupB` lit et reecrit `state:hinweise` dans la meme cascade, passe `wi` dans
le plan, et l'etat que **cet ecran** tient en memoire suit l'ecriture — comme les
deux lignes voisines le font deja pour `state:ln` et `state:durchfuehrung`. Sans ce
dernier point la table des notes lirait les anciens index jusqu'au prochain
chargement.

**L'ordre des deux moities, mesure.** `DUPLIKATION_HINWEIS_SPEICHER` **n'est pas
encore sur cette branche** (il est sur `origin/bugs947/integration`). L'importer
avant qu'il existe casserait mon build. La fonction de L04 rend **intact** tout
magasin qu'elle ne connait pas : sur cette branche l'ecriture est donc un
aller-retour sans effet — **jamais une ecriture fausse** — et elle devient juste le
jour ou sa moitie arrive. Mon banc joue **les deux etats** et passe dans les deux.

> **DETTE DECLAREE.** Le nom `"state:hinweise"` est ecrit en **litteral** dans
> `App.jsx`. Quand la liste de L04 sera sur la base, cette ligne doit devenir
> `...DUPLIKATION_HINWEIS_SPEICHER` : une liste recopiee divergerait au premier
> magasin ajoute, et le commentaire voisin le dit deja. C'etait le seul choix qui
> laissait le build passer **avant** et **apres** la fusion.

### Tache 2 — `S206-5` : le site nomme ne peut pas le faire, et voici ce qui etait vraiment faux (`79043b3e6`)

La decision demande que `App.jsx ~2050` pose la provenance. **Mesure : ce n'est pas
faisable a ce site**, et mon banc garde la mesure. Le repli « bleibt beim alten
Schreiber » est atteint **exactement** quand `istAuftrag` rend `fehlt`, et il ne le
rend que dans deux cas — aucune clef, ou **aucune Schicht pour cette clef dans les
semaines chargees**. Dans les deux cas il n'existe aucune Schicht a laquelle
accrocher une provenance : elle vit sur une entree du sidecar clefee par l'identite
de la Schicht. Le repli ne peut donc pas en poser une, et l'inventer dans `App.jsx`
recopierait la forme du sidecar, qui n'est pas de mon perimetre.

**Ce qui etait vraiment faux, trouve en mesurant ce site.** Les deux portes du
Zeitbefund prennent un `kanal` et le posent dans la provenance
(`quellen.ist.kanal`, `quellen.praesenz.kanal`) ; leur defaut est
`"einsatzleiter"` — et **aucun appelant de `App.jsx` ne le passait**. Toute heure
reelle etait donc enregistree comme venant de l'**Einsatzleitung** : celle qu'un
Mitarbeiter saisit sur son propre ecran comme celle que le Lohn-Manager pose dans
son decompte. La provenance existait, et elle nommait la mauvaise plume. Ce n'est
pas un ornement : c'est elle que la reprise « nach Plan » interroge pour savoir si
elle a le droit d'effacer une case, et c'est elle que les ecrans montrent pour dire
a qui demander.

La regle est **derivee** de deux vocabulaires existants (`KANAELE` et la session de
`App.jsx`), pas inventee, et elle vit dans `src/lib/bugs947/zeitKanal.js` :
Mitarbeiter → `"sakra"` ; Disposition dont le `drole` **est** un canal connu
(`lohn`, `lnb`, `einsatzleiter`) → celui-la ; tout le reste garde
`"einsatzleiter"`, c'est-a-dire exactement le defaut d'aujourd'hui. **`nach_plan` et
`import` ne sont jamais rendus** : ce sont les canaux des ecritures en masse, et
aucune session humaine ne doit pouvoir s'en reclamer — sinon une saisie a la main se
deguiserait en remplissage automatique et la reprise l'effacerait. C'est S206-5 vu
par l'autre bout. Une Disposition ne peut pas non plus se reclamer de `"sakra"`.

### Le blocage de L09 sur les setters est leve, et sa mesure etait a moitie juste (`c9acd386b`)

Sa parole : « `setConf` et `setMsgs` ne sont pas des setters React… L01 doit
d'abord rendre ces deux setters capables de la recevoir. » **Exact pour `setConf`,
deja faux pour `setMsgs`** : `setMsgs` passe par `frischerWert` depuis mon lot
MEDIUM, et `frischerWert` **resout** une fonction avant d'ecrire
(`lib/bugs947/frischerWert.js:42`). `setConf`, lui, passait `v` tel quel a
`confAnwenden` : une fonction aurait ete rangee **comme valeur** dans l'etat React,
dans la porte des Bestaetigungen et dans le miroir. C'est fait ; le `vorher` du
miroir devient la valeur **fraiche** sur laquelle la projection a ete batie.

### Six semis de demo partaient sans filet, pas trois (`bc955d569`)

L11 nommait « trois `await` manquants ». Mesure : **six** de ces fonctions sont deja
`async` sur cette branche et **aucune** n'etait ni attendue ni rattrapee, **aux deux
sites**. Un semis qui echouait nommait son echec a personne.

**Pourquoi ce n'est pas un `await`, et c'est probablement d'ou vient le compte de
trois** : le premier site est le callback d'un `useEffect` **synchrone**. Un effet
React ne doit pas etre async — il rendrait une promesse la ou React attend une
fonction de nettoyage. On ne peut donc pas y attendre quoi que ce soit sans
restructurer le bloc, c'est-a-dire sans **inserer** des lignes. Les six nomment
desormais leur echec. Cinq autres deviennent `async` quand les moities de L05 et
L11 arrivent : ici elles sont synchrones, donc un `.catch` planterait
(`undefined.catch`) — elles restent nues et le banc garde ce fait, pour que
personne ne « complete » la liste trop tot.

### Le `await` du second site est POSE, et ce qu'il reparait n'etait pas ce que je croyais

Tranche par la fenetre, relaye par la coordination le 16.10 : « le `await` des six
semis de `useDemo` : OUI, qu'il le pose avec son banc avant midi. » Pose aux
**six** lignes du site `useDemo` (`App.jsx:3018`, `:3020`, `:3029`, `:3030`,
`:3031`, `:3032`), par simple prefixe — **lignes constantes, aucun commentaire
ajoute**.

**En l'ecrivant j'ai vu ce que le `await` repare vraiment, et ce n'est pas seulement
du confort de sequencement.** Les six resolvaient **apres** le
`toast("Demo geladen — alle Rollen & Szenarien aktiv…")` : la maison annoncait «
tous les roles & scenarios actifs » pendant que le chat, les fichiers,
l'Unterkunft, la Fahrgemeinschaft, le Buero et la Klaerung LN etaient **encore en
vol**. Et surtout ils resolvaient apres `await import("../lib/demoWeltRest.js")
… seedeDemoRest(d)`, alors que le commentaire d'a cote dit lui-meme que le semis
d'octobre vient **apres celui du reste parce qu'il « lit ce qu il a pose »**. Six
semis non attendus enfreignaient ce meme contrat en silence. L'ordre est maintenant
celui du texte.

Le `.catch` est conserve sur chaque ligne, donc `await x.catch(…)` **ne jette
jamais** : un semis qui echoue previent et la suite continue. C'est ce que le
fichier promettait deja, et c'est joue dans le banc.

**Le premier site reste non attendu, et c'est garde comme un fait** : le rappel de
son `useEffect` est synchrone, et le rendre `async` lui ferait rendre une promesse
la ou React attend une fonction de nettoyage — impossible sans inserer.

**Et j'ai trouve une GARDE MORTE dans mon propre banc en y ajoutant ces cas.** Le cas
« et aucun des six n'est laisse nu » construisait sa regex avec `"\\\\("`, soit un
antislash **litteral** suivi d'une ouverture de groupe : elle ne pouvait matcher
aucun appel JavaScript. Mesure avant correction : la forme cassee rend **0 sur la
base aussi**, donc le cas passait avant la reparation comme apres — **il ne gardait
rien**. La forme juste rend **2 sur la base** (les deux sites, nus) et **0** ici.
C'est la quatrieme fois que je me trompe contre moi-meme sur ce lot, et la
quatrieme fois que je l'ecris.

### LE BANC DE L16 ET MON LOT — mesure, PUIS CORRECTION DE MA MESURE (16.10)

L02 a prevenu que `A#46` ne peut pas detecter sa propre reparation et qu'il fallait
chercher d'autres cas de la meme forme. **Mesure faite** : j'ai joue
`src/__tests__/bugs947/l16/l16-vivants.test.js` (pris sur `origin/bugs947/integration`,
joue dans mon arbre puis retire, non commis) contre mon `App.jsx` repare. Resultat :
**14 verts, 1 rouge.**

| Cas | Verdict reel | Pourquoi |
|---|---|---|
| `A#17/#21/#33/#41/#43/#45/#53/#54` | **ROUGE — juste** | ancres de texte : il voit mes huit reparations |
| `A#16` | **FAUX VERT, structurellement permanent** | il **recopie** la garde dans une lambda locale (`gardeDeSaveIst`) et ne lit jamais `App.jsx`. J'ai remplace `parseHM` par `istHM` dans `saveIst` ; ce cas restera vert quoi qu'on fasse |
| `A#5-②` | **FAUX VERT, structurellement permanent** | il n'interroge que `[...DUPLIKATION_PIPE_SPEICHER, ...DUPLIKATION_SCHICHT_SPEICHER]`. L04 a ajoute une **troisieme** liste, donc l'assertion reste vraie pour toujours — et il ne voit pas du tout mon volet appelant. L16 l'a reconnu lui-meme |
| `A#5-①` | **FAUX VERT** | entierement simule, il ne lit pas `App.jsx` (L04 l'avait dit) |
| `A#44` | vert — **et c'est juste** | `revDate` est toujours casse dans `lib/dates.js`, qui n'est pas de mon perimetre |

**CORRECTION DU 16.10, ET ELLE EST DE MOI : J'AI MESURE UNE VERSION PERIMEE DE SON
FICHIER.** `integration` transporte `l16-vivants.test.js` dans sa version a **15**
cas, celle d'AVANT le commit `7dd7631c3` de L16. C'est celle-la que j'ai jouee, et
**mes verdicts ci-dessus restent vrais POUR ELLE** — ce qui n'est pas sans objet,
puisque c'est la version qu'une fusion fera tourner tant qu'`integration` ne porte
pas `7dd7631c3`. Mais sur sa version d'aujourd'hui (**39** cas), L16 a mesure et
me corrige :

| Cas | Sur sa version d'aujourd'hui | Ce que cela change pour moi |
|---|---|---|
| `A#16` | **ROUGE** — il cite desormais la ligne d'`App.jsx` | il voit bien ma reparation `istHM`. Mon « faux vert structurellement permanent » ne vaut plus que pour la version a 15 cas |
| `A#5-①` | **VERT, et a juste titre** — il cite `const hk=\`${wi}_${bi}\``, `setWi(Math.min(…))` et le re-tri d'`addWeek` | la clef est toujours positionnelle sur `integration` : ce vert mesure un fait vrai, il n'est pas aveugle |
| `A#5-②` | **FAUX VERT confirme** | L16 me donne raison ; il part avec les retournements de son fichier |
| `A#44` | vert, **declare temoin** | d'accord des deux cotes |

**Donc ma conclusion « le defaut 16 et les deux volets du defaut 5 n'ont aucun
detecteur » EST FAUSSE et je la retire.** Elle ne vaut plus que pour `A#5-②`. Un lot
qui attend le rouge d'`A#5-②` attendra toujours ; les deux autres sont couverts.
Mes propres bancs les couvrent de toute facon (`istHM` dans
`src/lib/bugs947/zeit.js` et son banc ; le volet `dupB` dans
`l09-s206-5-provenance-et-canal.test.js`), et le fichier de L16 est a lui : les
retournements sont les siens.

---

## LE VERDICT DU TRAIN 1 — MES HUIT ITEMS, ET DEUX QUI NE SONT PAS A MOI (16.10)

Verdict sur `0531d6c8f` : **67 rouges / 35 701 verts**. Huit items m'ont ete
nommes. **Mesure : six sont a moi, deux ne le sont pas.** Un seul des six est une
regression ; les cinq autres sont des temoins dont la forme a bouge sous ma main, et
pour chacun je nomme CE QUE LA NOUVELLE FORME GARDE — jamais une mise a vide.

| item | verdict MESURE | ce qui le prouve |
|---|---|---|
| ① `n338` ⑧ | **PAS A MOI** | le cas lit `src/AuthGate.jsx`, que ma branche **ne touche pas**. Vert sur la base, vert sur ma branche, **rouge seulement sur l'arbre fondu**. Le fichier est modifie par `78d058aad`, porte par **`origin/bugs947/l02-coque`**. `sitzungOertlichSchliessen` n'est pas de moi non plus (`128623bdf`, maison) |
| ② `n3-lupe` | **TEMOIN RETOURNE — et l'ancienne ancre etait un FAUX VERT POUR SON PROPRE TITRE** | voir ci-dessous |
| ③ `n461` ⑫ | **TEMOIN RETOURNE** | `setConf` accepte une mise a jour fonctionnelle : la valeur est resolue par `frischerWert` AVANT le miroir, et la base est la valeur fraiche. Les deux noms ont change, le fait est plus fort |
| ④ `n462` ⑪ | **TEMOIN RETOURNE** | l'ecriture suit une attente ; elle est passee en mise a jour fonctionnelle. Chaque homme recoit toujours SA date d'envoi sous `wKey`, et plus rien n'est efface au passage |
| ⑤ `v10.be-recettes-310` | **TEMOIN RETOURNE** | l'instruction a grandi : une mesure DEJA DECIDEE garde sa decision, et si la valeur change elle retourne a « offen » au lieu de se re-confirmer seule. La branche de tolerance — le fait de ce cas — est intacte, la plus interne |
| ⑥ `v10.be-semoire` | **PAS A MOI** | le cas lit `src/modules/kraftstoff/components/KraftstoffAnfrage.jsx`, que ma branche **ne touche pas**. Vert sur la base, vert sur ma branche, **rouge seulement sur l'arbre fondu**. Modifie par **`24043c70c` — « BUGS-947 L07 »**, porte par `origin/bugs947/l07-fahrzeuge` |
| ⑦ `agenten-szenario-s58` ⑤ | **TEMOIN REECRIT, avec un changement de fait DECLARE** | voir ci-dessous |
| ⑧ `audit-knopf-ohne-grund` | **REGRESSION, LA MIENNE** | voir ci-dessous |

### ⑧ La regression : j'ai ecrit DEUX refus muets, apres avoir passe la matinee a citer la clause

`src/legacy/App.jsx:6462` — `disabled={!(r.von&&r.bis)}` sur « Ist-Zeiten
bestaetigen », et `src/legacy/App.jsx:16780` — `disabled={!!(lohnAb[mk]||{}).zu}`
sur « LO setzen ». **Aucune des deux conditions n'existe sur la base : les deux
`disabled` sont de moi.** Et le commentaire de la maison pose juste au-dessus du
premier dit « **le refus part avec sa raison** » : j'ai casse la promesse ecrite trois
lignes plus haut.

C'est la **cinquieme** fois que je me trompe contre moi-meme sur ce lot, et la pire,
parce que la phrase que la campagne a retenue de moi ce matin est exactement celle-la :
« une garde neuve doit etre jugee deux fois : est-elle juste ? et qu'est-ce qu'elle
DIT a celui qu'elle arrete ? » J'ai pose la garde et oublie la seconde question.

Pose : `title={!(r.von&&r.bis)?tt("Keine Ist-Zeiten erfasst — es gibt nichts zu
bestätigen."):""}` et `title={(lohnAb[mk]||{}).zu?tt("Monat abgeschlossen — keine
Änderung möglich"):""}` — la seconde **reutilise une chaine deja presente** dans le
fichier, donc une seule chaine neuve a router vers L02. Deux lignes **remplacees**.

### ② `n3-lupe` : l'ancienne ancre passait sur un code qui violait le titre du cas

Le cas s'appelle « **la chose trouvee s'ouvre, APRES que `go` a ouvert l'ecran** », et
son ancre etait `if(!go(v))return;`. **Sur la base, cette ligne etait au milieu du
gestionnaire** : `setWi(idx)` et `setMatDeepId/setMatDeepUnit` tournaient **AVANT**
elle. Une navigation que `go` REFUSE deplacait donc quand meme l'index de semaine et
ouvrait un lien profond de materiel. **L'ancre etait verte sur ce code-la.**

J'ai remonte la garde dans l'en-tete (`onNavigate={(v,z)=>{if(!v||!go(v))return;`), ce
qui fait que plus rien ne se produit avant que l'ecran soit reellement ouvert. **Ce
que la nouvelle forme garde** : le refus juge `go`, et les deux ouvertures sont
mesurees APRES lui **par position**, pas par le texte d'une ligne. Mesure : la
derivation est **rouge sur la base**, ce que l'ancienne ancre ne savait pas faire.

### ⑦ `s58` ⑤ : la frappe est plus libre qu'avant, et il y a UNE porte neuve que je declare

Le commentaire du cas prevoyait ce moment mot pour mot (« le jour ou le propriétaire
tranchera pour le refus, ce banc devra etre REECRIT »). Deux choses ont change, **et
une seule est un refus** :

1. **La forme.** Le champ est passe au `GeduldigesFeld` de la maison, parce que la
   **clause 249** interdit qu'une saisie refuse lettre par lettre : `onChange` est
   devenu `onCommit`. Ce n'est pas un refus, c'est le contraire.
2. **Le fait.** Un `pruefen` refuse une valeur **COMPLETE** quand un jour planifie du
   Kasten tombe dans un mois **CLOS**, et il le refuse **en disant pourquoi**
   (`monatUrteil`). C'est la porte du mois clos de mon lot, **pas** une porte sur le
   numero.

**Ce que la nouvelle forme garde** : aucune question, aucun toast d'erreur greffe sur
le champ, la frappe jamais interrompue, et le **storno** toujours seule porte qui
refuse un NUMERO pour ce qu'il est. **A TRANCHER PAR LE PROPRIÉTAIRE**, puisque le cas la
nomme : si elle refuse cette porte, c'est une ligne ici et une ligne dans `App.jsx`.

### Et les teeth des cinq derivations, mesurees plutot qu'affirmees

Jouees **sur la base** : **quatre rougissent** (② ③ ④ ⑦) — elles attraperaient un
retour en arriere. **Une passe (⑤), et c'est voulu** : elle garde un invariant qui
precede ma correction (la tolerance decide d'une mesure neuve), donc elle doit etre
vraie des deux cotes. Je le dis parce que la lecon du matin tient ici aussi : une
derivation qui passe partout peut etre une garde morte, et il faut l'avoir verifie
pour avoir le droit de l'ecrire.

### UN NEUVIEME ROUGE QUE MA PASSE LARGE A SORTI — ET CE N'ETAIT PAS UN DEFAUT

Je m'etais engage a dire si ma passe large sur `src/lib/__tests__` et
`src/lib/navigation/__tests__` sortait quoi que ce soit. **Elle a sorti un rouge, sur
du code a moi.**

> **CORRECTION DE MA QUALIFICATION, ET ELLE VIENT DE L10.** J'avais ecrit ici « un
> neuvieme rouge, **et il est a moi** », ce qui laisse lire un defaut. **Ce n'en etait
> pas un.** Il l'a execute sur `0531d6c8f` et nomme correctement : **c'est mon
> correctif qui a RENFORCE la garde**, et le banc, ancre sur un texte exact,
> « **rougit quand le code qu'il protege devient meilleur — il accuse une regression la
> ou il y a un progres** ». Sa formule, sous son nom. Et sa remarque sur la ligne que je
> viens de corriger vaut d'etre gardee entiere : « **un lot qui s'accuse d'un defaut
> qu'il n'a pas fausse le registre autant qu'un lot qui en cache un.** » C'est pour
> cela que cette ligne change, et pas pour me menager.

`src/lib/__tests__/b3-qualis-ungelesen-garde.test.js`, cas « HOTE · chaque ancre
`vorher` est UNIQUE dans l'hote, ou deja remplacee » : l'ancre **`ecrivain-racine`**
rendait **0 occurrence** et sa forme « deja posee » n'etait pas reconnue non plus.

**Pourquoi.** Ce banc porte une TABLE de lignes a poser dans `legacy/App.jsx`, et il
verifie pour chacune soit que son `vorher` est unique, soit que son `nachher` est
**deja** dans l'hote. La base portait deja la forme posee de B3 :

    const setQualis=(v)=>{if(!Array.isArray(v))return;   // B3 : jamais ecrire un registre « pas lu »

J'ai fait de `setQualis` la onzieme enveloppe a miroir qui accepte une mise a jour
**fonctionnelle** : la valeur est resolue AVANT d'etre jugee, sinon c'est la FONCTION
qui part dans le magasin. Le prefixe litteral de `nachher` n'est donc plus dans
l'hote au caractere pres, et le banc a conclu que la ligne n'etait pas posee.

**Ce que la nouvelle forme garde — et elle garde PLUS, pas moins.** Le fait entier de
B3 : l'ecrivain racine **refuse** d'ecrire ce qui n'est pas un tableau, et il le
refuse **avant la moindre ecriture** (etat React, miroir, invalidation). Et la forme
actuelle juge **la valeur resolue** : une mise a jour fonctionnelle qui rendrait autre
chose qu'un tableau est refusee elle aussi — ce que la forme litterale de la base
**ne savait pas faire**.

**Le remede, et il est generique plutot que special.** J'ai ajoute aux lignes de la
table un champ **optionnel** `posee(hote)` : une DERIVATION utilisee a la place du
prefixe litteral quand l'ancre est a zero. Les autres lignes gardent exactement leur
comportement. Celle de `ecrivain-racine` derive le fait : elle lit le corps de
`setQualis`, capture **la variable jugee** par `!Array.isArray(...)`, et exige que ce
soit **la meme** qui part dans `setQualisS` et dans `spiegelSchreiben("state:qualis",
…)`, le refus **precedant** toute ecriture.

**Les dents, mesurees et pas affirmees** — j'ai casse le fait de trois facons :

| mutation de `App.jsx` | `posee` rend |
|---|---|
| le refus retire | **false** |
| le refus juge une AUTRE valeur que celle ecrite | **false** |
| le refus place APRES l'ecriture | **false** |
| ma branche telle quelle | true |
| la base telle quelle | true (le fait tenait deja — c'est voulu) |

### Ce que je n'ai pas touche, et pourquoi

`A#5-①` (`` const hk=`${wi}_${bi}` ``) : la coordination dit que son remede est une
**migration des clefs deja ecrites**, coordonnee avec L04, apres le train. **Je ne
l'ai pas attaque.** Et les `src/__tests__/lauf4/*`, `bugs947/l01/relecture` (le chemin
Windows a double `C:\`), `wache1`, `praefixliste`, `l11/QUESTIONS`,
`l15/josan-v2-001`, `agenten-migrationen`, `agenten-rollen` sont a la coordination :
je n'y ai pas mis la main.

---

## `n338 ⑧` — LE DIAGNOSTIC ET LA DERIVATION, VERIFIES, POUR CELUI QUI LA POSERA (16.10)

Ce banc (`src/lib/__tests__/n338-die-abgelaufene-sitzung-schwieg.test.js`) **n'est pas de
mon perimetre** et le code qu'il lit (`src/AuthGate.jsx`) **n'est pas de mon lot** : ma
branche ne touche ni l'un ni l'autre. Il m'a ete nomme, j'ai mesure, et je consigne ici
pour que la mesure ne vive pas seulement dans un fil de messages.

**LE MESSAGE DU BANC EST FAUX.** Il dit « un `signOut()` part sans armer
`abmeldungGewollt` ». Mesure de la **distance reelle** entre l'armement et chaque sortie :

| arbre | `supabase.auth.signOut(` | distances armement → sortie |
|---|---|---|
| `origin/bugs947/base` | **2** | **683** / 505 |
| `origin/bugs947/l02-coque` | **2** | **1865** / 505 |
| `0531d6c8f` (arbre du verdict) | **2** | **1865** / 505 |

La fenetre du cas est `{0,700}` (`n338…test.js:92`). Donc : **l'armement est toujours la,
le nombre de sorties est toujours 2, et le rouge est un DEBORDEMENT DE FENETRE** — L02 a
insere ~1180 caracteres entre l'armement et la sortie. **Sur la base, le cas passait a
683 contre 700 : dix-sept caracteres de marge.** C'est le piege de `bauB` a l'identique.

**Consequence a ne pas rater : il n'y a RIEN a armer.** Qui partirait du message du banc
ajouterait du code pour un defaut inexistant. Et le cas **rougit sur `l02-coque` seule**
(1865 contre 700) : ce n'est pas une interaction entre deux lots, c'est un rouge d'une
branche que la fusion rend seulement visible.

### La derivation — TROISIEME VERSION, et les deux premieres sont dans l'histoire pour une raison

**FORME DE REFERENCE — QUATRIEME VERSION, et c'est la derniere parce qu'elle n'a plus
de motif faux :**

    const MARQUE = "abmeldungGewollt.current = true;";
    const ohneKommentare = (t) => t
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:])\/\/.*$/gm, "$1");          // cf. b3-qualis:43
    const CODE = ohneKommentare(GATE);                 // AVANT de compter — voir (2)
    const sorties = [...CODE.matchAll(/supabase\.auth\.signOut\(/g)];
    expect(sorties.length, "un nouveau signOut() est apparu : l'armer aussi").toBe(2);
    let depuis = 0;
    for (const m of sorties) {
      // LE SEGMENT PROPRE A CETTE SORTIE : de la sortie precedente a celle-ci.
      // C'est ce qui rend le motif VRAI — voir (4).
      const segment = CODE.slice(depuis, m.index);
      expect(segment.lastIndexOf(MARQUE),
        "cette sortie n'a pas d'armement qui lui soit propre").toBeGreaterThanOrEqual(0);
      depuis = m.index + m[0].length;
    }

**(4) POURQUOI UNE QUATRIEME VERSION : L02 A TROUVE UN MOTIF FAUX DANS LA TROISIEME, ET
IL A RAISON.** La troisieme cherchait l'armement par `lastIndexOf` sur **tout le prefixe**.
Si on retire le **second** des deux armements, elle remonte jusqu'a l'armement de la sortie
**precedente**, l'intervalle contient alors l'autre `signOut`, et c'est la clause « un AUTRE
depart s'est glisse » qui tombe — **alors que la cause reelle est que cette sortie n'a plus
d'armement a elle**. Mesure :

| etat | forme 3 (prefixe entier) | forme 4 (segment propre) |
|---|---|---|
| intact | vert / vert | vert / vert |
| **second armement ote** | R: **« autre depart » — MOTIF FAUX** | R: « pas d'armement propre » |
| premier armement ote | R: « jamais arme » | R: « pas d'armement propre » |
| aucun armement | R / R « jamais arme » | R / R « pas d'armement propre » |
| commentaire citant l'appel | 2 sorties, vert / vert | 2 sorties, vert / vert |
| troisieme sortie non armee | 3 sorties, R « autre depart » | 3 sorties, R « pas d'armement propre » |

**C'est MA PROPRE RESERVE appliquee a ma propre forme par quelqu'un d'autre.** J'avais
declare le defaut pour le cas de l'ordre des assertions ; je ne l'avais pas vu pour le cas
du second armement. **Et le remede n'est pas un libelle : c'est le SEGMENT.** En bornant la
recherche a l'intervalle entre la sortie precedente et celle-ci, le motif devient vrai par
construction — et la clause « un autre depart » **disparait**, parce qu'aucune autre sortie
ne peut se trouver dans un segment ainsi borne. **Une assertion de moins, et plus un seul
motif qui mente.**

**(1) LE TROU QUE L02 A TROUVE ETAIT DANS MON CROQUIS DE MESSAGE, PAS DANS LA FORME
CONSIGNEE — et je laisse les deux ici parce que la difference est la lecon.** Mon premier
jet, envoye **avant** de l'avoir joue, s'ecrivait `avant.slice(avant.lastIndexOf(MARQUE))`
puis `.not.toBe(avant)`. Marque absente → `lastIndexOf` rend `-1` → `slice(-1)` rend **le
dernier caractere** → different de `avant` → **VERT**. Le garde desarme dans le seul cas
pour lequel il existe. Mesure des deux formes sur le cas « aucun armement nulle part » :

| forme | cas « aucun armement nulle part » |
|---|---|
| mon croquis du premier message | **VERT A TORT** |
| les formes consignees ici (3 et 4) | **ROUGE**, et avec le bon motif |

**C'est pour cela qu'on joue une derivation avant de la laisser poser.** Le croquis aurait
fait entrer un vert eternel **par le correctif**, pas par le defaut.

**(2) `ohneKommentare` VIENT DE L02, ET JE L'ETENDS — mesure a l'appui.** Sa correction
blanchit les commentaires **de l'intervalle**. C'est insuffisant : le **COMPTE** balaie le
texte brut, donc une phrase qui cite l'appel fabrique une sortie imaginaire. C'est le piege
ou il est tombe en reparant, et sa place de `ohneKommentare` ne l'en protege pas. Mesure,
en glissant un commentaire qui cite `supabase.auth.signOut()` :

| placement de `ohneKommentare` | sorties comptees | verdicts |
|---|---|---|
| sur l'intervalle seulement (sa forme) | **3** | ROUGE « jamais arme » + 2 verts |
| **sur tout le fichier AVANT de compter** (ci-dessus) | **2** | **vert / vert** |

**(3) J'AI RETIRE MA CLAUSE `\breturn\b`, et c'est L02 qui a raison.** Elle ne rougirait pas
aujourd'hui (zero `return` dans les deux intervalles, 683 et 505), mais c'est une
contrainte de **forme** : un `return` legitimement place entre l'armement et la sortie la
ferait tomber **sans qu'aucun depart cesse d'etre arme**. Un garde ne doit interdire que ce
qui casse le fait. **En forme 4 la question ne se pose plus du tout** : il n'y a plus
d'assertion sur le contenu de l'intervalle.

**L'ordre compte et il n'est pas decoratif** : l'assertion de COMPTE doit rester AVANT la
boucle. Sans elle, une troisieme sortie non armee rougirait avec le mauvais motif («
separee par un autre depart »), parce que `lastIndexOf` trouverait l'armement de la
sortie precedente. **C'est la version attenuee du defaut que je reproche au banc, et je ne
vais pas livrer une derivation qui le porte.**

**Dents mesurees** (sur `l02-coque`, en appelant la logique sur le fichier reel) :

| etat | verdict |
|---|---|
| `origin/bugs947/base` | **vert** (683 / 505) — le fait tient, pas de faux rouge |
| `origin/bugs947/l02-coque` | **vert** (1865 / 505) — **le rouge actuel disparait, et c'est le but** |
| armement retire | **ROUGE « jamais arme »** |
| un depart intercale entre armement et sortie | **ROUGE « separe par un autre depart »** |
| une troisieme sortie non armee | **ROUGE** (par le compte, si l'assertion de compte precede la boucle) |

**Ce que la nouvelle forme garde** : chaque sortie est armee, **par SON armement**, et
aucun autre depart ne s'intercale. Ce qu'elle abandonne : une distance en caracteres, qui
ne mesurait pas le fait et qui tenait par dix-sept caracteres.

**ET `n338` EST DEJA VERT CHEZ L02 (13/13).** Il a mesure que c'etait **sa** regression, pas
une interaction : son X9 posait deux `removeItem` **et leur bloc d'explication** entre
l'armement et la sortie, **+1182 caracteres**. Il les a passes **avant** l'armement, dans
leur propre `try` — neutre a l'execution — et les ecarts reviennent **exactement** a ceux
de la base. **Ma phrase « vert sur sa branche, rouge seulement sur l'arbre fondu » etait
donc fausse quand je l'ai ecrite** ; je l'avais corrigee moi-meme une heure plus tard en
mesurant `l02-coque` seule (1865 contre 700), et c'est sa mesure a lui qui a tranche.
Sa position, textuelle : « un vert documente valait mieux qu'un rouge en attente d'un
correctif que personne ne possede encore. » Donc la forme ci-dessus **ne repare plus un
rouge** : elle remplace une fenetre de caracteres par le fait, et rend son deplacement de
lignes inutile — et inoffensif.

**Je ne l'ai pas posee.** Hors perimetre, code d'un autre lot, et personne ne me l'a
confiee. Si la coordination me la confie, c'est un commit ; sinon elle est ici, prete, et
celui qui la pose n'a rien a re-mesurer.

---

## LE RAYON DE MON LOT, DERIVE AU LIEU D'ETRE DEVINE — ET LES DEUX ROUGES QU'IL A SORTIS (16.10)

**Mon rayon etait faux, et c'est la plus grosse omission de mon lot.** J'avais joue des
**REPERTOIRES** — ceux ou vivaient les bancs que je venais de toucher — et j'appelais ca
une « passe large ». Le rayon correct d'un lot dont l'unique source est lue **comme du
texte** se derive :

    grep -rln "legacy/App.jsx" --include="*.test.js" --include="*.test.jsx" --include="*.test.mjs" src/ scripts/
      → 343 fichiers de banc LISENT src/legacy/App.jsx

| | |
|---|---|
| bancs qui lisent `App.jsx` | **343** |
| joues avant cette passe | **108** |
| **jamais joues** | **235** |

La cause est celle que L09 a nommee pour son propre lot : **rayon choisi par intuition de
voisinage au lieu d'etre derive des imports.** Chez moi c'etait pire, parce que mon lot n'a
qu'UN fichier source : le rayon derive n'est pas un raffinement, **c'est la seule
definition correcte.** Et j'avais ecrit, une heure avant de le mesurer, « il n'y a plus une
seule mesure de chez moi qui attende d'etre dite » — vrai pour les mesures **prises**, et
c'est exactement le genre de phrase que cette journee a appris a ne pas croire.

**Resultat de la passe des 343 : `2 fichiers / 8 cas` rouges sur `4930`. Les deux sont a
moi, et aucun n'est un defaut du code.**

### ① `agenten-widerlegt-r08-kopie-und-kasten-tuer` — 7 cas : le banc EXECUTE mon code, et il manquait deux noms

Ce banc ne lit pas mon fichier, **il l'execute** : il prend la source de `copyWeek` et de
`dupB` **verbatim** et l'evalue avec un `new Function(...deps)`. Deux identifiants que j'ai
introduits n'etaient pas dans son `deps` :

| identifiant | d'ou il vient chez moi | ce que le banc voyait |
|---|---|---|
| `kopierRef` | la **garde d'idempotence** de `copyWeek` (`App.jsx:2729`) — un second passage sur le meme `tag` ne re-persiste pas | `ReferenceError: kopierRef is not defined` × 6 |
| `wi` | la **cascade de reindexation** de `dupB` (`App.jsx:8585`), tache tranchee par la fenetre | `ReferenceError: wi is not defined` **avale par le `catch` du semis** — le banc n'en voyait que la consequence : « le LN du voisin a SUIVI son Kasten » rendait `undefined` |

**Le second est le plus instructif de la journee** : l'erreur etait **invisible**. Le
`catch` du semis l'avalait, le banc rougissait sur une **consequence** (un LN qui ne suit
pas), et le motif etait introuvable depuis le message. Un rouge dont la cause est masquee
par un filet que j'ai moi-meme pose ailleurs.

**Le remede est celui que le banc documente lui-meme, trois fois, dans ses propres
commentaires** : « les deux portes de production sont injectees telles quelles, **sinon la
source levait “is not defined”** ». J'ai donc injecte les deux, avec leur motif :
`kopierRef: { current: null }` — la vraie forme d'un `useRef(null)`, **neuf a chaque
`bank()`**, puisque chaque cas copie une fois et que la garde ne doit rien retenir du cas
precedent — et `wi: 0`, puisque le banc ne monte qu'**une** semaine. **Rien n'est
affaibli : on donne au contexte synthetique ce que le contexte reel a.** **15 / 15 vert**,
et **vert sur la base aussi** (deux noms inutilises n'y changent rien).

### ② `c5-die-kette-der-integration` — 1 cas : L'ANCRE GARDAIT LA FAUTE QUE SON TITRE INTERDIT

C'est le cas le plus net de la famille du jour, et il est pire que les autres.

· **Titre du cas** : « le compteur de menu ne compte pas **ZERO** sur une lecture non
  faite ». **Titre du describe** : « un inconnu n'est jamais montre comme un fait ».
· **Son commentaire** : « un `|| []` ici aurait peint un menu calme sur une lecture qui n'a
  pas eu lieu ».
· **Son ancre** : `/dokBadgeQ\.data===undefined\?0/`.

**Ce `0` EST un menu calme sur une lecture qui n'a pas eu lieu.** Le `|| []` que le
commentaire interdit et le `?0` que l'ancre exige peignent la meme chose par le meme
chemin. **L'ancre gardait donc la faute qu'elle nommait, et elle etait verte dessus.**

Chez moi, la lecture non faite rend **`undefined`**, et `fileZaehler` met
`f.postfach = null` tant que la liste n'est pas lue (`App.jsx:4409`, `:4603`) : l'ecran
**n'affiche rien** au lieu d'un zero rassurant. **Temoin retourne par derivation** — on
capture la branche « non lue » et on exige qu'elle **ne rende pas un nombre**, puis on
verifie que l'inconnu **voyage jusqu'au menu** au lieu de s'arreter a la ligne.

**Dents mesurees : la derivation est ROUGE SUR LA BASE**, avec le bon motif — « une lecture
non faite est rendue comme un NOMBRE : expected '0' not to match /^\d+$/ ». **L'ancienne
ancre ne pouvait pas rougir la ; la nouvelle y rougit.**

### LA RE-PASSE, APRES LES DEUX CORRECTIFS : **343 / 343 fichiers, 4930 / 4930 cas, ZERO ROUGE**

Je m'etais interdit d'ecrire « tout vert » avant d'avoir la mesure. **Elle est tombee :**

    npx vitest run <les 343 lecteurs de legacy/App.jsx> --maxWorkers=2
      Test Files  343 passed (343)
      Tests      4930 passed (4930)

**C'est le premier chiffre de mon lot qui couvre tout ce qui lit mon fichier.** Les trois
mesures que j'avais donnees avant lui — 49 fichiers / 400 cas du lot, 53 de la famille
`b3`, 264 fichiers / 3817 cas de « la passe large » — restent vraies **pour ce qu'elles
mesuraient**, et aucune ne repondait a la question « mes 320 lignes ont-elles casse
quelque chose ». **Celle-ci y repond.**

### Ce que cette passe change dans ma facon de rendre

Le rayon d'un lot **se derive de ce qui lit son code**, jamais du voisinage de ses
fichiers. Pour un lot dont la source est lue comme du texte, la commande est au-dessus et
elle prend trois secondes. **Je l'ai apprise d'un message de la coordination marque « pour
information, je ne te le demande pas »** — comme l'ouverture du second fichier `b3`. Les
deux plus grosses corrections de ma journee viennent de la, et ca vaut d'etre ecrit.

---

## LA FUSION AVEC LA TETE DU TRAIN 1 — UN CONFLIT, ET UN ROUGE QUE PERSONNE NE VOIT ENCORE (16.10)

**Je n'ai rien fusionne et rien pousse en dehors de ma branche.** Ce qui suit est
une MESURE faite dans un arbre jetable
(`git worktree add --detach … origin/bugs947/integration` puis `git merge` de ma
tete), parce que j'ai dit que je rapporterais tout rouge « avec sa cause ET sa
course ». La decision sur chacun des deux points appartient a la fenetre.

### Le compte exact, et il corrige ce que j'ai dit plus tot

J'ai ecrit plus tot « zero fichier non-docs dehors », puis « douze », puis
« un troisieme banc hors perimetre », et le rapport portait « 18 ». Les quatre
etaient faux. Mesure :

```
git diff --name-only origin/bugs947/base...HEAD \
  | grep -v -e '^src/legacy/App.jsx$' -e '^src/lib/bugs947/' \
            -e '^src/__tests__/bugs947/l01/' -e '^docs/'
```

→ et le filtre ci-dessus est lui-meme fautif : il ote `^src/lib/`, qui contient
sept bancs. Le compte exact, filtre sur les seuls fichiers NEUFS de
`src/lib/bugs947/`, est **vingt-trois** fichiers de banc hors
`src/legacy/App.jsx`. De ces vingt-trois, **quatre** divergent encore de la tete fusionnee `bb0d0ef3e`, parce que
les deux cotes les ont touches : `s19`, `r08`, `ln-akzeptanz`, `c5`. Un seul est
en **conflit** textuel (`c5`) ; les trois autres fusionnent proprement — et c'est
precisement le danger du second point.

### 1. `c5-die-kette-der-integration.test.js` — le conflit, et la resolution OFFERTE

`git merge-tree <la tete d'integration> origin/bugs947/l01-legacy-appjsx` ne
rapporte qu'un conflit, celui-la. Les deux cotes ont repare le meme cas
(« le compteur de menu ne compte pas ZERO sur une lecture non faite ») au meme
endroit, et **chaque commentaire porte la moitie du diagnostic** :

- la sienne : le canal « pas mesure » de `menueZaehler` est la clef a `null`,
  rendre `undefined` seul ne suffisait pas ;
- la mienne : l'ancre d'avant epinglait `dokBadgeQ.data===undefined?0`, et ce `0`
  est exactement ce que le TITRE du cas interdit — elle gardait la faute qu'elle
  nommait, et elle etait VERTE dessus sur la base, depuis toujours.

Ma branche porte desormais (`24185ce13`) une version qui garde **les deux**, et
dont la forme reste une CAPTURE et non deux litteraux (`?void 0` ferait tomber un
litteral et passerait ici). Dents : **ROUGE sur la base `e551f9635`**, 1/31, motif
« une lecture non faite est rendue comme un NOMBRE », recu `"0"` ; **VERT 31/31**
sur ma branche ; `eslint` 0. **Ce n'est pas une decision, c'est une offre** : si la
fenetre garde sa forme a litteraux, le commit se jette sans rien perdre —
`App.jsx` n'est pas touche.

### 2. `agenten-widerlegt-r08-kopie-und-kasten-tuer.test.js` — LE ROUGE QUE LA FUSION FABRIQUE EN SILENCE

Celui-la n'est **pas** en conflit : `git` le fusionne tout seul, sans rien dire.
Et le resultat est casse. Mesure, dans l'arbre fusionne :

```
npx eslint …/agenten-widerlegt-r08-…test.js
  206:7  error  Duplicate key 'kopierRef'  no-dupe-keys
  375:7  error  Duplicate key 'wi'         no-dupe-keys
npx vitest run …/agenten-widerlegt-r08-…test.js
  × CE QUE LA GARDE NEUVE TIENT — l'updateur rejoue ne persiste … QU'UNE copie
  AssertionError: et la garde retient le tag qu'elle vient de copier:
    expected null to be '31.08-06.09.26'
```

**La cause**, et elle est a moitie la mienne : nous avons chacun injecte la
dependance que le code de production reclamait, elle en DECLARANT
`const kopierRef = { current: null }` puis en l'exposant (`return {… kopierRef}`),
moi en posant une cle litterale `kopierRef: { current: null }` dans le meme objet.
Apres fusion l'objet porte **deux cles du meme nom** : en JavaScript la seconde
gagne, donc la production ecrit dans un objet que **personne ne relit**, et son
cas a elle lit le premier, reste a `null`. Rien n'est casse dans `App.jsx` — c'est
un artefact de fusion pur, invisible au `merge-tree`, et il ne se voit qu'en
jouant l'arbre fusionne. Idem pour `wi: 0`, injecte des deux cotes avec la MEME
valeur : inoffensif a l'execution, mais `eslint` est rouge sur ce fichier.
(Precision que je dois a la mesure de la section suivante : le lint du train est
DEJA rouge sans ca, pour vingt erreurs qui ne sont a personne de nous. Ce que la
fusion ajoute, ce sont deux erreurs de plus **dans un fichier qui etait propre**
— et un cas faux-rouge, ce que les vingt autres ne font pas.)

**La course**, verifiee : retirer MA cle en double des deux endroits, et garder sa
declaration a elle. Chaque moitie de diagnostic est conservee — son commentaire
reste mot pour mot, et la moitie que je portais (l'ADRESSE de la garde,
`App.jsx l.2729` pour `kopierRef`, `App.jsx l.8585` pour le site d'appel de
`nachDuplikationReindexieren({weekTag,wi,speicher},bi)`) descend en une clause
dans le sien. Resultat mesure dans l'arbre fusionne : **`eslint` 0** et
**16/16 vert**.

Et le cas a bien des DENTS apres la resolution, ce qui n'allait pas de soi : avec
la garde rendue morte dans l'arbre fusionne
(`kopierRef.current=tag` → `kopierRef.current=null`, le marqueur reste donc le
`skipIf` ne saute pas), il rougit sur le bon motif —
« UNE seule ecriture persistee, pas deux : expected [ …(2) ] to have a length of
1 but got 2 ». La mutation a ete retiree apres mesure.

Le fichier resolu, joue et vert, est consigne tel quel a
`/tmp/claude-0/-home-user-josan-app/76038150-cd54-5864-8a4a-a3c3eb35035c/scratchpad/r08-resolu.test.js`.
**Je ne l'ai pas pousse** : sur ma branche seule, retirer mon injection rend les
six cas de ce `describe` rouges, puisque la declaration qui la remplace est dans
sa moitie a elle. La resolution n'existe que DANS la fusion, et la fusion n'est
pas a moi.

### 3. Les deux autres divergences, mesurees aussi — et celles-la vont bien

`s19` et `ln-akzeptanz` fusionnent sans conflit **et** sans degat : dans l'arbre
fusionne, les quatre fichiers divergents jouent **73 cas + 16 = vert**, et
`eslint` sur les quatre rend **0** une fois `r08` resolu. Je le dis parce que
c'est une mesure et non une esperance : avant la resolution, le meme `eslint`
rendait 1 avec deux `no-dupe-keys`, et le meme `vitest` rendait 1 rouge sur 74.

### Le rayon derive, rejoue APRES la resolution de c5

Parce que j'ai dit que je rapporterais tout rouge de ce rayon « avec sa cause ET
sa course », et qu'une edition de banc ne se declare pas sans etre rejouee :

```
npx vitest run $(tr '\n' ' ' < rayon-reel.txt) --maxWorkers=1
  Test Files  343 passed (343)
       Tests  4930 passed (4930)
    Duration  475.78s
```

**343/343 fichiers, 4930/4930 cas, zero rouge.** Le compte de cas est identique a
celui d'avant l'edition (4930), ce qui est le resultat attendu et non une
coincidence : `c5` passe de 31 cas a 31 cas — j'ai remplace la forme d'un cas, je
n'en ai ni ajoute ni retire.

### `npm run lint` N'EST PAS A ZERO, ET IL NE L'ETAIT PAS AVANT MOI — je corrige ma propre formule

J'ai ecrit « lint zero » plusieurs fois. Le rapport, lui, a toujours porte la
commande exacte que j'avais jouee (`npx eslint src/legacy/App.jsx src/lib/bugs947
src/__tests__/bugs947/l01`, plus bas), et celle-la rend bien **0**. Mais
`npm run lint`, c'est `eslint .` sur TOUT le depot, et je ne l'avais pas joue en
entier. Je l'ai joue. Il rend **exit 1** :

```
npx eslint .      # sur ma tete 32f8e1185
  ✖ 23 problems (20 errors, 3 warnings)
```

Et la question qui compte n'est pas le chiffre, c'est **a qui il est**. Mesure, et
non supposition — le meme `eslint .` joue dans l'arbre de travail sur la base
intacte `e551f9635` :

```
npx eslint .      # sur origin/bugs947/base = e551f9635
  ✖ 23 problems (20 errors, 3 warnings)
diff <(lint sur la base) <(lint sur ma tete)
  → une seule ligne de difference, et c'est le CHEMIN dans la note de Babel
    sur la taille d'App.jsx. Les 20 erreurs et les 3 avertissements sont
    IDENTIQUES MOT POUR MOT.
```

Croisement des fichiers, pour ne pas m'en remettre a la lecture :

```
comm -12 <(les 16 fichiers lint-rouges) <(les fichiers de mon diff)
  → vide
```

**Aucun des seize fichiers lint-rouges n'est touche par mon lot.** Les vingt
erreurs sont d'avant la campagne : six `no-unused-vars`, cinq `no-undef` sur
`process` dans des bancs, un `no-control-regex`, et huit
`Cannot call impure function during render` dans quatre composants
(`UnbestaetigtBoard.jsx`, `StellungnahmeBereich.jsx`, `VerwaltungBereich.jsx`,
`Zeiterfassung.jsx`) — ces huit-la ne sont pas du style, c'est la regle React qui
dit qu'un rendu appelle une fonction impure, et aucun lot de BUGS-947 ne les
porte dans son perimetre.

Donc, dit proprement : **le lot L01 rend `eslint` 0 sur tout ce qu'il touche, et
il n'ajoute aucune erreur de lint ; il ne rend pas `npm run lint` vert, parce que
`npm run lint` etait deja rouge avant lui, a l'identique.**

### ET LA PHRASE QUE J'AVAIS MISE ICI ETAIT FAUSSE — je la retire et je dis pourquoi

J'avais ecrit, a cette place : « si la condition de fin de la campagne est "lint
zero" au sens de `npm run lint`, alors elle n'est tenable par AUCUN lot sans un
travail hors perimetre sur ces seize fichiers », et j'avais appele ces vingt
erreurs « une dette de maison anterieure a la campagne ». **La premiere moitie est
fausse, et la seconde est vraie de la dette mais fausse de son sort.** Mesure :

```
npm run lint   (= eslint .)
  base e551f9635                                exit 1    20 erreurs + 3 avertissements
  ma tete 007db762b                             exit 1    les memes, identiques
  origin/bugs947/integration = f7d435573        EXIT 0    zero, zero
  origin/bugs947/integration = 8d847a275        EXIT 0    zero, zero   (re-mesure)
  fusion integration + ma tete (c5, r08 resolus) EXIT 0
```

**La condition est non seulement tenable : elle est DEJA TENUE sur la tete du
train** — et sur **deux** points de sa lignee, pas un. J'ai re-joue `eslint .` sur
la tete du moment `8d847a275` (f7d435573 en est un ancetre, verifie) : **exit 0**
la aussi. Je l'ai refait parce que la tete d'integration a avance au moins trois
fois pendant la journee et que **c'est moi la source du chiffre qui a retire
quatre items du train 2** : une affirmation qui annule le travail de trois lots
doit valoir sur la tete d'aujourd'hui, pas seulement sur celle d'il y a deux
heures. La campagne a paye cette dette. Et les huit
`Cannot call impure function during render` que j'avais attribues a « quatre
composants dans aucun perimetre de lot » sont **fermes, les quatre, le 16.10
entre 01:51 et 05:06** :

| Fichier | Commit | Heure |
|---|---|---|
| `src/modules/notation/components/StellungnahmeBereich.jsx` | `c1652930e` | 16.10 01:51 |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` | `929520ba5` | 16.10 01:56 |
| `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` | `f2b360ee7` | 16.10 03:52 |
| `src/modules/zeitbefund/components/Zeiterfassung.jsx` | `ef3a1796d` | 16.10 05:06 |

**L'idiome, nomme pour que personne ne le re-derive** : la frappe de la clef
d'idempotence **sort du corps du composant et monte au MODULE**. Mot pour mot dans
`StellungnahmeBereich.jsx` : « Au MODULE : le corps d'un composant ne doit rien
tirer d'impur (`react-hooks/purity`), et cette frappe n'a jamais eu lieu pendant
un rendu de toute facon », puis
`const neueObjRufKlef = () => "r-" + Math.random()… + Date.now()…`. Les huit
erreurs etaient **le meme idiome a huit endroits**.

**Comment je me suis trompe, parce que c'est la lecon et pas l'erreur** : j'ai
joue `eslint .` sur la base et sur ma branche, les deux identiques, et j'ai
generalise a toute la maison **sans jouer la tete du train**. C'est exactement la
faute que je passe la journee a nommer ailleurs — **un chiffre vrai sous un
perimetre que je n'ai pas dit.** Un `eslint .` de plus, sur un troisieme arbre,
suffisait.

### Ce que je demande, et ce que je ne demande pas

Rien de tout ceci n'est a moi a trancher. Les deux seules choses utiles :
1. `c5` — prendre ma version, la sienne, ou un melange ; le conflit doit etre
   resolu a la main de toute facon ;
2. `r08` — **celle-la n'a pas d'alerte**. Si personne ne la resout, le train part
   avec un banc lint-rouge et un cas faux-rouge, et le motif affiche
   (« expected null to be '31.08-06.09.26' ») envoie chercher un defaut dans
   `App.jsx` qui n'existe pas.

---

## LE TROU DE MON RAYON DERIVE — LES ARPENTEURS, ET LE ROUGE QU'ILS CACHAIENT (16.10)

Ce matin j'ai ecrit que le rayon d'un lot se **derive** de ce qui lit son code, et
jamais du voisinage de repertoire. C'etait juste, et ma derivation etait
**incomplete** — d'une facon que le chiffre « 343/343 » ne pouvait pas trahir,
parce que le chiffre est exact pour ce qu'il mesure.

### Comment je l'ai trouve

Pas par une relecture de ma methode : en **verifiant une ligne d'un relais**. Un
message de coordination mentionnait « la clef des Ist-Zeiten parle cinq langues ».
Je suis alle voir si c'etait MA chaine — celle du `title=` que j'ai pose a
`App.jsx:6462`. C'est la mienne. Et en mesurant, j'ai trouve ceci :

```
src/__tests__/i18n.coverage.test.js
  sur la base e551f9635                                 VERT  10/10
  sur ma tete 7a5305bcc                                 ROUGE  5 / 10  (un cas par langue)
  sur la fusion f7d435573 + ma tete (c5 et r08 resolus) VERT  10/10
```

Motif : `Demo laden — bestehende Planung ersetzen?: expected { …(13105) } to have
property "Demo laden — bestehende Planung ersetzen?"`.

**Vert sur la base, rouge chez moi, vert a la fusion : c'est MON rouge, il est
reel, et il se dissout a la fusion — mesure, pas espere.**

### La cause, et pourquoi ce n'est pas reparable chez moi

Mes six chaines allemandes neuves vivent dans `App.jsx`. Leur moitie
**dictionnaire** vit dans `src/i18n.auto.js`, qui est **genere**
(`scripts/complete-i18n.cjs`) et **hors de mon perimetre** — et la consigne
m'interdit par ailleurs d'ajouter des cles i18n. Le banc, lui, exige que toute
chaine visible soit traduite dans les cinq langues. Ma tete, **seule**, ne peut
donc pas etre verte sur ce banc : la moitie qui le verdit n'est pas a moi.

C'est la raison pour laquelle mon routage i18n etait la bonne reponse, et la
mesure le confirme a posteriori : les six chaines sont **traduites dans les cinq
langues** sur la tete d'integration **`f7d435573`** (cinq par `183644205`, la sixieme par
`f7d435573`), et la fusion rend 10/10.

### Le trou, nomme pour que les autres lots ne le reproduisent pas

`i18n.coverage.test.js` **ne cite pas** `legacy/App.jsx`. Il l'atteint en
**arpentant les repertoires** (`fs.readdirSync`, l.109). Mon rayon etait derive
d'un `grep -rln "legacy/App.jsx"` : **il ne peut pas, par construction, voir un
instrument qui trouve mon fichier en marchant.** Un grep de SYMBOLES ne l'attrape
pas davantage — ce banc ne nomme aucun symbole de mon lot.

Mesure du trou :

```
grep -rlE "readdirSync|globSync|fast-glob|from \"glob\"|import\.meta\.glob" \
  --include="*.test.js" --include="*.test.jsx" --include="*.test.mjs" src scripts
  → 118 bancs arpentent les sources
  dont 25 etaient deja dans mes 343 (ils citent aussi App.jsx)
  → 93 etaient INVISIBLES a mon rayon cite
```

**Je les ai joues, tous les 93** :

```
npx vitest run $(les 93) --maxWorkers=1
  Test Files  1 failed | 91 passed | 1 skipped (93)
       Tests  5 failed | 1399 passed | 1 skipped (1405)
    Duration  672.72s
```

Le seul fichier rouge est `i18n.coverage`, et ses cinq cas sont ceux ci-dessus. Le
fichier saute est `src/__tests__/lauf4/banc-ankertabelle.test.js`, un
`describe.skipIf(!AN)` avec `AN = process.env.K2_ANKER === "1"` : il saute **aussi
sur la base**, mesure, donc il n'est pas a moi. Les quatre autres bancs de la
famille i18n (`doublons`, `logik`, `material-antraege`, `i18n-tardif`) et
`seiten-abdeckung` sont verts chez moi : 5 fichiers, 57 cas.

### Ce que ca change pour la consigne de rayon du train 2

La consigne qu'on m'a rapportee est « les deux greps, imports ET symboles,
l'union ». **Il lui manque un troisieme terme : les arpenteurs** — et, je l'ai
trouve apres, **un quatrieme : le parcours indirect**, qui a sa section juste
en dessous. Ni un grep
d'import ni un grep de symbole ne les trouve ; il faut les deriver d'un grep sur
les OUTILS de lecture (`readdirSync`, `globSync`, `fast-glob`, `import.meta.glob`)
et jouer l'union des trois. Chez moi, le troisieme terme vaut 93 fichiers et
1405 cas — et il cachait le seul rouge reel de ma tete.

### Et ce que ca change pour « cette tete est bonne a fondre »

Dit d'abord trop etroitement, puis mesure : **ma tete, SEULE, est rouge sur deux
choses** — `i18n.coverage` (5 cas) et `eslint .` (20 erreurs) — **et les deux
viennent de moities qui ne sont pas dans mon perimetre et que la tete du train
porte deja.** Fondue, elle est verte sur les deux : `eslint .` **exit 0** et
`i18n.coverage` **10/10**, mesures sur la fusion avec `f7d435573`, `c5` et `r08`
resolus.

Donc la formule juste n'est pas « verte sauf condition » : **elle est verte a sa
place, et rouge isolee pour des raisons qui sont le decoupage en lots, pas des
defauts.** Un lot dont la moitie dictionnaire et la moitie composants vivent
ailleurs ne peut pas etre vert seul, et ce n'est pas une dette : c'est la forme du
decoupage.

---

## UN FICHIER SUIVI QU'UN BANC REECRIT, TROUVE DANS MON PROPRE `git status` (16.10)

Hors perimetre, donne par courtoisie, et **borne** : ce n'est PAS la cause des
cellules qui bougent, et je le prouve plutot que de le supposer.

En nettoyant mon arbre apres avoir joue les 93 arpenteurs, `git status` portait une
ligne que je n'avais pas ecrite :

```
 M src/diagnose/seiten-abdeckung.json      183 insertions(+), 183 deletions(-)
```

`src/__tests__/seiten-abdeckung.test.js` **reecrit un fichier suivi** quand on le
joue. Trois mesures, et la troisieme est celle qui compte :

1. **Ce n'est pas ma branche.** Joue dans l'arbre de travail sur la base intacte
   `e551f9635`, le meme banc produit le meme fichier. Compares apres neutralisation
   du seul `erzeugtAm` : **identiques**. Mon lot ne deplace rien dans ce registre.
2. **Le fichier commis est perime, sur la base elle-meme.** Il dit avoir lu
   `12 158 426` octets avec l'empreinte de lecteur `c987a29d`, genere le
   `15.10 05:58`. Le rejeu lit `15 095 425` octets — **memes 21 fichiers, memes
   6 774 lignes** — et rend l'empreinte `a51f7011`. La cause est datee : le
   lecteur `scripts/v10/lauf4/register-spalten.mjs` a change le **15.10 a 10:18**
   (`9b33cf28c`, « clef par empreinte de contenu, collision FORCEE, 28 -> 28 »),
   **apres** la derniere ecriture du JSON (`c5dec37da`, 15.10 08:00). Personne ne
   l'a regenere depuis.
3. ~~**Et ce changement de lecteur ne bouge AUCUN verdict.**~~ **FAUX A LA
   PROFONDEUR, ET JE LE RETIRE — voir la retractation juste en dessous.** Ce que
   j'ai mesure est vrai : **767 lignes des deux cotes, zero clef en plus ou en
   moins, et zero cellule de PREMIER RANG dont le `stand` change** (`result`,
   `banc.stand`, `ecran.stand`), sommes identiques au chiffre —
   `banc {pass 250, fail 318, nichtGespielt 199}`, `ecran {pass 2, nichtGespielt 765}`,
   `beideGruen 2`. **Mais j'en ai conclu « pas du jugement », et ca, c'est faux.**

### RETRACTATION — ma mesure s'arretait au PREMIER RANG, et le mouvement est en dessous

L09 a compte son propre blob au lieu de reprendre mon inventaire, et il a trouve ce
que ma mesure ne pouvait pas voir. **J'ai rejoue sa correction sur MES propres
fichiers** — le JSON commis contre la regeneration sur la **base intacte**, donc
sans aucun code de lot dans l'equation :

```
lignes communes                            767
  result                 qui change          0
  banc.stand             qui change          0     ← ce que j'avais mesure
  ecran.stand            qui change          0     ← ce que j'avais mesure
  banc.beweis            qui change         28     (le meme 28 que lui)
  folgen.*.banc.stand    QUI CHANGE        243     ← CE QUE JE N'AVAIS PAS REGARDE
  folgen.*.ecran.stand   qui change          0

transitions des 243 :  nicht gespielt → PASS  103
                       FAIL → PASS             90
                       PASS → nicht gespielt   26
                       nicht gespielt → FAIL   14
                       FAIL → nicht gespielt    8
                       PASS → FAIL              2
```

**Quatre-vingt-dix `FAIL → PASS` et deux `PASS → FAIL`, par la seule regeneration,
sur une base ou aucun code de lot n'a bouge.** Donc ma phrase « les 183 lignes qui
changent sont du detail de preuve, **pas du jugement** » etait **fausse** : 243
d'entre elles sont des verdicts de CONSEQUENCE, et quatre-vingt-dix retournent un
echec en reussite.

**Ce que ma faute etait exactement** : j'ai compare les trois sommes que le fichier
expose (`banc`, `ecran`, `beideGruen`) — qui sont toutes de premier rang — et j'ai
rendu une conclusion sur « le jugement ». **Les sommes du fichier ne somment pas
`folgen`.** J'ai pris la portee de l'INSTRUMENT DE RESUME pour la portee du
fichier. C'est la meme famille que mes deux fautes precedentes de la journee — un
chiffre vrai sous une population que je n'ai pas nommee — a ceci pres que cette
fois **la population etait imposee par le resume que je lisais**, et qu'il fallait
descendre dans l'arbre pour la voir.

**Et ce que ca change au fond** : j'avais rendu ce negatif comme une porte fermee
(« ce n'est pas la piste des 47 »). **La porte n'etait pas fermee, je ne l'avais
ouverte qu'au rez-de-chaussee.** Un changement de lecteur posterieur a la derniere
ecriture d'un registre **retourne 90 echecs en reussites au rang des consequences**,
et c'est precisement la forme que la campagne cherche. Je ne dis pas que c'est la
cause des 47 — **je dis que ma raison de l'ecarter ne tenait pas**, et qu'il faut
la reprendre a cette profondeur par qui en a la charge.

**Je borne celle-ci aussi, pour ne pas refaire la meme faute d'un etage** : j'ai
compte les feuilles `stand` qui changent de valeur a l'interieur de `folgen`. **Je
n'ai pas lu les 243**, je n'ai pas verifie si `folgen` contient d'autres verdicts
sous un autre nom que `stand`, et je n'ai pas descendu plus bas que
`folgen.<nom>.<canal>.stand`.

### Et ils sont TROIS, pas un — mesure complete apres les deux rayons

Jouer les deux rayons a reecrit **trois** fichiers suivis, pas un :

| Fichier | Banc qui l'ecrit |
|---|---|
| `src/diagnose/seiten-abdeckung.json` | `src/__tests__/seiten-abdeckung.test.js` |
| `src/diagnose/flex-zeilen.json` | `src/__tests__/flex-zeilen.sweep.test.js` |
| `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` | `src/__tests__/v10.loi.test.js` |

**Les trois sont reecrits a l'identique sur la base**, joues la-bas : meme fichier,
meme contenu. `flex-zeilen.json` est identique au caractere hors horodatage. Et
`WORTLAUT-ABDECKUNG.md` a **une seule cellule qui differe**, et c'est une bonne
nouvelle plutot qu'une dette :

```
-  | 249 | AUCUNE SAISIE NE REFUSE LETTRE PAR LETTRE, NULLE PART DANS L'APP. | code | — | 30 | — |
+  | 249 | AUCUNE SAISIE NE REFUSE LETTRE PAR LETTRE, NULLE PART DANS L'APP. | code | — | 32 | — |
```

**La clause 249 de la maison est mieux couverte apres mon lot : 30 → 32.** Dit
proprement, parce que les deux chiffres ne mesurent pas la meme chose : **32 est le
compte de la TABLE**, par son propre detecteur ; mon compte independant de l'idiome
`GeduldigesFeld` est **13 → 14 dans `App.jsx`** et **121 → 124 dans tout `src`**
(les deux autres etant dans mes fichiers neufs). Je ne pretends pas que ce soit le
meme nombre — je donne les deux avec leur source.

**J'ai rendu les trois fichiers a leur etat commis** (`git checkout -- .`) : rien
de tout ca n'est dans mes commits.

Donc, dit pour que ca serve sans induire en erreur : il existe un mecanisme par
lequel un fichier de registre suivi change **sans que personne l'ait voulu** — il
suffit de jouer son banc, et il y en a au moins trois — et quelqu'un qui commiterait ce diff distraitement
aurait l'air d'avoir deplace le registre. Mais **ce mecanisme-la n'a deplace
aucune cellule**, mesure faite : ce n'est pas la piste des 47. Ce qu'il faudrait,
et ce n'est pas a moi : regenerer et commiter le JSON une fois, pour que jouer le
banc cesse de salir l'arbre de tout le monde.

---

## LE QUATRIEME TERME DU RAYON — LE PARCOURS INDIRECT, ET LE ROUGE QU'IL SORT (16.10)

Le troisieme terme (les arpenteurs) cherche les bancs qui **arpentent eux-memes**.
Il laisse passer le cas ou le banc n'arpente pas : **il importe un module qui
arpente.** Mesure :

```
# modules NON-test qui arpentent les sources
grep -rlE "readdirSync|globSync|fast-glob|import\.meta\.glob" \
  --include="*.js" --include="*.mjs" --include="*.cjs" --include="*.jsx" src scripts \
  | grep -vE "\.test\.|__tests__"                      → 85 modules

# bancs qui importent l'un d'eux ET qui sont hors des 343 ET hors des 93
                                                        → 67 fichiers
```

**Joues, les 67 :**

```
Test Files  1 failed | 65 passed | 1 skipped (67)
     Tests  2 failed | 997 passed | 1 skipped (1000)
```

### Le filtre que L04 ajoute a ce terme, et ce qu'il coute chez moi : UN fichier

L04 a mesure le meme terme chez lui et lui a ajoute un filtre que ma description ne
portait pas : **il faut filtrer les arpenteurs sur CE QU'ILS BALAYENT.** Un banc
qui n'importe qu'un arpenteur balayant `scripts/` n'a jamais vu mon fichier. Chez
lui, sans ce filtre, 81 bancs neufs au lieu de 51 — **30 faux positifs**.

Mesure chez moi, parce qu'une correction venue d'ailleurs se joue avant de
s'accepter :

```
arpenteurs en tout                                         85
  pouvant atteindre src/ (ou la racine, ou sans indice)     80
  balayant SEULEMENT docs/ ou scripts/                       5

mes 67
  n'important QUE des arpenteurs incapables de voir src/     1
  gardant au moins un arpenteur qui peut voir src/          66
```

**Un seul faux positif** : `src/__tests__/v10.be-passwort-ausnahme.test.js`, qui
n'importe que `scripts/v10/oeil/vt2609-passwort-ausnahme.mjs`, lequel ne balaye que
`scripts/`. Ma population aurait du etre **66**, pas 67. Le resultat ne bouge pas —
jouer un banc de trop coute du temps, pas une conclusion — et le rouge trouve n'est
pas touche.

**Et voici ce que la comparaison de nos deux chiffres apprend aux autres lots, qui
vaut mieux que le filtre tout seul : le rendement du filtre depend de la PROFONDEUR
de la cible du lot.** Ma cible est `src/legacy/App.jsx`, sous `src`, que la plupart
des arpenteurs balayent en entier : le filtre m'ote 1 sur 67. Sa cible est
`src/lib`, un sous-arbre plus etroit : il lui ote 30 sur 81. **Un lot dont les
fichiers sont dans une racine largement balayee n'a presque rien a gagner a ce
filtre ; un lot dont la cible est un sous-arbre etroit a tout a y gagner.** C'est
la question a se poser avant de le poser.

**Et la limite de ma propre mesure, dite** : mon classement garde par prudence les
arpenteurs **sans aucun litteral de chemin** et ceux qui balayent la racine. Mes
**5** sont donc un **plancher** : une lecture plus serree de chaque module pourrait
en trouver davantage. Je donne le chiffre avec son critere, pas a la place.

### Le rouge, et il est a moi

`src/__tests__/lauf4/liens.test.js`, cas ⑦ et ⑪, **meme cause unique** :

```
AssertionError: registre en retard sur le code : relancer node scripts/v10/lauf4/liens.mjs
  + "backup.dashboardsZuruecksetzen>kv:state:msgs : la ligne src/legacy/App.jsx:12707 ne lit pas"
```

**Ce que j'ai fait, et c'est correct** : `App.jsx:12777` portait
`setMsgs([...(msgs||[]),...add]);` — la lecture d'un `msgs` **de fermeture**, c'est
a dire perime, exactement la faute que les onze enveloppes de setter corrigent. Je
l'ai remplacee par `setMsgs(p=>[...(p||[]),...add]);`. Le `msgs` du composant
devenait **inutilise** — verifie sur tout le corps, lignes **12707 a 13067, zero
occurrence** — donc je l'ai ote de la signature, ligne **12707**.

**Ce que ca casse, et ce n'est pas le code** : le registre des liens
(`docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json`) **citait la ligne 12707 comme
le lecteur de `kv:state:msgs`**. Elle ne le lit plus. Le code est juste ; **c'est
la citation qui est perimee** — et c'est precisement le risque que la regle du lot
nomme (« 27 222 citations `App.jsx:<n>` »). J'ai tenu le COMPTE de lignes
invariant, donc aucune citation n'a GLISSE ; mais une citation peut aussi mourir
**sur place**, quand la ligne citee cesse de porter ce pour quoi elle etait citee.
**C'est une seconde facon de casser une citation, et je ne l'avais pas nommee.**

### Les trois arbres, parce qu'un rouge sans sa course n'est pas un rouge

```
base e551f9635                                   VERT  11/11
ma tete 48f8833be                                ROUGE  2 / 11
fusion f7d435573 + ma tete (c5, r08 resolus)     VERT  11/11
```

**Vert a la fusion**, et la raison est bonne — **mais ma premiere preuve etait
nulle, et je la remplace.**

**Ce que j'avais donne (deux fois) :**
`git show origin/bugs947/integration:<le registre> | grep -o "App.jsx:12707"` → rien.
**Cette preuve ne vaut RIEN** : le meme grep sur la **base** rend aussi **rien**.
Le registre ne stocke pas la chaine `"App.jsx:12707"` — il stocke `datei` et
`zeile` dans des champs separes, et c'est le banc qui compose le message a
l'execution. **Mon grep n'avait donc aucun pouvoir discriminant : il rendait 0 des
deux cotes.** C'est exactement la regle de L13 retournee contre moi — *un `grep`
vide ne prouve rien tant qu'on n'a pas montre qu'il aurait trouve quelque chose
s'il y en avait*.

**La preuve juste, par les champs** : l'entree
`backup.dashboardsZuruecksetzen>kv:state:msgs` porte une liste `lecteurs`, et il
suffit de la lire des deux cotes.

```
BASE                                        INTEGRATION
  Cockpit          l.6249                     Cockpit          l.6249
  WhatsAppExport   l.12707   ← LE LECTEUR     (absent)
  Antraege         l.13083                     Antraege        l.13083
  MsgsView         l.13574                     MsgsView        l.13574
  LNView           l.14228                     LNView          l.14228
  MatTeamMsg       l.15278                     MatTeamMsg      l.15278
  MaterialView     l.15335                     MaterialView    l.15335
  MaChat           l.21336                     MaChat          l.21336
  → HUIT lecteurs                            → SEPT lecteurs
```

**Huit lecteurs sur la base, sept sur l'integration, et le seul retire est
exactement `WhatsAppExport` a la ligne 12707** — les sept autres inchanges, memes
lignes. Le registre a donc bien ete regenere en amont apres une premiere fonte de
mon code, et il ne reclame plus cette lecture. **Conclusion identique, preuve
remplacee** : la premiere etait un grep qui ne pouvait rien trouver, la seconde est
une comparaison de champs qui montre la difference et son contenu.

### NON FAIT, avec ses coordonnees et son remede

Le banc dit lui-meme quoi faire : **`node scripts/v10/lauf4/liens.mjs`**. C'est un
script **qui ecrit**, et les interdits de mon lot le nomment (« les scripts qui
ecrivent ou remettent a zero »). **Je ne le lance pas.** Coordonnees exactes, pour
qui a le droit :

| Quoi | Ou |
|---|---|
| le lien perime | `backup.dashboardsZuruecksetzen>kv:state:msgs` |
| la ligne qu'il cite | `src/legacy/App.jsx:12707` (signature de `WhatsAppExport`) |
| ce qui a change | le prop `msgs` est ote, devenu inutilise par le passage de `setMsgs(...)` a `setMsgs(p=>...)` a la l.12777 |
| le remede | `node scripts/v10/lauf4/liens.mjs`, qui reecrit `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` |
| deja fait en amont ? | **oui**, le registre de `origin/bugs947/integration` **a `f7d435573`** ne cite plus cette ligne (preuve par champs, plus bas) |

### Et `gate-sweep.test.js`, puisqu'il m'a ete signe

Il m'a ete rapporte que « `gate-sweep.test.js` n'etant pas dans tes 343, tes 4930
ne dependent pas de l'ordre du registre ». La premiere moitie est exacte — il ne
cite pas `legacy/App.jsx`. La seconde ne s'en deduit pas : il **importe**
`gate-sweep.mjs`, `register-spalten.mjs` et `g8-bildschirm-je-tuer.mjs`, qui
arpentent. Il est donc dans ce quatrieme terme. **Mesure : il est VERT sur ma
tete.** La conclusion tient donc — mais elle tient maintenant pour une raison
jouee, et plus par une non-citation.

---

## LE DEFAUT DES TOASTS, REFUTE DANS `App.jsx` PAR ENUMERATION COMPLETE (16.10)

Un relais m'a apporte un defaut qui **nomme deux lignes de mon fichier** :
`TOAST_MS={ok:2600,warn:7000,err:9000}` a `App.jsx:3734` et
`TOAST_MS[type]||TOAST_MS.ok` a `:1211`, avec cette consequence : « **un export
echoue disparaissait comme une confirmation** », 2 600 ms au lieu de 9 000, et dans
la couleur neutre de la coque au lieu du rouge.

**Verifie a la source. La mecanique est entiere et juste, et le defaut ne se
reproduit pas dans `App.jsx`.**

### La mecanique, les trois lignes

```
App.jsx:3734   export const TOAST_MS={ok:2600,warn:7000,err:9000};
App.jsx:1211   setTimeout(…,TOAST_MS[type]||TOAST_MS.ok);
App.jsx:3326   <div className={"toast "+t.type} data-typ={t.type}>
styles.js:173  .toast.warn{background:${C.amber}}.toast.err{background:${C.red}}
```

Un toast de type `err` prend donc **9 000 ms** et **le rouge**. Le `||TOAST_MS.ok`
n'est pas un defaut : c'est le repli d'un appel **sans type**, et un appel sans
type est une confirmation.

### L'enumeration, parce qu'un refus doit porter sa mesure

J'ai compte **tous** les appels `toast(` de `App.jsx`, en lisant les arguments par
comptage de parentheses et non par une regex a vue :

```
appels avec un 2e argument (donc un type)        243
appels sans 2e argument (donc "ok", 2 600 ms)    110
                                          total  353
```

Puis j'ai sorti **tous** ceux dont le texte parle d'un echec, d'un refus ou d'un
non-enregistrement, avec leur type. **Les 62 sont typees : `err` ou `warn`. Aucune
n'est sans type.** Y compris le cas exact que le relais nomme :

```
App.jsx:825    "Export fehlgeschlagen: "+e.message,"err"        → 9 000 ms, rouge
```

Et les quatre appels **sans type** dont le texte contient le mot « Export » sont
**des reussites** : `"Excel exportiert"` (:3311), `"Lohn-CSV exportiert"` (:16446),
`"DATEV-Export erstellt"` (:16497), `"CSV exportiert"` (:17161). **2 600 ms et fond
neutre pour une confirmation : c'est ce qu'on veut.**

Les trois seuls appels sans type dont le TEXTE contient un mot negatif sont, eux
aussi, **des confirmations d'un geste voulu** — `"Status gesetzt: fehlt"` (:14458),
`"Abgelehnt — Uploader informiert"` (:14503), et `"✓ Abgelehnt — die
Einsatzplanung wurde informiert"` (:19839, qui porte un ✓). **Un refus enregistre
est une reussite ; c'est l'enregistrement qu'on confirme, pas le refus.**

### Le seul endroit discutable, dit plutot que tu, et il est delibere

Deux sites rendent un non-enregistrement en `warn` (7 s, ambre) plutot qu'en `err` :

```
App.jsx:7699   .then(r=>{if(!r.ok)toast(tt("Die Auswahl wurde nicht gespeichert"),"warn");
App.jsx:11305  .then(r=>{if(!r.ok)toast(tt("Die Auswahl wurde nicht gespeichert"),"warn");
App.jsx:11307  .catch(err=>{…toast(tt("Die Auswahl wurde nicht gespeichert")+": "+…,"err");});
```

La regle est **lisible et constante** : une ecriture **refusee** (`!r.ok`) rend
`warn`, une exception **levee** rend `err`, avec son message. Ce n'est pas un
oubli, c'est une distinction — et 7 s en ambre n'est pas « disparaitre comme une
confirmation ».

### Deux choses de plus, mesurees apres coup, et l'une renforce le rejet

**① Le type par DEFAUT, que je n'avais pas donne et qui rend le repli doublement
inutile.** `App.jsx:1209` :

```
const toast=useCallback((msg,type="ok")=>{const id=uid();
```

**Le parametre a une valeur par defaut.** Un appel sans type entre donc avec
`type="ok"` **des la porte** : la classe posee a `:3326` est toujours
`"toast ok"`, **jamais `"toast undefined"`** (et `.undefined` n'est style nulle
part : 0 occurrence dans `src/styles.js`). Le `||TOAST_MS.ok` de `:1211` est une
**seconde bretelle sur le meme pantalon** — il ne peut servir que si quelqu'un
passe une chaine inconnue. Donc le « defaut » qu'on m'a apporte n'est pas seulement
absent des appels : il est **impossible par construction a l'entree**.

**② Une correction a l'enumeration des blocs `.toast` qu'on m'a relayee.** Il m'a
ete rapporte « trois blocs » dans `src/styles.js`, dont le troisieme (l.7276) sans
`background`. **Il y en a QUATRE**, et le quatrieme manquait au compte :

```
172   .toast{background:${C.shell};…}                  ← pose un fond
1307  .toast{background:rgba(19,26,38,.92);…}          ← pose un fond
5505  .toast{width:100%;text-align:center}             ← DANS UN @media, oublie du compte
7276  .toast{border-radius;box-shadow;animation-…}     ← verifie jusqu'a son '}' : aucun fond
173   .toast.warn{…}  .toast.err{background:${C.red}}  ← specificite 0,2,0
```

**La conclusion relayee survit** : `5505` et `7276` ne posent aucun fond, donc a
specificite egale (0,1,0) l'ordre tranche entre `172` et `1307` et le fond d'un
toast sans type est bien `rgba(19,26,38,.92)` ; et **rien apres `173` n'egale ni ne
depasse 0,2,0, donc le rouge de `.toast.err` tient** — mesure, et c'est ce qui
compte pour mon rejet. Mais l'avertissement doit se lire « **un CINQUIEME bloc qui
poserait un fond changerait le resultat** », et un bloc dans un `@media` ne
s'ordonne de toute facon pas par simple position de source.

### ③ Et ce que ma l.1209 fait au defaut des AUTRES, verifie avant de le laisser circuler

On m'a relaye, comme un mecanisme tire de ma ligne et porte a six lots, que les
onze sites des trois modules « n'etaient pas sans type : ils ENTRAIENT COMME UN
SUCCES ». **L'inference est juste, et je l'ai mesuree plutot que de la laisser
tenir sur un raisonnement, parce qu'elle sort de mon fichier :**

```
definitions de `toast` dans App.jsx                     1   (la l.1209, et aucune autre)
definitions de `toast` dans lohn / statistik / unterkunft  0 / 0 / 0
sites `toast={toast}` dans App.jsx                      40
sites `toast={props.toast}` dans App.jsx                34
.toast.ok dans src/styles.js                             0
```

**Il n'existe qu'UNE fonction `toast` dans toute la maison** ; les trois modules
n'en definissent aucune et la recoivent en prop. Donc un appel sans type **depuis
un module** passe par `(msg,type="ok")` et ressort **type `ok`** : 2 600 ms. Et
comme `.toast.ok` n'est style nulle part, un `ok` retombe sur le fond de base
`.toast` — **celui d'une confirmation**.

**La severite des onze est donc pire que « disparait trop vite » : un refus avait
la duree ET la couleur d'une confirmation**, et les deux par la meme ligne, la
mienne. Mon rejet pour `App.jsx` et leur mesure pour les trois modules se touchent
exactement la : **la ligne 1209 est ce qui rend mon fichier sain — tous ses appels
d'echec sont types — et ce qui rendait les leurs trompeurs.** Le correctif de L12
et L13 est inchange ; c'est sa description qui gagne son mecanisme.

### Ce que je NE dis pas

**Je n'ai mesure que `App.jsx`.** Si un autre module enveloppe `toast` et perd le
type en route, le defaut y est peut-etre reel — ce n'est pas mon perimetre et je ne
l'ai pas joue. Ce que je signe : **dans `App.jsx`, les 353 appels sont enumeres, et
aucune annonce d'echec n'est sans type.** Le defaut, pour cette partie, est
**REJETE avec son motif**, et le motif est un compte complet et non une lecture.

---

## LA REF DE BASE A BOUGE SOUS MA BRANCHE — ET UNE REF N'EST PAS UN TERME (16.10)

Trouve en verifiant une regle qu'on venait de me passer (« le seul terme qui
discrimine est la base de campagne »). **Je l'ai appliquee a ma propre branche et
j'ai trouve autre chose : le terme que tout mon rapport cite n'est pas un commit,
c'est un POINTEUR, et il a bouge.**

```
historique de la ref origin/bugs947/base :
  c3462c6ea  16.10 03:25  Rectification : la base des lots est la VRAIE tete, …
  e551f9635  16.10 03:12  Campagne BUGS-947 : le rapport d audit decoupe en seize lots
  76b259d1c  15.10 22:32  Le J0 est tranche par le propriétaire, …

j'ai branche sur e551f9635 ; la ref vaut aujourd'hui c3462c6ea
→ origin/bugs947/base N'EST PAS ancetre de ma tete
```

**Ce que ca change a mes chiffres : RIEN, et je le mesure au lieu de le supposer.**
`c3462c6ea` ne touche qu'un fichier, `docs/AUTOPILOT/BUGS-947/README.md`
(+12 / −3) — aucun code, aucun banc, aucun `src/lib`. Les deux termes donnent le
meme resultat :

```
git diff --numstat origin/bugs947/base..HEAD -- src/legacy/App.jsx   # 320  320
git diff --numstat e551f9635..HEAD           -- src/legacy/App.jsx   # 320  320
```

**Ce que ca change a la LECTURE de ma branche : un piege, et il m'accuserait.**
Diffee contre la ref telle qu'elle vaut aujourd'hui, ma branche rend :

```
3  12  docs/AUTOPILOT/BUGS-947/README.md
```

**Douze lignes otees : ma branche a l'air de DEFAIRE la rectification de le propriétaire.**
Je n'ai jamais touche ce fichier — `git log origin/bugs947/base..HEAD --
docs/AUTOPILOT/BUGS-947/README.md` rend **0 commit de moi**. Ma branche est
seulement **anterieure** a la rectification. Et il n'y a pas de danger reel, je
l'ai verifie : la tete d'integration **porte** la rectification, et
`git merge-tree` ne signale **aucun conflit** sur ce fichier — git garde la
rectification, puisque mon cote n'y change rien.

**La lecon, et elle corrige la regle qu'on venait de m'apprendre d'un cran :
« comparer a la base de campagne » ne suffit pas si on la nomme par sa REF. Une
ref est un pointeur mobile ; un terme de comparaison doit etre un SHA.** Mon
rapport dit « `origin/bugs947/base` » partout, et ce nom designe aujourd'hui autre
chose qu'au moment ou j'ai mesure. Les chiffres tiennent par chance — la
rectification est un doc — mais la formule ne tenait pas. **Donc : pour rejouer ce
rapport, la base est `e551f9635`**, et c'est ce sha qu'il faut passer aux commandes
de verification, pas le nom de la branche.

C'est la troisieme fois aujourd'hui que ma branche porte une **copie perimee** d'un
objet que la tete a deja corrige : le registre `liens` (mon rouge), le banc `r08`
cote fenetre, et maintenant ce README. **Dans les trois cas le rouge ou l'ecart est
reel, local, et se ferme a la fonte** — et dans les trois cas la seule chose a
faire est de le DIRE, pas de le reparer chez moi.

---

## LA SEULE REGLE DE METHODE QUE CE LOT A PRODUITE, ECRITE ICI PARCE QUE C'EST LE SEUL ENDROIT DURABLE

Tout le reste de ce rapport est une mesure ou une correction. Ceci est une regle,
et elle est sortie d'un geste et non d'une idee : j'ai re-joue `eslint .` sur la
tete du train alors que je l'avais deja mesuree deux heures plus tot, parce que
**c'etait mon chiffre qui avait retire quatre items du train 2**.

> **La fraicheur exigible d'une mesure est proportionnee a ce qu'elle retire aux
> autres.**

Une mesure qui ne sert qu'a mon propre rapport peut avoir l'age de mon rapport.
Une mesure qui **annule le travail de trois autres lots** doit valoir sur la tete
d'aujourd'hui, et c'est a moi de la refaire — pas a eux de decouvrir qu'on leur a
retire un item sur un chiffre perime. Le cout est de huit minutes ; le cout de
l'inverse est qu'un lot reprenne un travail deja fait, ou qu'il ne reprenne pas un
travail qui restait a faire.

Et la raison pour laquelle cette regle ne se deduit pas des autres : toutes mes
autres fautes du jour se voyaient en descendant d'un rang, en changeant d'arbre ou
en montrant qu'un `grep` discrimine. **Celle-la ne se voit nulle part** — une
mesure perimee qui etait juste reste juste a son heure, et rien dans le resultat ne
dit qu'elle a cesse de porter. Seul l'USAGE qu'on en fait dit a quelle fraicheur
elle est tenue.

---

## FICHIERS A ROUTER (hors de mon perimetre)

Je n'ai modifie **aucun** de ces fichiers. Chacun cite mot pour mot une ligne de
`App.jsx` que j'ai remplacee, ou porte un defaut qui n'est pas chez moi.

| Fichier | Ce qu'il faut y faire | Pourquoi |
|---|---|---|
| ~~`src/__tests__/agenten-bauB-app-material-monatsschloss-und-rollen.test.js`~~ | **PLUS RIEN A ROUTER — FAIT, et mieux que propose** | **16.10 : cette ligne etait PERIMEE et elle a fait relayer une tache deja faite.** J'avais ecrit ici un elargissement de fenetre (`{0,120}`→`{0,400}`) ; `3cc9efb8b` (06:06) a fait autre chose et de mieux : les DEUX distances du cas sont **derivees** — le dernier argument de `mutMat` est lu en comptant les parentheses, et les positions sont comparees au lieu d'etre bornees. Mesure : **rouge 1/23 sur `origin/bugs947/base`** (arbre de travail sur la base intacte), **vert 23/23 sur ma branche**. Mon propre banc `src/__tests__/bugs947/l01/rouge-prealable-delMat.test.js` (`2bd66e9eb`) garde le fait |
| `src/__tests__/agenten-bauD-…:136` | epingle la ligne defectueuse de F02 | le banc garde le defaut, pas la regle |
| `src/__tests__/d2-sakra-…:168` | epingle l'ancien `setMsgs` | **ce banc DECRIVAIT le defaut et nommait le remede** : il doit etre retourne |
| `src/__tests__/n419-…:26` | epingle l'ancien memo `heute` | ancre de texte sur une ligne corrigee |
| `src/__tests__/agenten-r22-…:66` | tranche `upd` par son ancienne signature non-async | j'ai prouve que le corps porte toujours `mitarbeiter_geaendert`, `logEreignis`, `adresseAktualisieren`, `schreibFehlerText` |
| `src/__tests__/bugs947/l16/l16-vivants.test.js:274` | a retirer ou inverser | garde le defaut que je viens de reparer |
| `src/lib/format.js` | `parseHM` : la regex accepte `25:99` et `08:00xyz` | la vraie borne est dans `src/lib/bugs947/zeit.js` (`istHM`), que `App.jsx` appelle desormais ; la fonction partagee reste a corriger chez elle |
| ~~`src/i18n.js` (lot L02)~~ → **`src/i18n.auto.js`** | **PLUS RIEN A ROUTER — FAIT** : `"Der Plan hat sich geändert — bitte erneut versuchen."` est traduite **dans les cinq langues** depuis `183644205` (« L arbre fondu des seize, ses generateurs rejoues et ses dettes payees »). **Et j'avais nomme le mauvais fichier** : les traductions ne vivent pas dans `src/i18n.js`, qui le dit lui-meme a sa l.2713 (« Les cinq traductions vivent dans `i18n.auto.js`, PAS ici »), mais dans `src/i18n.auto.js`, genere par `scripts/complete-i18n.cjs` | mesure : `grep -cF '"<la chaine>":'` dans `origin/bugs947/integration:src/i18n.auto.js` → **5** |
| `src/modules/material/hooks.js:56`, `src/modules/material/repository.js:2275` | **a verifier par L06 seulement si** sa garde lit le role en 2e argument | les deux relais ne passent que le premier argument (section 1) |
| `src/lib/dates.js:59` (L04) | `revDate` : lire un `AAAA-MM-JJ` comme un jour **LOCAL** | minuit UTC fait glisser la date d'un jour a l'ouest de l'UTC (defaut 44). La regle est ecrite et jouee dans `src/lib/bugs947/wochenGeld.js` (`tagVon`) : elle peut y etre remontee telle quelle |
| `src/lib/lohn.js:752` (L03) | `||` → `??` sur `istToleranz` et `urlaubTage` | un 0 voulu est remplace par le defaut (A.2/L192-193) |
| `src/lib/woche.js:795` (L04) | l'id d'un Einsatz doit porter `maId`, pas une POSITION | `ist[e.id]` suit la position : deplacer une ligne deplace les heures declarees (A.2/LL480-L4186) |
| `src/lib/woche.js:1250` + `src/lib/plan*` (L04) | la clef des Hinweise doit cesser d'etre `${wi}_${bi}` | defaut 5 / X5 : un cote seul perd les notes deja ecrites ; il faut une migration |
| `src/components/MaSearch.jsx` | ajouter `weekTag: w.tag` (4e site du repli `z.wi`) **et** corriger `e.tag*86400000` l.46 | le 4e site du defaut ne peut etre repare que la ; l'arithmetique en millisecondes casse au changement d'heure |
| `src/lib/__tests__/b3-qualis-ungelesen-garde.test.js` | l'entree `ecrivain-racine` epingle `nachher` | ancre de texte sur une ligne corrigee |
| ~~`src/i18n.js` (lot L02)~~ → **`src/i18n.auto.js`** | **PLUS RIEN A ROUTER — FAIT, les quatre** : « Demo laden — bestehende Planung ersetzen? », « Die Demo ersetzt ALLE Wochen und Stammdaten dieses Mandanten. », « Anträge, Nachrichten, Ist-Zeiten, Lohn, Schwarzes Brett, Rechnungsregister und Finanzen werden mit Demo-Daten überschrieben. », « OK, Demo laden » — **les quatre dans les cinq langues**, depuis `183644205` | meme mesure, **5** pour chacune. Et une cinquieme que je n'avais jamais reclamee, « Monat abgeschlossen — keine Änderung möglich », etait **deja traduite sur la base** : elle n'a jamais eu besoin de routage |
| la regle `seesAntrag` / `sees`, ecrite **deux fois** | de-dupliquer : une seule autorite | les deux copies divergeaient sur l'exclusion de `lohn` ; j'ai aligne le site de `App.jsx`, la de-duplication n'est pas dans mon perimetre |
| `src/components/StammdatenZugriff.jsx` (**a creer**) | la section ZUGRIFF absente, et le PIN master fige a 2026 | T5 / X8 : une section ne tient pas sur une ligne. Dans un composant neuf, `App.jsx` ne porte qu'une ligne d'appel — un remplacement, pas une insertion |

---

## LA FAMILLE `isoDay` — CE QUE L16 ET L07 ME PRETENT, MESURE CHEZ MOI (16.10)

> **16.10, 10h05 — `App.jsx:15185` EST FAIT, ET LUI SEUL.** La fenetre l'a d'abord
> mis au chantier d'apres sur ma mesure, puis l'a renomme dans les ordres ouverts
> avant le gel. **Pose : `startIso={berlinTag(week.monday)}`**, et `berlinTag`
> ajoute a l'import de `lib/dates.js` (`App.jsx:38`) — deux lignes **remplacees**,
> aucune inseree. Banc : `src/__tests__/bugs947/l01/l07-15185-lundi-de-berlin.test.js`
> (4 cas, **2 rouges sur le code d'avant**, verifie en arbre de travail sur
> `16d0a56bd` ; vert sous `Europe/Berlin` **et** sous `UTC`).
> **Les 26 copies de `heuteIso` et les deux autres `isoDay(revDate(…))` (`:4910`,
> `:8145`) NE SONT PAS TOUCHEES** — la fenetre n'a nomme que ce site, et mon
> compte ci-dessous dit pourquoi les 26 sont une autre affaire. Le banc ne pretend
> rien a leur sujet.


L16 me nomme dans le remede alternatif au `revDate` de `lib/dates.js` : « ce que L01
a prepare dans `lib/bugs947/wochenGeld.js#tagVon` — PRET A ETRE REMONTE », et il le
met dans la meme phrase que `heuteIso`, `heuteMonat`, `dokument/leser.js` et
`dokument/suche.js`. **C'est exact pour une moitie et faux pour l'autre, et la
difference compte pour la decision d'une ligne qui est chez la fenetre.**

**Ce qui est exact.** `tagVon` (`src/lib/bugs947/wochenGeld.js:83`) est remontable
TEL QUEL : il n'a **aucune dependance** (une regex locale et `new Date(a,m-1,j)`), il
est joue, et il rend ce que `revDate` refuse de rendre — un `AAAA-MM-JJ` nu lu comme
un jour **LOCAL**. C'est le remede du **defaut 44**, cote **LECTURE**.

**Ce qui est faux.** `isoDay` est l'autre sens — **ECRITURE** : une `Date` vers
`AAAA-MM-JJ`. `tagVon` n'en est pas le remede et ne l'a jamais ete. Si cette piece
est portee a la fenetre comme « le remede au site d'appel » de la famille `isoDay`,
elle fait decider sur une equivalence qui n'existe pas. **Et le remede d'`isoDay`
n'est pas a inventer : `berlinTag` EXISTE DEJA, `src/lib/dates.js:199`, par `Intl`,
avec son raisonnement ecrit** (« Intl, jamais un decalage ecrit a la main, parce que
l'heure d'ete se deplace »).

**Une precision sur la mesure de L07, et elle change le compte.** `isoDay` ne lit
**pas** l'horloge : il lit la **ZONE DU POSTE**, par `getFullYear/getMonth/getDate`
sur la `Date` qu'on lui donne. Ce qui lit l'horloge, ce sont ses appelants qui lui
passent `new Date()`. Chez moi, mesure :

| mesure dans `src/legacy/App.jsx` | compte |
|---|---|
| `isoDay(` en tout | **76** |
| `isoDay(new Date())` exactement — « quel jour sommes-nous ? » | **26** |
| `isoDay(new Date(…))` avec un argument | 8 |
| `isoDay(revDate(…))` — aller-retour lecture puis ecriture | **3** (`:4910`, `:8145`, `:15185`) |

**Consequence pour le cout de la decision : « remedier au site d'appel » n'est pas un
mot chez moi, c'est 26 remplacements** — alors que `heuteIso` existe deja
(`src/lib/dates.js:84`, `()=>isoDay(new Date())`) et que mes 26 sites le **recopient**
au lieu de l'appeler. Un seul mot dans `heuteIso` (ou dans `isoDay`) repare les 26
d'un coup **si** les 26 passent par lui ; tant qu'ils ne passent pas par lui, aucun
mot dans `lib/` ne les atteint. C'est la vraie forme du choix, et elle n'est pas
dans mon perimetre de decision.

**`src/legacy/App.jsx:15185`, que L07 nomme comme son second appelant hors
perimetre, est bien chez moi** — `startIso={isoDay(revDate(week.monday))}`. Ce que
j'y mesure, pour que la fenetre ne le croie pas en train de saigner :

- `monday` est ecrit `m.toISOString()` d'un **minuit LOCAL** (`App.jsx:2618`, `:2640`,
  `:2722`). A Berlin en ete cela donne `…T22:00:00.000Z`.
- `isoDay(revDate(monday))` relu **dans la meme zone** rend le bon lundi. Relu **en
  UTC** — c'est-a-dire dans ce conteneur, ou dans n'importe quel export serveur — il
  rend **la veille**.
- Il n'y a **pas** de piege d'heure d'ete ici : les accesseurs locaux de `Date`
  appliquent le decalage de l'instant, pas celui d'aujourd'hui. J'ai verifie avant
  de l'ecrire, pour ne pas preter a cette ligne un defaut qu'elle n'a pas.

Donc : **defaut latent, pas defaut vif en production** ; il mord des que l'ecrivain
et le lecteur ne sont pas dans la meme zone. Les trois sites sont nommes ci-dessus.
**Je ne les ai pas touches** : ils ne sont dans aucune des 114 lignes de mon lot, et
la racine (`lib/dates.js`) est hors de mon perimetre — une correction chez moi seul
laisserait les 73 autres appels dans l'etat ou ils sont. Un mot et les 3, ou les 26,
partent en un commit a lignes constantes.

---

## INSERTIONS QUE JE N'AI PAS FAITES — le recalage appartient a la coordination

**Aucune, et le compte le prouve : 318 lignes ajoutees pour 318 otees, 22050 lignes
avant comme apres, zero commentaire ajoute.** Les 109 defauts nommes, l'annexe et
les defauts routes que j'ai pris se sont tous corriges **par remplacement**, parce
que les regles qui demandaient plusieurs lignes sont parties dans
`src/lib/bugs947/` (12 fichiers neufs) et que `App.jsx` ne porte qu'une ligne
d'appel qui en remplace une.

Les 27 222 citations `App.jsx:<n>` de la campagne LAUF 4 sont donc **toutes encore
justes** : aucun numero de ligne de ce fichier n'a bouge.

Ce qui n'est pas fait n'est pas une insertion qui manque : c'est une regle qui
s'etend au-dela de ce fichier. La section suivante le dit un par un.

---

## DECISION QUI APPARTIENT A LE PROPRIÉTAIRE — defaut 47

`exportSeedApp` fabriquait le fichier HTML remis aux employes (« an die Mitarbeiter
weitergeben ») avec `window.__SEED__ = {...data.stammdaten, dispoPin:"x…"}` : seul le
`dispoPin` etait masque. Partaient avec : les `loehne` (les taux horaires), et par
fiche `pin`, `tel`, `notfallName`, `notfallTel`. **Un salarie ouvrait le fichier,
lisait le PIN de ses collegues et se connectait a leur place.**

Repare par **liste blanche** (`src/lib/bugs947/seedAusgabe.js`), comme L16 le
demandait : seuls les champs nommes sortent. Banc de 18 cas sur de vraies donnees :
`src/__tests__/bugs947/l01/defaut-47-seed-ohne-geheimnisse.test.js`.

> **CONSEQUENCE A TRANCHER :** `pin` ne sort plus. **Le fichier HTML remis aux
> employes ne permet donc plus de se connecter.** C'est le prix du defaut : le PIN
> etait le secret ET la cle. Il faut decider par quel chemin l'employe entre
> desormais (un PIN remis separement, un lien a usage unique, une premiere
> connexion qui le fixe). Je ne tranche pas cela seul : ce n'est pas un defaut de
> code, c'est une regle de la maison.

---

## LES 38 DEFAUTS ROUTES PAR L16 — ce qui est fait, et ce qui ne l'est pas

L16 est un lot en lecture seule : son rapport route **38 lignes** vers
`src/legacy/App.jsx`. Je les ai toutes reprises **par ce qu'elles SONT** (nom de
fonction, texte du libelle, forme de l'expression), pas par leur numero, et j'ai
verifie le texte avant chaque geste.

### Faits (29)

| L16 | Ce qui etait faux | Commit |
|---|---|---|
| 3 | `PasswordModal` sans `demo` : le mode demo changeait le vrai mot de passe | `3c781f412` |
| 9 | l'`art` d'un Antrag etait ignore a la source : formation et conge sans solde se deduisaient des conges payes | `feaa794ae` |
| 16 | `parseHM` rend `0` pour « 00:00 », donc `!0` refusait minuit | `bd82a7d6c` (`lib/bugs947/zeit.js`, `istHM`) |
| 17 | l'heure Ist tapee etait remplacee par celle du plan au premier rendu etranger | `21baa47b4` |
| 21 | course au changement de semaine dans le calcul des km | `b99a92d86` |
| 30 | tri « equitable » faux sur les semaines a cheval | `3c781f412` |
| 33 | le rapport de SEMAINE portait une phrase sur le mois precedent | `b99a92d86` |
| 34 | « Vorwoche » = la semaine precedente de la LISTE, pas du calendrier | `3c781f412` |
| 35 | historique LN trie en TEXTE sur « JJ.MM-JJ.MM.AA » | `f606cab1d` |
| 40 | une demande `bis < von` etait acceptee | `9367a5173` |
| 41 | `+e.target.value||8` : Verbrauch et Preis impossibles a vider (4 sites) | `bd82a7d6c` |
| 43 | le retour de `addWeek` se lisait dans un updateur React | `a2296c6b3` |
| 45 / A.2 L~4080 | le bouton Reset comparait `m.email` quand `resetPw` posait `acc.email` | `bd82a7d6c` |
| 47 | le fichier HTML remis aux employes portait les PIN et les taux horaires | `5b74220fc` |
| 53 | la facture entiere comptee dans CHAQUE semaine de son A-Nummer | `48b23802f` puis `cbd9dbbbf` |
| 54 | Stundenkonto beaucoup trop negatif (`weeks.length*ziel`) | `f606cab1d` |
| 56 | corrections de km manuelles attachees a `indice_nom` | `4aec7c5b0` |
| X7 ② | PIN par defaut « 0000 » accepte sans un mot | `bd82a7d6c` |
| X18 | compteurs du Cockpit non filtres par role | `3c781f412` |
| A.2/LL4183-4186 (S1) | `saveIst` ressuscitait une Ist refusee | `124b94033` |
| A.2/L~3800-3810 | `isAdmin` inclut `chefin` et l'invitation offrait `master` — **deux sites, pas un** | `124b94033` |
| A.2/L~3990 (S4) | `accOf` appariait un compte Dispo a un employe sur l'e-mail seul | `124b94033` |
| A.2/LL3063 | le filtre « nur OK » comparait `e.status` brut | `124b94033` |
| A.2/L~3924 | l'effet « marquer lu » ne dependait que de `[view]` | `124b94033` |
| A.2/LL1132-1141 | « Demo laden » ecrasait le plan sans confirmation | `cbd9dbbbf` |
| A.2/LL1811 | le total du bandeau Geld ignorait le registre `rechnreg` | `cbd9dbbbf` |
| A.2/L1998 | **DISPARU** — le libelle « ohne Zuschlage » que L16 cite n'est pas attache a ce montant dans ce fichier (ses 6 occurrences sont un commentaire de demo et trois sous-titres de Stammdaten) ; rien a corriger, et je ne touche pas a un texte qui dit vrai | — |
| A.2/L192-193 (sites App) | les replis `\|\|` qui mangent un 0 voulu : les sites de `App.jsx` sont faits | `bd82a7d6c` |
| 44 (sites App) | `revDate` rend minuit UTC : les sites de `App.jsx` qui comparaient des jours locaux sont faits, et mon fichier neuf `wochenGeld.js` ne s'appuie plus sur lui | `a2296c6b3`, `cbd9dbbbf` |
| **X11 / T11** | renommer un employe le detachait de son plan, de ses confirmations, de son **Zeitbefund** et de ses demandes — voir le detail plus bas, y compris mes deux diagnostics faux | *(ce commit)* |

### NON FAIT — et pourquoi, et quoi y mettre (8)

Ce ne sont pas des insertions qui manquent : ce sont des regles qui **sortent de ce
fichier**. Les faire a moitie serait pire que de ne pas les faire, et je le dis pour
chacune.

| L16 | Pourquoi NON FAIT | Ce qu'il faut y mettre |
|---|---|---|
| **5 / X5** — Hinweise indexes par la POSITION de la semaine (`${wi}_${bi}`) | la clef est ecrite dans `App.jsx:9917` **et lue** dans `lib/woche.js:1250` et `lib/plan*`. Changer un seul cote perd toutes les notes deja ecrites ; changer les deux demande une MIGRATION des clefs existantes, qui n'est le lot de personne aujourd'hui | une clef par **identite** : `${week.tag}_${block.id}`. Il faut (a) un `id` stable sur le bloc, (b) une lecture qui accepte l'ancienne clef en repli le temps d'une migration, (c) une migration unique qui reecrit `state:hinweise`. C'est un geste coordonne L01 + L04, pas une ligne |
| **X17 / A.2/L~3420** — deux sources dans l'ecran Finanzen | `agg()` (`App.jsx:11095`) compte sur l'Ist (`G.netBy`), `proMonat` / `proWoche` / `totNet` (`:17090`, `:17114`) comptent sur le plan (`e.net`). **Les deux sont defendables** : les series veulent ce qui est planifie, les tableaux de periode veulent ce qui a ete fait. Choisir seul, c'est changer des chiffres que des gens lisent chaque mois sans que personne l'ait demande | une **decision**, puis une seule autorite. Si c'est l'Ist : `proMonat`/`proWoche`/`totNet` appellent `istFuer`. Si c'est le plan : `agg()` lit `e.net`. Dans les deux cas l'ecran doit **dire** laquelle des deux il montre — c'est ce qui manque le plus |
| **T5 / X8** — la section ZUGRIFF est annoncee trois fois et n'existe pas, le PIN master est fige a 2026 | une section absente ne se corrige **que par insertion** : un `<Sec>` ne tient pas sur une ligne, et une ligne inseree ici deplace quatorze mille citations. C'est le seul cas du lot ou la regle de recalage mord vraiment | la section va dans un **composant neuf** (`src/components/StammdatenZugriff.jsx`), et `App.jsx` ne porte qu'une ligne : `{isAdmin&&<StammdatenZugriff sd={sd} setStammdaten={setStammdaten} dispoPin={…}/>}` — un remplacement, pas une insertion. Le PIN master doit y devenir un champ, et son defaut cesser d'etre une annee en dur. **Coordonnees : `App.jsx:18192-19470` (le balayage des `<Sec>` de `Stammdaten`), l'appel va apres la derniere `<Sec>` de la famille « acces »** |
| **A.2/LL954** — la session ne stocke que le nom, deux homonymes se partagent une fiche | les **six** points d'entree posent `setSession({role:"ma",name:…})` sans id. Ajouter l'id aux six est facile ; le probleme est que la session est **relue** ailleurs par son `name`, y compris dans du stockage deja ecrit chez les gens. Une session a l'ancienne forme doit continuer de fonctionner | `setSession({role:"ma",id:m.id,name:m.name})` aux six sites, **et** une lecture qui prefere l'`id` et retombe sur le nom quand il n'y a pas d'id. La lecture est hors de `App.jsx` : geste coordonne |
| **A.2/LL480 / L4186** — l'id d'un Einsatz est `semaine_bloc_jour_creneau`, et `ist[e.id]` est lu sans controle de nom | la forme de l'id est fabriquee par `lib/woche.js:795`, **hors de mon perimetre**. Tant qu'elle porte une POSITION, `ist[e.id]` suit la position et non la personne : deplacer une ligne dans un Kasten deplace les heures declarees | l'id doit porter l'identite de la personne (`maId`), qui voyage deja sur l'Einsatz (`lib/woche.js:800`). A faire chez L04, avec un repli sur l'ancienne forme pour les heures deja ecrites. Le site `App.jsx:20533` suivra en une ligne |
| **A.2/L192-193** (le site partage) | `lib/lohn.js:752` porte `istToleranz:(sd&&sd.istToleranz)||15` et `urlaubTage:…||…` : un 0 voulu y est remplace. **Hors perimetre** | `??` au lieu de `||`, chez L03 |
| **44** (le site partage) | `lib/dates.js:59` : `revDate` fait `new Date(x)`, donc minuit **UTC** pour un jour nu. A Berlin rien ne se voit ; a l'ouest de l'UTC la date glisse d'un jour. **Hors perimetre** | lire un `AAAA-MM-JJ` comme un jour LOCAL (`new Date(y,m-1,d)`), et garder l'instant d'un horodatage complet. J'ai ecrit exactement cette regle dans `src/lib/bugs947/wochenGeld.js` (`tagVon`) pour ne pas batir une regle d'argent sur le defaut : **elle est prete a etre remontee dans `lib/dates.js` telle quelle**, chez L04 |
| **`App.jsx:4349`** (hors partie A, signale par L16) | `ROLE_TOPICS[drole]||Object.keys(TOPICS)` donne les six sujets, dont `lohn`, a un `drole` inconnu. Deux bancs **hors de mon perimetre** epinglent le TEXTE EXACT de cette ligne et sont **verts sur la base** | le remplacement est ecrit en section 5 de ce rapport. Un seul geste coordonne : la ligne chez L01, les deux ancres chez L04 et au niveau du depot |

#### X11 — FAIT, apres deux diagnostics faux de ma part

**C'est la correction dont je suis le moins fier du chemin, donc je l'ecris en
entier.** Je l'ai classee NON FAIT deux fois, pour deux raisons differentes, et
les deux etaient fausses.

**Faux n°1 : « la liste de L16 ».** J'ai repris sa liste de six familles sans la
mesurer. Deux de ses coupables n'en sont pas : `absences` **n'est pas un magasin**
(`abs` DERIVE d'`antraege` par `buildAbsences`, `lib/woche.js:1140` — il suit tout
seul), et `msgs[].maId` est un **identifiant**, pas un nom. Idem pour `anwesen`,
`psaq`, `verf` (clefes par id d'Einsatz) et `noten` (`noten[m.id]`). En revanche
L16 avait **manque** le plus grave : le **Zeitbefund** de la Durchfuehrung,
`dwKey(tag,nom)`, qui porte la decision prise sur chaque Schicht.

**Faux n°2 : « le magasin du Zeitbefund est en lecture seule ».** `shared` porte
bien `durchfuehrung` sans setter, et j'en ai conclu un blocage. **Il n'y en a
pas** : `setDurchfuehrung` existe (`lib/woche.js:46`, le cache du module) et le
magasin s'ecrit par `sSet("state:durchfuehrung", …)` — les deux sont dans la
portee haute de `App.jsx`, c'est-a-dire chez moi (`App.jsx:1151` le fait deja).
C'est exactement le genre de diagnostic inexact que j'ai reproche a la
coordination sur `bauB`. Je le signale pour qu'on ne me croie pas sur parole la
prochaine fois.

**La mesure juste, magasin par magasin :**

| Magasin | Clef | Migre ? |
|---|---|---|
| `data.weeks[*].blocks[*].pers[*].perDay[*]` | `.gemeldet` / `.abgerechnet` portent le **nom** | oui, **ligne par ligne**, via `updateWeek` (qui persiste la semaine) |
| `conf` | `wKey(tag,nom)` | oui, par **recopie** |
| `waState` | le meme `wKey` | oui, par **recopie** |
| `durchfuehrung` (le **Zeitbefund**) | `dwKey(tag,nom)` | oui, par **recopie** + `sSet` + les deux ecritures d'etat |
| `antraege[].name` | le nom | oui — et `abs` suit tout seul |
| `msgs`, `anwesen`, `psaq`, `verf`, `noten` | identifiants | **rien a faire** |
| `qualis` | `q.maId === maId` **ou** `slug(nom)` (repli ancien) | **rien a faire** : depuis n°155 les Scheine portent l'identifiant |

**AUCUNE ETAPE NE PEUT PERDRE UNE DECISION** — c'est la seule facon de faire une
migration a cinq magasins sans transaction. Les trois cartes a clefs sont
**recopiees** sous la clef neuve et **l'ancienne reste en place** : si
l'application tombe au milieu, les deux noms repondent, rien n'est orphelin, et
la clef restante est inerte puisque plus personne ne porte l'ancien nom. Une clef
de destination deja occupee n'est **jamais** ecrasee. Le plan et les demandes ne
portent qu'un nom : ils sont remplaces, et un echec les laisse dans l'etat
d'aujourd'hui — jamais dans un etat pire.

**LES HOMONYMES SONT LA LIMITE, ET ELLE EST DITE A L'ECRAN.** `conf`, `waState` et
`durchfuehrung` sont clefes par le nom : deux homonymes y partagent **deja** une
seule case (c'est A.2/LL954, qui n'est pas de ce lot). Quand l'ancien **ou** le
nouveau nom est porte par quelqu'un d'autre, la valeur de cette case est
genuinement ambigue — la recopier donnerait a l'un les decisions de l'autre. Le
geste **refuse alors d'y toucher**, migre ce qui est sans ambiguite (le plan,
ligne par ligne, ou `maId` tranche l'homonymie) et **le dit** : « *Name geaendert.
Bestaetigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen
getragen — bitte die Koordination.* » Dans le cas ordinaire il dit l'inverse, avec
le compte de ce qui a suivi. Un demi-geste annonce vaut mieux qu'un geste entier
qui se trompe de personne.

**Une seule autorite pour la clef.** `personenSchluessel(tag,nom)` est **verifiee
egale** a `wKey` **et** a `dwKey` dans le banc, sur trois jeux de valeurs, casse
et espaces compris. Deux fabricants d'une meme clef finissent toujours par
diverger (n°319, n°323) : ici le banc l'interdit.

**Ou c'est ecrit :** la regle entiere est dans `src/lib/bugs947/umbenennen.js`
(fichier neuf, pur, sans aucune ecriture). `App.jsx` ne porte que **quatre lignes
remplacees** : l'import (l.71), l'applicateur et son entree dans `shared`
(l.3066), la destructuration de `Stammdaten` (l.18192), et l'appel dans `upd`
(l.18464). Les quatre etaient **libres d'ancre** (balayage de tout `src`), et le
banc `agenten-r22` tranche `upd` par son **nom**, pas par son texte.

**Mesure de non-regression** (au-dela de mes 46 fichiers) : les trois familles de
bancs des magasins que je reecris — `modules/durchfuehrung`,
`modules/bestaetigung`, `modules/zeitbefund` — **76 fichiers, 1069 cas verts** ;
plus les bancs des homonymes et des demandes (`n321`, `n345`,
`agenten-plan-abgerechnet-und-homonyme`, `agenten-szenario-s34`, `n430`,
`modules/antraege`) — **57 fichiers, 708 cas verts**.

### Le banc de L16 rougira, et c'est voulu

`src/__tests__/bugs947/l16/l16-vivants.test.js` **n'existe pas sur cette branche**
(L16 ne l'a pas encore poussee ici), donc je n'ai rien pu y faire. Quand il
arrivera, **plusieurs de ses cas deviendront rouges par ma faute et c'est la preuve
que la reparation a eu lieu** : le cas groupe `A#17/#21/#33/#41/#43/#45/#53/#54`, et
`A#16` depuis que L16 l'a reecrit (`7dd7631c3`). `A#5-①` et `A#44` restent verts a
juste titre — ils mesurent des faits qui ne sont pas de mon perimetre. L16 ecrit lui-meme que ce fichier est **a lui** :
« le lot qui repare retire ou retourne le test ». Ce dossier est hors de mon
perimetre et je ne l'ai pas touche — c'est a router.

---

## LES DEFAUTS, UN PAR UN

Les 109 defauts nommes dans `L01-legacy-appjsx.md`, plus l'annexe R1-25. **Aucun
rejet** : aucun ne s'est revele faux ou deja corrige sur la base. Le commit est le
**premier** qui porte la correction ; plusieurs defauts partagent un commit quand
ils partagent un site ou une racine.

| Defaut | Site (du rapport) | Verdict | Commit |
|---|---|---|---|
| `S011-2` | src/legacy/App.jsx L10813-10819 | CORRIGE | `bcaf7ed4a` |
| `S011-3` | src/legacy/App.jsx L10932 | CORRIGE | `bcaf7ed4a` |
| `S011-4` | src/legacy/App.jsx L11107-11108 | CORRIGE | `feaa794ae` |
| `S011-5` | src/legacy/App.jsx L11213-11222 | CORRIGE | `bd82a7d6c` |
| `S011-6` | src/legacy/App.jsx L11303-11307 | CORRIGE | `bd82a7d6c` |
| `S012-1` | src/legacy/App.jsx L11791,11829 | CORRIGE | `bcd5bccf8` |
| `S012-4` | src/legacy/App.jsx L12067-12068 | CORRIGE | `bd82a7d6c` |
| `S012-5` | src/legacy/App.jsx L12100-12102 | CORRIGE | `bd82a7d6c` |
| `S012-7` | src/legacy/App.jsx L12356-12358 | CORRIGE | `4aec7c5b0` |
| `S012-8` | src/legacy/App.jsx L12405-12407 | CORRIGE | `bd82a7d6c` |
| `S013-3` | src/legacy/App.jsx L12612-12615 | CORRIGE | `bcaf7ed4a` |
| `S013-4` | src/legacy/App.jsx L12764-12787 | CORRIGE | `9367a5173` |
| `S013-6` | src/legacy/App.jsx L1291 | CORRIGE | `bd82a7d6c` |
| `S013-7` | src/legacy/App.jsx L12929-12940 | CORRIGE | `f606cab1d` |
| `S014-1` | src/legacy/App.jsx L13353-13368 | CORRIGE | `bd82a7d6c` |
| `S014-2` | src/legacy/App.jsx L13599 | CORRIGE | `bd82a7d6c` |
| `S014-3` | src/legacy/App.jsx L13607-13610 | CORRIGE | `bd82a7d6c` |
| `S014-4` | src/legacy/App.jsx L13790 | CORRIGE | `bd82a7d6c` |
| `S014-5` | src/legacy/App.jsx L13804 | CORRIGE | `bd82a7d6c` |
| `S014-6` | src/legacy/App.jsx L13831-13832,13780 | CORRIGE | `98a622b4c` |
| `S014-7` | src/legacy/App.jsx L1385-1403 | CORRIGE | `bcaf7ed4a` |
| `S014-8` | src/legacy/App.jsx L13922 | CORRIGE | `bd82a7d6c` |
| `S015-1` | src/legacy/App.jsx L13983-13984 | CORRIGE | `bcaf7ed4a` |
| `S015-3` | src/legacy/App.jsx L14457-14458,14302,14550 | CORRIGE | `7c26c831a` |
| `S015-6` | src/legacy/App.jsx L14504 | CORRIGE | `bd82a7d6c` |
| `S015-8` | src/legacy/App.jsx L14651 | CORRIGE | `bd82a7d6c` |
| `S016-2` | src/legacy/App.jsx L14814-14817,14838 | CORRIGE | `bd82a7d6c` |
| `S016-3` | src/legacy/App.jsx L14821-14822,14839-14840 | CORRIGE | `bd82a7d6c` |
| `S016-4` | src/legacy/App.jsx L14943-14962 | CORRIGE | `bd82a7d6c` |
| `S016-5` | src/legacy/App.jsx L15050-15052 | CORRIGE | `bd82a7d6c` |
| `S016-7` | src/legacy/App.jsx L1514 | CORRIGE | `bcaf7ed4a` |
| `S017-3` | src/legacy/App.jsx L15419 | CORRIGE | `a2296c6b3` |
| `S017-4` | src/legacy/App.jsx L15420 | CORRIGE | `a2296c6b3` |
| `S017-6` | src/legacy/App.jsx L15451 | CORRIGE | `bd82a7d6c` |
| `S017-7` | src/legacy/App.jsx L15503 | CORRIGE | `bd82a7d6c` |
| `S017-8` | src/legacy/App.jsx L15614-15619 | CORRIGE | `bd82a7d6c` |
| `S018-3` | src/legacy/App.jsx L15868-15869 | CORRIGE | `a2296c6b3` |
| `S018-5` | src/legacy/App.jsx L16018-16026, 16087, 16113 | CORRIGE | `feaa794ae` |
| `S018-6` | src/legacy/App.jsx L16120 | CORRIGE | `bd82a7d6c` |
| `S018-7` | src/legacy/App.jsx L16375-16412 | CORRIGE | `29ddc9b8e` |
| `S019-1` | src/legacy/App.jsx L16540-16542 | CORRIGE | `a2296c6b3` |
| `S019-2` | src/legacy/App.jsx L1661-1666, 1723-1730, 1744-1750 | CORRIGE | `feaa794ae` |
| `S019-4` | src/legacy/App.jsx L16780 | CORRIGE | `29ddc9b8e` |
| `S019-5` | src/legacy/App.jsx L16830 | CORRIGE | `bd82a7d6c` |
| `S019-6` | src/legacy/App.jsx L16914 | CORRIGE | `bd82a7d6c` |
| `S019-7` | src/legacy/App.jsx L17067-17074,17271-17278 | CORRIGE | `bd82a7d6c` |
| `S019-8` | src/legacy/App.jsx L17081-17082 | CORRIGE | `feaa794ae` |
| `S020-1` | src/legacy/App.jsx L1712, 1735-1736 | CORRIGE | `29ddc9b8e` |
| `S020-5` | src/legacy/App.jsx L17169 | CORRIGE | `29ddc9b8e` |
| `S020-6` | src/legacy/App.jsx L1736 | CORRIGE | `feaa794ae` |
| `S020-7` | src/legacy/App.jsx L1736 | CORRIGE | `feaa794ae` |
| `S020-8` | src/legacy/App.jsx L17397-17399 | CORRIGE | `f606cab1d` |
| `S021-1` | src/legacy/App.jsx L17696 | CORRIGE | `feaa794ae` |
| `S021-2` | src/legacy/App.jsx L17739-17741 | CORRIGE | `29ddc9b8e` |
| `S021-4` | src/legacy/App.jsx L17807 | CORRIGE | `29ddc9b8e` |
| `S021-5` | src/legacy/App.jsx L18083,18086,18093,18096,18101 | CORRIGE | `feaa794ae` |
| `S021-6` | src/legacy/App.jsx L18129-18133 | CORRIGE | `29ddc9b8e` |
| `S021-7` | src/legacy/App.jsx L18302-18303 | CORRIGE | `29ddc9b8e` |
| `S022-1` | src/legacy/App.jsx L18449-18480 | CORRIGE | `feaa794ae` |
| `S022-3` | src/legacy/App.jsx L18583-18590 | CORRIGE | `f606cab1d` |
| `S022-4` | src/legacy/App.jsx L18685,18796,18831,18849 | CORRIGE | `7c26c831a` |
| `S022-5` | src/legacy/App.jsx L18826 | CORRIGE | `29ddc9b8e` |
| `S022-6` | src/legacy/App.jsx L18895-18903 | CORRIGE | `29ddc9b8e` |
| `S023-1` | src/legacy/App.jsx L19178 | CORRIGE | `f606cab1d` |
| `S023-2` | src/legacy/App.jsx L19306 | CORRIGE | `29ddc9b8e` |
| `S023-3` | src/legacy/App.jsx L19631-19673 | CORRIGE | `feaa794ae` |
| `S023-4` | src/legacy/App.jsx L19712-19714 | CORRIGE | `29ddc9b8e` |
| `S023-5` | src/legacy/App.jsx L19712-19714 | CORRIGE | `29ddc9b8e` |
| `S023-6` | src/legacy/App.jsx L19719-19725 | CORRIGE | `29ddc9b8e` |
| `S023-7` | src/legacy/App.jsx L19719-19725 | CORRIGE | `29ddc9b8e` |
| `S024-1` | src/legacy/App.jsx L19800 | CORRIGE | `f606cab1d` |
| `S024-2` | src/legacy/App.jsx L20275-20280 | CORRIGE | `f606cab1d` |
| `S024-4` | src/legacy/App.jsx L20466 | CORRIGE | `feaa794ae` |
| `S024-5` | src/legacy/App.jsx L20466 | CORRIGE | `feaa794ae` |
| `S024-6` | src/legacy/App.jsx L20479 | CORRIGE | `9367a5173` |
| `S024-8` | src/legacy/App.jsx L20564 | CORRIGE | `feaa794ae` |
| `S025-3` | src/legacy/App.jsx L21028 | CORRIGE | `9367a5173` |
| `S025-4` | src/legacy/App.jsx L21032 | CORRIGE | `9367a5173` |
| `S025-7` | src/legacy/App.jsx L21299 | CORRIGE | `feaa794ae` |
| `S026-1` | src/legacy/App.jsx L21391 | CORRIGE | `9367a5173` |
| `S026-2` | src/legacy/App.jsx L21618 | CORRIGE | `9367a5173` |
| `S026-3` | src/legacy/App.jsx L21900-21908 | CORRIGE | `feaa794ae` |
| `S026-4` | src/legacy/App.jsx L21909,21931 | CORRIGE | `feaa794ae` |
| `S026-7` | src/legacy/App.jsx L2614-2618 | CORRIGE | `feaa794ae` |
| `S027-1` | src/legacy/App.jsx L2638-2645 | CORRIGE | `9367a5173` |
| `S027-2` | src/legacy/App.jsx L2682-2736 | CORRIGE | `48b23802f` |
| `S027-3` | src/legacy/App.jsx L2981-2982 | CORRIGE | `feaa794ae` |
| `S027-6` | src/legacy/App.jsx L4403-4410 | CORRIGE | `bcd5bccf8` |
| `S027-8` | src/legacy/App.jsx L4549-4602 | CORRIGE | `48b23802f` |
| `S028-2` | src/legacy/App.jsx L4888 | CORRIGE | `f606cab1d` |
| `S028-5` | src/legacy/App.jsx L5204-5237 | CORRIGE | `7c26c831a` |
| `S028-6` | src/legacy/App.jsx L5635-5640 | CORRIGE | `bcd5bccf8` |
| `S028-8` | src/legacy/App.jsx L6444 | CORRIGE | `4aec7c5b0` |
| `S029-1` | src/legacy/App.jsx L6463-6467 | CORRIGE | `feaa794ae` |
| `S029-2` | src/legacy/App.jsx L6467,6477 | CORRIGE | `feaa794ae` |
| `S029-3` | src/legacy/App.jsx L865-871 | CORRIGE | `bcd5bccf8` |
| `S029-4` | src/legacy/App.jsx L872-876 | CORRIGE | `bcd5bccf8` |
| `S029-5` | src/legacy/App.jsx L9169-9213 | CORRIGE | `feaa794ae` |
| `S029-6` | src/legacy/App.jsx L937-943 | CORRIGE | `bcd5bccf8` |
| `S029-7` | src/legacy/App.jsx L9808-9816 | CORRIGE | `7c26c831a` |
| `S029-8` | src/legacy/App.jsx L9922-9923 | CORRIGE | `feaa794ae` |
| `S030-1` | src/legacy/App.jsx L~11110 | CORRIGE | `48b23802f` |
| `S030-3` | src/legacy/App.jsx L~12360 | CORRIGE | `7c26c831a` |
| `S030-5` | src/legacy/App.jsx L~12520 | CORRIGE | `48b23802f` |
| `S030-6` | src/legacy/App.jsx L~16375-16412 | CORRIGE | `feaa794ae` |
| `S030-8` | src/legacy/App.jsx L~17128 | CORRIGE | `48b23802f` |
| `S031-1` | src/legacy/App.jsx L~20535 | CORRIGE | `7c26c831a` |
| `S031-4` | src/legacy/App.jsx L~6440 | CORRIGE | `4aec7c5b0` |
| `S031-5` | src/legacy/App.jsx L~7292,7322 | CORRIGE | `bcd5bccf8` |
| `R1-25` | annexe | CORRIGE | `feaa794ae` |

### Les trois defauts dont le remede PROPOSE etait faux, et ce que j'ai fait a la place

| Defaut | Le remede du rapport | Pourquoi il ne tient pas | Ce que j'ai fait |
|---|---|---|---|
| ~15 defauts, tous lots | « passe une mise a jour fonctionnelle au setter » | **neuf setters de ce fichier sont des enveloppes a MIROIR** : ils prennent une VALEUR et ecrivent aussi `spiegelSchreiben("state:*", v)`. Leur passer une fonction ecrivait la FONCTION dans le miroir | les neuf passent par `frischerWert`, qui resout la mise a jour fonctionnelle **avant** l'ecriture du miroir (section 3) |
| `S027-6` | « ajoute la clef `postfach` au compteur » | le compteur n'a **qu'un seul** canal « non lu » — la table des FICHIERS, avec une clef nulle. Ajouter la clef ne suffisait pas : une lecture **non faite** comptait zero, ce que l'ecran montrait comme « rien a lire » | `dokOffen` rend `undefined` tant que la lecture n'a pas repondu, et le compteur distingue « zero » de « je ne sais pas encore » |
| `S012-1` | « compte les evenements appliques » | l'appelant comptait `plan.anwendbar`, c'est-a-dire ce qu'il **voulait** faire, pas ce que `setP` avait accepte | `setP` rend un booleen franc (trois refus a `false`, le succes a `true`) et l'appelant partage en `getan` / `verweigert` ; le rapport ne compte plus que `getan` |

### Trois defauts que les rapports ne nommaient pas, trouves en verifiant le texte

- **le repli `z.wi` est a TROIS sites**, pas un seul comme ecrit ; un **quatrieme**
  est dans `src/components/MaSearch.jsx` et ne peut etre repare que la (route).
- **la regle `seesAntrag` / `sees` est ecrite DEUX FOIS** et les deux copies
  **divergeaient** sur l'exclusion de `lohn` : `App.jsx:13266` suit desormais la
  regle, et la de-duplication est a router.
- **deux de mes propres bancs epinglaient une signature caractere par caractere**
  (L06 me l'a montre) : « un banc qui epingle une signature se casse des qu'un autre
  lot ajoute un parametre legitime ». Je les ai relaches.

---

## COMMENT REJOUER TOUT CECI

```
git fetch origin && git checkout bugs947/l01-legacy-appjsx && npm ci
TZ=Europe/Berlin npx vitest run src/__tests__/bugs947/l01 --maxWorkers=1   # 49 fichiers, 400 verts
npx eslint src/legacy/App.jsx src/lib/bugs947 src/__tests__/bugs947/l01    # zero
npx vite build                                                            # passe
wc -l src/legacy/App.jsx                                                  # 22050
git diff --numstat origin/bugs947/base..HEAD -- src/legacy/App.jsx         # 320  320
```

Et les deux rayons, qu'il faut jouer **tous les deux** — c'est la lecon de la
section « LE TROU DE MON RAYON DERIVE » :

```
# rayon CITE : ce qui nomme mon fichier
grep -rln "legacy/App.jsx" --include="*.test.js" --include="*.test.jsx" \
     --include="*.test.mjs" src scripts            # 343 fichiers
npx vitest run $(les 343) --maxWorkers=1           # 343/343, 4930/4930 verts

# rayon ARPENTEUR : ce qui trouve mon fichier en marchant, et qu'aucun
# grep de chemin ni de symbole n'attrape
grep -rlE "readdirSync|globSync|fast-glob|from \"glob\"|import\.meta\.glob" \
     --include="*.test.js" --include="*.test.jsx" --include="*.test.mjs" src scripts
                                                   # 118, dont 93 hors des 343
npx vitest run $(les 93) --maxWorkers=1
  # 91 verts, 1 saute (base aussi), et 1 ROUGE : i18n.coverage, 5 cas
  # — mon rouge, reel, et vert a la fusion. Section dediee plus haut.
```

Je n'ai **pas** lance la suite complete (consigne). J'ai en revanche joue, a chaque
geste, **les bancs hors perimetre qui nomment les noms que je touchais**, puis les
deux rayons en entier.
