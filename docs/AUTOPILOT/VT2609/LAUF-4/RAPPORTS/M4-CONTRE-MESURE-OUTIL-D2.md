# M4 — L'OUTIL DE D2, FAIT TOURNER AILLEURS QUE CHEZ ELLE

*Lot M4 · branche `l4c-m4-b` · 15.10.2026*

La règle que j'ai écrite cette nuit — « toute ligne qui porte un compte porte la
commande qui le refait » — n'était qu'une moitié. L'autre est de K12 : **et la
commande doit tourner ailleurs que chez celui qui l'a écrite.** Ce rapport est la
première fois que je l'applique à quelqu'un d'autre. J'ai pris les deux outils de
D2, je les ai fait tourner sur ma branche, et je publie ce que j'ai vu — y
compris, et d'abord, ce qui tient.

---

## §0 — CE QUE CELA NE CASSE PAS, ET IL FAUT LE LIRE EN PREMIER

**La méthode de D2 est juste et sa conclusion sort RENFORCÉE de ma mesure.** Sa
thèse est : sans sa condition, « éveil » serait prononcé sur toutes les bascules
au lieu d'une petite minorité. Chez elle, 135 sur 644 — 21,0 %. Chez moi, avec
**son** outil, **son** blob, sur **mon** ancêtrie : **1 sur 175 — 0,6 %.**

Les deux chiffres disent la même chose, et le mien la dit plus durement. **Rien
dans ce rapport ne touche à sa conclusion.** Ce qui suit touche à son
**instrument** : à une ligne de son extraction, et à l'absence d'une révision
nommée dans ses `git log`. Et son instrument, dans les deux cas, se comporte
mieux que la moyenne des miens : il refuse.

**Et la seule faute d'instrument que j'ai à lui signaler lui donne raison contre
elle-même** : sa prose disait « un vrai correctif de D1 » là où son outil disait
« indéterminé ». **La prose avait raison.** C'est le seul endroit de la nuit où
j'ai vu un rapport battre son propre instrument.

---

## §1 — SON OUTIL A REFUSÉ MES QUATRE SUSPECTS, ET IL A EU RAISON

Mes quatre suspects sont les quatre lignes `PASS → FAIL` que `outils/M4/eveils.mjs`
a posées comme portant un éveil sur la même ligne. Son outil, sur ma branche :

```
node <copie vérifiée>/eveil-ou-defaut.mjs --preuve BEWEIS-BANC-2026-11-26.jsonl \
  --geste '2026-11-26|lohn|passage|lohnExportRepository.hinterlegen#kontrolle' --kontrolle IDEMPOTENCE
→ SANS BASCULE  IDEMPOTENCE est resté « PASS » sur 9 relevés      EXIT=1
… et les trois autres : SANS BASCULE sur 10, 6, 4 relevés          EXIT=1 chacun
```

**Quatre fois `EXIT=1`.** Un instrument qui refuse. Et son refus n'était pas une
erreur : **depuis ma branche, la bascule n'existe pas.**

---

## §2 — POURQUOI : UN `git log` SANS SA RÉVISION N'EST PAS UN HISTORIQUE

Son outil fait `git log --format=%H -- <chemin>` **sans révision nommée**, ce qui
ne lit que l'ancêtrie du HEAD courant. Le même geste, le même fichier de preuves,
la même commande, trois branches :

| ancêtrie lue | versions | IDEMPOTENCE |
|---|---|---|
| `origin/l4c-m4-b` | 10 | PASS |
| `origin/l4c-d2` | 11 | **PASS → FAIL** |
| `origin/l4c-k2` | 11 | **PASS → FAIL** |

```
python3 -I <scratchpad>/verdicts.py        # une page, trois `git log <rev> -- <chemin>`
```

Le relevé B — celui de K2 — **est** dans le dépôt : son blob
`7e1192ffe89ac6411d78aa7aa0df4aed3faec1a1` est la tête de `l4c-k2` **et** de
`l4c-d2`. Il n'est simplement pas dans **mon** ancêtrie, qui porte encore
`817f86bb8142…`. J'avais écrit que ce relevé était « dans mon scratchpad, pas dans
git » : **c'était faux, et c'est ma septième correction de la nuit.** Il est dans
git, sur deux branches, et pas sur la mienne.

Donc « SANS BASCULE sur 10 relevés » est **vrai et trompeur à la fois** : la
phrase ne dit pas **de quelle population** elle parle. **C'est la règle de K12
déplacée d'un cran** — un numéro de ligne sans sa tête n'est pas une citation ;
un `git log` sans sa révision n'est pas un historique. Remède chez elle, trois
mots : prendre `--rev` et **imprimer la tête parcourue** dans l'en-tête.

### §2bis — et la même cause déplace sa population, pas seulement son refus

Sur `l4c-d2`, le côté « vieux » de sa comparaison **n'est pas un relevé** : c'est
un **patchwork de quatre commits**, parce qu'un `git log` par fichier apparie des
fichiers produits par des passes différentes.

```
python3 -I <scratchpad>/paires.py
=== origin/l4c-d2   fichiers BEWEIS-BANC = 30
   11 fichiers   vieux = 3fe5969a0  « RENDU — la passe unique… »
    6 fichiers   vieux = 27219d975  « rejeu en cours, jours 4 à 9 — TOUJOURS PAS UNE MESURE »
    4 fichiers   vieux = d105fba55  « rejeu en cours, 14 jours… »
    3 fichiers   vieux = b78be1761  « preuve de vie, rejeu en cours… »
```

Son en-tête dit « les deux derniers relevés ». Ce sont, en fait, **la dernière et
l'avant-dernière version de chaque fichier prises séparément** — et trois des
quatre états du côté vieux portent dans leur propre titre « rejeu en cours » ou
« toujours pas une mesure ». **Un total ne prouve jamais sa population :** voilà
le cas le plus net de la nuit, et il est sur le chiffre de quelqu'un d'autre,
mesuré avec son propre outil. Remède exact : comparer **deux commits nommés**
(`--neuf`, `--vieux`), parce qu'un relevé est un **ensemble** de 28 fichiers
produit par une passe, et qu'un historique par fichier ne respecte pas cet
ensemble.

> **RETIRÉ LE 15.10 — voir le §9.2.** Le paragraphe ci-dessous est faux et je le
> laisse pour qu'on voie ce qui a été retiré. **Le patchwork n'a déplacé AUCUN
> chiffre** : 644 contre 644, mesuré sur la paire nommée, trente fichiers lus aux
> deux. La raison est mécanique et je ne l'avais pas vue — `git show
> <commit>:<fichier>` d'un fichier que ce commit n'a pas touché rend LE MÊME BLOB,
> donc le patchwork portait sur les NOMS de commits et non sur les CONTENUS. Le
> défaut de méthode reste réel et son remède juste ; **notre divergence 644 contre
> 266 est une affaire de DÉFINITION, pas de population.**

> ~~Et c'est aussi la réponse à la divergence que nous n'avions pas su expliquer :~~
> ~~ses 644 bascules et mes 266 (176 éveils + 90 extinctions) ne décrivent pas la~~
> ~~même chose — la mienne compare deux relevés entiers, la sienne un patchwork.~~

---

## §3 — ET MES QUATRE SUSPECTS, JUGÉS PAR SA MÉTHODE SUR LA BONNE ANCÊTRIE : QUATRE ÉVEILS

Je n'ai pas réécrit sa méthode : je lui **emprunte** son `corpsDePorte` — le corps
par le NOM, paramétrage apparié d'abord — en le lisant par `git show` et en
vérifiant son **blob** contre celui déclaré, sans en garder de copie.

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/eveils-sur-la-bonne-branche.mjs
ANCÊTRIE LUE   origin/l4c-d2 @ 32612d341     (ma branche de travail : l4c-m4-b)
MÉTHODE        corpsDePorte emprunté, blob 5ab912829c73ccf7408b6fc29141306bff654c59 — vérifié, non copié
  … lohnExportRepository.hinterlegen   src/modules/dateien/lohnexport.js
    CORPS b6486ed0c95a → b6486ed0c95a  (43 → 43 lignes)
    ÉVEIL corps immobile ET AUDIT NICHT_SPIELBAR→{FAIL,PASS,PASS,PASS}
BILAN  ÉVEIL 4   PORTE BOUGÉE 0   INDÉTERMINÉ 0   SANS BASCULE 0   (sur 4 suspects déclarés)
VERT                                                               EXIT=0
```

Les quatre éveils que j'avais bornés tiennent, **confirmés par une seconde
méthode, qui n'est pas la mienne**. Et au passage : **son correctif de bug est
contre-mesuré sur la porte même qui l'avait causé** — `hinterlegen` déstructure
ses arguments, et son extraction en sort **43 lignes**, plus « 1 → 1 ».

Preuve que mon outil refuse, par sabotage :

```
blob déclaré faussé      → REFUS, « je ne publie pas un résultat fondé sur un outil que je n'ai pas lu »   EXIT=1
--rev origin/l4c-m4-b    → 4 × SANS BASCULE, « ROUGE … reste à instruire, PAS à classer »                  EXIT=1
```

### §3bis — contamination, déclarée

**L'exemple d'usage écrit dans l'en-tête de son outil est, mot pour mot, mon
deuxième suspect.** Elle avait donc ma liste. Mon accord 4/4 avec sa méthode
**n'est donc pas indépendant sur le CHOIX des cas** — seulement sur le verdict.
Un accord obtenu par contamination vaut moins qu'un désaccord mesuré, et celui-là
est à moitié contaminé.

---

## §4 — LE DÉFAUT D'INSTRUMENT : LE NOM D'UNE PORTE N'EST PAS SON ADRESSE

`corpsDePorte(source, nom)` prend la **première** déclaration de `nom` dans le
fichier. Or dans ce dépôt une porte porte presque toujours son nom **deux fois
dans son propre fichier** : une fois dans l'objet `kv` (le stockage), une fois
dans `_<dépôt>Roh` (la porte que le banc appelle).

**Et c'est mon propre 25,0 % de citations de façade, vu depuis l'autre côté.** La
façade `async X(a) { return kv.X(a); }` qui m'avait fait citer 23 lignes sur 92 au
mauvais endroit est le **même fait de structure**. Il a piégé ma citation à la
main ; il piège son extraction automatique. Un seul fait, deux instruments.

**LE CAS PROUVÉ**, et c'est la porte la plus grosse de son relevé :

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/porte-homonyme.mjs
LE CAS PROUVÉ
  bestaetigungRepository.antwort   déclarations de « antwort » : 2 → 2
  PREMIÈRE déclaration (kv)     dff60dd17aff → dff60dd17aff   IMMOBILE
  PORTE RÉELLE (_…Roh)          a7fcbf3c7b90 → 5ae1442307f8   A BOUGÉ
  TENU   un outil qui lit la première rend INDÉTERMINÉ là où le verdict est PORTE BOUGÉE.
```

Entre `b78be1761` et `225584301`, le diff du fichier est **d'une seule ligne** :
un `schichtKey` ajouté à la notification, **à l'intérieur de la porte réelle**.
`kv.antwort` ne bouge pas. Son outil lit `kv.antwort`.

Conséquences, dans l'ordre :

1. **Son `0 PORTE BOUGÉE` n'est pas seulement « attendu ».** Elle écrivait qu'il
   ne valait pas validation parce que le code d'app ne change pas entre les deux
   commits. **Il change** : d'une ligne, dans cette porte. Le 0 est donc **faux
   sur au moins un cas**, et pour une raison qu'elle n'avait pas nommée.
2. **Et son exemple de tête des 503 lui donne raison contre son outil.** Sa prose
   disait « `bestaetigungRepository.antwort` FAIL → PASS, UN VRAI CORRECTIF DE
   D1 ». C'en est un : le `schichtKey` est le correctif. Son outil le classait
   INDÉTERMINÉ parce qu'il lisait la mauvaise déclaration. **La prose avait
   raison, l'instrument avait tort.**
3. Ce qui **ne** change **pas** : l'argument qu'elle en tire reste entier. Que ces
   bascules soient INDÉTERMINÉ ou PORTE BOUGÉE, **aucune ne doit être classée en
   éveil** — et PORTE BOUGÉE est une interdiction plus forte encore.

**L'EXPOSITION, et je refuse de l'appeler un compte d'erreurs** :

```
portes distinctes             559
  nom UNIQUE dans son fichier   293
  nom HOMONYME                  225   → 2214 gestes exposés
  fichier non résolu             41
VERT    le cas prouvé tient, et l'exposition redérivée est celle qui est publiée.   EXIT=0
```

> **MESURÉ DEPUIS, ET CONTRE MOI : cette exposition de 225 portes / 2 214 gestes
> ne rend, sur une paire NOMMÉE, QU'UN SEUL verdict faux — celui du cas prouvé.
> Voir le §8.** Le grand nombre était l'exposition ; le petit est la faute.

**225 n'est pas 225 verdicts faux.** Son outil ne se trompe que si, **en plus**,
l'une des deux déclarations bouge et l'autre pas. **Un seul cas est prouvé.** Je
ne convertis pas 225 en 225 erreurs, comme j'ai refusé de convertir 183 en 183
défauts — c'est la même discipline, et c'est la seule raison pour laquelle ce
chiffre est publiable.

Un raffinement que j'ai essayé et qui n'a rien déplacé, dit parce qu'on croit
toujours l'inverse : exiger `=>` après la parenthèse pour la forme `nom: (…)`
écarte `antwort: (rueck && rueck.antwort) || null`. **Cela a changé un EXEMPLE
(« 3 déclarations » → « 2 ») et aucun TOTAL.**

**LE REMÈDE EST DE SA PROPRE MAIN.** Son `fichierDePorte` « EXIGE un hit unique
plutôt que de deviner » — **entre fichiers**. Il suffit de descendre la même
exigence d'un cran, **dans** le fichier : si le nom a plus d'une déclaration,
rendre INDÉTERMINÉ ; ou mieux, borner la recherche à l'objet que
`seriellesRepository` reçoit. Sa règle existe déjà, elle n'est pas appliquée au
niveau du dessous.

---

## §5 — NOS DEUX INSTRUMENTS, COMPARÉS SUR UN CAS RÉEL AU LIEU D'EN PRINCIPE

La coordination avait prédit : « le tien est plus PRUDENT, le sien est plus
JUSTE ». Sur le cas prouvé, les deux divergent, et **dans l'autre sens** :

| | mon `porte-inchangee.mjs` (blob du fichier) | son `corpsDePorte` (corps par le nom) |
|---|---|---|
| `bestaetigung/repository.js`, `b78be1761` → `225584301` | **a bougé** `2f677328a8b5` → `04c14103daf9` → refuse | **immobile** → tranche INDÉTERMINÉ |
| verdict juste | obtenu par refus | **manqué** |

**Mais la prédiction n'est pas pour autant renversée**, et c'est important :
l'autre moitié reste vraie, et elle est mesurable aussi — un voisin qui bouge à
400 lignes de la porte fait refuser mon blob alors que la porte est immobile. **Les
deux modes d'échec sont réels. Aucun des deux instruments ne suffit seul**, et le
composite honnête demande une condition que **ni l'un ni l'autre n'a** : la porte
immobile **et** son graphe d'appel immobile. Je ne l'ai pas construite et je ne
l'annonce pas : je la nomme.

---

## §6 — CE QUI N'EST TOUJOURS PAS LIVRÉ, VÉRIFIÉ ET NON SUPPOSÉ

Le commit `225584301` s'intitule « **REJEU LIVRÉ** — 28 jours sur l'instrument
figé ». Il aurait été facile d'y lire ce que j'attends. **Ce n'est pas la même
livraison**, et je l'ai vérifié au lieu de le supposer :

```
git show 225584301:…/BEWEIS-BANC-2026-12-04.jsonl | head -n 1   (clés de la ligne)
  akteur aufruf dauer_ms ergebnis gespielt glied id kette kontrollen lesen motif pfad quelle tag tor uhr verdict welt werte
  eingabe   : ABSENT      rueckgabe : ABSENT
  gespielt  = { "eingabe": "8939128e7c5c", … }        ← une empreinte, pas l'entrée
  ergebnis  = { "erwartet": "ok", "erhalten": "ok" }  ← une classe, pas le retour
```

**Le correctif ② — l'entrée et le retour BRUTS — n'y est pas.** La coordination a
raison et j'avais raison d'attendre : mes **179 lignes exposées non tranchées**
restent non tranchées, et elles n'attendent pas un troisième relevé, elles
attendent ce correctif.

---

## §7 — CE QUI RESTE, NOMMÉ, ET CHEZ QUI

- **Chez D2** : `--rev` dans ses deux outils et la tête imprimée ; deux commits
  nommés au lieu d'un `git log` par fichier ; le hit unique **dans** le fichier.
  Son `0 PORTE BOUGÉE` à refaire après, parce qu'il est faux sur au moins un cas.
- **Chez K2** : `crypto.subtle`, `sendeAlle`, et pourquoi son instrument ne pose
  plus les 17 essais `FAIL → ABSENT` ni les 24 de `LIVE RIGHT REMOVED`.
- **Chez D1/D2/D3** : les 9 gestes d'avis ouverts, les 4 `todoSpeichern` à
  rejouer, les 12 lignes `D-MOIS-CLOS-SANS-GARDE` possédées.
- **Chez moi, et seulement une fois le correctif ② livré** : les 179.

**File : ZÉRO FAIL NON RANGÉ, 2 579 sur 2 579.** Rien dans ce rapport ne range ni
ne dérange une ligne de la file : il ne parle que d'instruments.


---

## §8 — LA CONDITION COMPOSITE : MESURÉE AVANT D'ÊTRE ANNONCÉE, ET SON RENDEMENT EST NUL

La coordination a mis une condition à cette suite, et c'était ma propre règle
retournée contre moi : **mesure le graphe d'appel AVANT d'annoncer le composite,
et si le graphe n'est pas mesurable, rends ça et rien d'autre.** Voici la mesure.

### §8.1 — Le graphe EST mesurable, et il n'était pas à écrire

Le prédicat est de K1, nommé ce matin sur un autre terrain : **ce n'est ni la
déclaration ni l'assemblage, c'est L'APPEL.** Et l'instrument existait déjà dans
la garde partagée :

- **`korpusVon`** (`scripts/v10/gardes/gate-sweep.mjs`) assemble la façade de la
  porte **plus** le corps des méthodes de l'objet local qu'elle appelle, **plus**
  un second niveau dans le même objet, **plus** jusqu'à six fonctions du module.
- **`repositoriesVon`** (`g8-bildschirm-je-tuer.mjs`) résout la porte par
  **l'OBJET** que `seriellesRepository` reçoit — **donc l'homonyme de `kv` ne peut
  pas être pris pour la porte.**

**Les deux défauts du §2 et du §4 tombent d'un coup, et aucun des deux correctifs
n'est de moi.** J'ai nommé un composite qui était déjà construit.

**LA BORNE, DÉCLARÉE** : `korpusVon` ne remonte pas la maison. Un niveau d'objets,
un second dans le même objet, six fonctions de module au plus. Ce n'est donc **pas
le graphe d'appel complet** — c'est le graphe **à la profondeur que la garde
partagée mesure déjà**. Un composite vert ne vaut que jusque là.

### §8.2 — Les quatre éveils passent la condition FORTE, et le témoin la fait tomber

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/condition-composite.mjs
éveil ×4   lohnExportRepository.hinterlegen
   FAÇADE     c15d27640d0e → c15d27640d0e   (43 → 43 lignes)
   COMPOSITE  a2cd5c5fa607 → a2cd5c5fa607   (60 → 60 lignes, 5 délégations suivies)
   FAÇADE immobile · COMPOSITE immobile
TÉMOIN     bestaetigungRepository.antwort
   FAÇADE     a42518fbf071 → 3aada587676f   (21 → 21 lignes)
   FAÇADE a bougé                                                      EXIT=0
sabotages : un verdict attendu faussé → DÉRIVE EXIT=1 ·
            un chiffre de rendement faussé → DÉRIVE EXIT=1
```

Le témoin est là pour une raison : **un outil dont tous les cas vont dans le même
sens ne prouve pas qu'il sait dire non.**

### §8.3 — ET SON RENDEMENT EST NUL, CE QUI EST LA RÉPONSE

```
node … /condition-composite.mjs --rendement        (quelques minutes)
paire NOMMÉE 3fe5969a0 → 225584301
  portes du relevé                        559
  FAÇADE immobile · COMPOSITE immobile    511
  FAÇADE immobile · COMPOSITE A BOUGÉ       0   ← ce que le composite AJOUTE
  FAÇADE a bougé                            1
  non mesurable (porte non indexée)        47
  fichiers src/ changés                    94
  dont HÉBERGEANT une porte du relevé       2   (19 portes)
```

**Sur la seule paire nommée où les deux relevés existent, le composite n'ajoute
AUCUN verdict.** Il est mesurable, borné, et son rendement est **zéro** ici. **Je
ne l'impose donc à personne**, et je ne demande à D2 de rien y changer : la
condition que j'avais nommée au §5 comme « ce qu'il faudrait » ne gagnerait, sur
cette population, pas une seule décision.

Même résultat sur l'empan le plus large de son patchwork (`b78be1761` →
`225584301`) : 511 / **0** / 1 / 47.

### §8.4 — ET CE QUE ÇA FAIT À MON PROPRE §4, QUI ÉTAIT MA PLUS GROSSE TROUVAILLE DU MATIN

Les mêmes chiffres bornent ma trouvaille, et ils la rapetissent :

- **94 fichiers de `src/` changent entre les deux commits, mais 2 seulement
  hébergent une porte du relevé** (19 portes) — vérifié, pas déduit.
- **Des 559 portes, UNE SEULE voit sa façade bouger** : le cas prouvé.
- Donc **mon exposition de 225 portes / 2 214 gestes ne rend, sur cette paire, QU'UN
  SEUL verdict faux.** Le `0 PORTE BOUGÉE` de D2 doit se lire **1**, pas davantage.

**Le grand nombre était l'exposition ; le petit est la faute.** C'est la règle que
j'ai opposée quatre fois cette nuit aux chiffres des autres — et c'est la première
fois que je l'applique à une trouvaille de moi, dans le même rapport qui l'avait
publiée. Ce que le §4 établit reste vrai : son extraction lit la mauvaise
déclaration, et le remède est juste. **Ce qu'il ne doit plus suggérer, c'est
l'ampleur.**

---

## §9 — SA RÉPONSE, ET CE QU'ELLE M'OBLIGE À RETIRER

D2 a corrigé son outil (`5a135a31e`) et m'a rendu quatre choses. Deux tiennent
contre moi, une est à refuser, et une réconcilie nos deux chiffres.

### §9.1 — Ma garde s'est déclenchée POUR DE VRAI, et c'est sa meilleure journée

Mon outil déclarait le blob de son outil. Elle l'a corrigé. Résultat, sans
sabotage, en situation :

```
node …/outils/M4/eveils-sur-la-bonne-branche.mjs
REFUS  l'outil emprunté a dérivé — je ne publie pas un résultat fondé sur un
       outil que je n'ai pas lu.
       déclaré 5ab912829c73ccf7408b6fc29141306bff654c59
       trouvé  438ce5cdc56b27058eec672a70840b5f8aecca65          EXIT=1
```

**Une garde prouvée par sabotage n'est qu'une promesse ; celle-ci a mordu sur un
vrai changement, le lendemain.** C'est la leçon de CET payée en une journée : ma
copie de scratchpad aurait rendu l'ancien résultat sans un mot.

Relue, son nouvel outil prend un **troisième argument** (`conteneurVoulu`) et rend
`null` au lieu de la première déclaration pour une porte homonyme. Mon outil le
passe maintenant, avec `objetDuDepot` pour le trouver. **Les quatre éveils
survivent à sa correction**, porte résolue par conteneur `_lohnExportRepositoryRoh`,
corps `b6486ed0c95a` immobile, `EXIT=0`.

### §9.2 — CORRECTION N° 8, CONTRE MOI : LE PATCHWORK N'A DÉPLACÉ AUCUN CHIFFRE

Mon §2bis disait que le patchwork de quatre commits déplace sa population, et la
coordination en a tiré que « ses 644 et mes 266 ne décrivent pas la même chose ».
**D2 l'a mesuré : 644 contre 644, zéro fichier sur trente dont le compte change.**
Je l'ai refait sur la paire nommée, et j'obtiens le même nombre :

```
python3 -I <scratchpad>/basc.py      # paire NOMMÉE 3fe5969a0 → 225584301
fichiers lus aux DEUX : 30
bascules de verdict   : 644
```

La raison est mécanique et je ne l'avais pas vue : **`git show <commit>:<fichier>`
d'un fichier que ce commit n'a pas touché rend LE MÊME BLOB.** Le patchwork
portait sur les **noms de commits**, pas sur les **contenus**.

**Donc : le défaut de méthode est réel, son effet numérique est NUL.** Le remède
(`--vieux`/`--neuf` nommés) reste juste, parce qu'il divergera dès qu'un relevé
nommé ne se trouvera pas entre deux versions d'un fichier. Mais je retire la
conséquence, et avec elle l'explication que j'avais donnée de notre divergence :
**mes 266 et ses 644 diffèrent par la DÉFINITION — éveils+extinctions muet↔mesuré
contre toutes les bascules de verdict — pas par la population.** C'est la même
cause que la divergence n° 1, et je l'avais déjà fermée une fois.

> **UN DÉFAUT DE STRUCTURE N'ENTRAÎNE PAS UN CHIFFRE FAUX, ET ON NE SAIT PAS
> LEQUEL SANS MESURER.** La formule est d'elle. Elle vaut contre moi ici, et dans
> l'autre sens au §9.3.

### §9.3 — ET SA CORRECTION « VERS LE HAUT » EST À REFUSER, MESURE À L'APPUI

Elle m'écrit : « tu annonces DEUX déclarations, il y en a TROIS — `kv`,
`_bestaetigungRepositoryRoh`, `_rueckRepositoryRoh` ». J'ai fait tourner **son
outil** sur l'arbre plutôt que de la citer :

```
node <scratchpad>/decl.mjs     # sa declarationsDePorte, son blob 438ce5cdc5
declarationsDePorte(…, 'antwort') = 3
  ligne 137  conteneur=kv                            corps=56 lignes
  ligne 303  conteneur=_bestaetigungRepositoryRoh    corps=21 lignes
  ligne 523  conteneur=_rueckRepositoryRoh           corps=45 lignes
      1re ligne : antwort: (rueck && rueck.antwort) || null, quelle: (rueck && rueck.quell…
```

**La troisième n'est pas une déclaration : c'est une valeur dans un objet
`details: { … }`,** et son outil lui accorde un « corps » de 45 lignes qui n'est
que la suite de l'objet littéral. C'est **exactement le faux positif que j'avais
mesuré puis retiré** au §4 — sa forme `nom\s*:\s*(async\s*)?\(` accepte
`antwort: (rueck && rueck.antwort)`. Mon raffinement (exiger `=>` après la
parenthèse fermante) l'écarte, et j'avais écrit à l'époque qu'il **changeait un
exemple et aucun total**. Il déplace cet exemple-là de 3 à 2.

**Et je refuse aussi de transformer ce faux positif en chiffre contre elle, par la
règle qu'elle vient de m'apprendre** : son filtre `conteneurVoulu` exige UNE seule
déclaration dans le conteneur, donc le faux positif ne gêne que s'il tombe dans le
conteneur de la porte elle-même. Mesuré :

```
node <scratchpad>/haz.mjs      # son objetDuDepot + sa declarationsDePorte
portes du relevé                                   559
  UNE déclaration dans le conteneur (résolue)      429
  PLUSIEURS dans le MÊME conteneur → son refus       0   (0 gestes)
  non résolu (fichier ou conteneur introuvable)    130
```

**Zéro.** Son refus ne se déclenche à tort nulle part sur cette population. **Donc :
un faux positif réel, une ligne à corriger chez elle, et AUCUN chiffre à bouger —
la forme exacte de ce qu'elle m'a opposé au §9.2.** Le défaut vaut d'être dit ; il
ne vaut pas un nombre.

### §9.4 — ET SES 326 ET MON 1 SONT LA MÊME PORTE, COMPTÉE EN DEUX UNITÉS

Elle requalifie son `0 PORTE BOUGÉE` en **326 (50,6 %)** ; j'avais mesuré **1 porte
sur 559**. Ce n'est pas un désaccord :

```
python3 -I <scratchpad>/basc.py    # bascules par porte, paire nommée
bascules de verdict : 644        portes distinctes porteuses : 36
   326  bestaetigungRepository.antwort
   155  sonstigeAntraegeRepository.checkinBuchen
    11  unterkunftRepository.zahlungErfassen
    10  unterkunftRepository.belegen
     9  aktenRepository.setzen
     8  lohnExportRepository.hinterlegen
```

**Ses 326 PORTE BOUGÉE sont les 326 bascules d'UNE SEULE porte** — celle du cas
prouvé. **Et ses 155 FAÇADE sont les 155 bascules d'une seule autre**,
`sonstigeAntraegeRepository.checkinBuchen`. Les 644 se concentrent sur **36 portes**.
Son « faux sur 326 » et mon « faux sur 1 » sont **le même fait** : 326 bascules, une
porte. Aucun de nous deux n'a besoin de se corriger ; il fallait nommer l'unité.

### §9.5 — ET JE REFUSE L'ACCORD LE PLUS FLATTEUR DE LA MATINÉE

Elle écrit que ses **155/644 = 24,1 %** de façades rejoignent « au point de
pourcentage » mes **23/92 = 25,0 %** de citations de façade, et qu'un seul fait
piège trois instruments. **Le fait de structure, oui. Le rapprochement des deux
pourcentages, non.** Ses 24,1 % sont les bascules d'**une seule porte** divisées par
toutes les bascules ; mes 25,0 % sont 23 citations sur 92 portes citées. **Deux
numérateurs sans rapport, deux dénominateurs sans rapport : l'égalité est une
coïncidence, et elle disparaîtrait si cette porte avait porté 150 ou 170 bascules.**

Un accord obtenu par coïncidence vaut moins qu'un désaccord mesuré. Ce qui reste,
et qui est vrai sans le chiffre : **la façade dont le corps d'une ligne EST le vrai
corps piège quatre instruments** — ma citation à la main, son extraction, son
garde-fou, et le `korpusVon` de K12. **Et son constat le plus dur est sur elle :
son garde-fou accusait son extraction d'une propriété du code.**

### §9.6 — ET CE QUI SURVIT AUX CINQ CORRECTIONS

| | avant | après |
|---|---|---|
| bascules | 644 | 644 |
| **ÉVEIL** | **135 (21,0 %)** | **135 (21,0 %)** |
| PORTE BOUGÉE | 0 | 326 (50,6 %) |
| INDÉTERMINÉ | 503 | 22 |
| FAÇADE | — | 155 (24,1 %) |
| NON RÉSOLU | 6 | 6 |

`503 = 326 + 22 + 155`, sans reste. **L'ÉVEIL n'a pas bougé d'une unité à travers
cinq corrections de son instrument.** C'est la seule chose que ce rapport n'a
jamais touchée, et c'est elle qui compte : **une conclusion qui survit à la
réparation de l'outil qui l'a produite est une mesure ; celle qui bouge avec lui
était une opinion.**
