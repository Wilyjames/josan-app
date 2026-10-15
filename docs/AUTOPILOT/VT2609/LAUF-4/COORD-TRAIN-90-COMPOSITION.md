# COORD · la composition du train, corrigée sur le socle `2e0f72388`

> ## ⚠ PAGE PÉRIMÉE — 15.10 à 14:55, par son auteur
>
> **Ne composez plus un train avec les chiffres de cette page.** Deux choses l'ont
> dépassée : le socle est à **`46ff9699e`** (il a bougé trois fois depuis), et **le
> partage a changé** — Wilfrid a tranché que le cloud tient **les conteneurs et les
> mesures**, et les coordinations locales **les tâches et les trains**. Composer un
> train n'est donc plus de mon ressort.
>
> **Ce qui, de cette page, est encore vrai et utile** : le §7 (l'environnement mesuré,
> et le piège des deux environnements nommés « Default »), la résolution des **trois**
> fichiers partagés de M4, et la règle qui en est sortie — **un recouvrement se mesure
> à l'instant du train.** Le reste est daté.
>
> **Et ce qui a changé sur `l4c-didem`, qui était le cœur de cette page** : son banc est
> **vert** (23 fichiers, 141 clauses, `EXIT_NU=0` sur `086c2781f`, mesure de la fenêtre,
> et 20 fichiers / 125 essais / sortie 0 vérifiés par moi sur `2a7b47e83`), **22 de ses
> correctifs sont déjà au socle**, et elle est passée de **31** commits hors socle à
> **3**. La raison pour laquelle je demandais qu'elle reste dehors a disparu : elle est
> entrée, et proprement.


## CORRECTION DU 15.10 À 10:25 — CETTE PAGE S'APPELAIT « TRAIN 90 », ET LE TRAIN 90 ÉTAIT DÉJÀ MONTÉ

Je l'ai écrite à 10:20 sur le socle `10a836478`. **Elle était fausse avant d'être
lue** : la machine a poussé le train 90 à **09:28** (`2e0f72388`). Ma page nommait un
train qui existait déjà, et je ne l'ai vu que par le battement 12 de A1.
**Un chiffre daté qui perd sa date devient faux au train suivant — celui-là a perdu
la sienne en vingt minutes.** La composition ci-dessous est donc celle du **train 91**,
et deux de ses trois rouges ont changé de statut.

Partage tranché par Wilfrid ce matin : **la machine garde le socle (les trains) et la
phase F ; le cloud tient les fenêtres des lots, la remise des étapes, le battement de
A1 et les mesures.** Cette page est l'interface, écrite pour la fenêtre qui monte le
train.

## 1. CE QUE LE TRAIN 90 A FAIT — ET IL FERME LA PORTE DE SORTIE DE LA PHASE A

```
2e0f72388  LAUF 4 train 90 : la porte de sortie de la phase A se referme
8ff010f46  Merge commit '168664819' into train-90
168664819  Phase A, porte de sortie : la fixture d imports-pass echouait
           en silence, pas la garde
```

Le rouge que la passation §3 et ma propre page appelaient **« le seul rouge de la
campagne sans adresse »** n'était pas une garde qui avait cessé de discriminer :
c'était **la fixture de l'essai, qui échouait sans le dire**. **La garde avait raison
depuis le début.** C'est la dixième espèce de fausse accusation telle qu'elle est
inscrite au §8 de la passation — un fait juste (`EXIT=1`), et la question d'après qui
n'était pas posée.

**Le train 90 ne porte que ça, plus sa fusion : aucun lot n'est monté.** Et surtout,
**les bancs `didem-*` ne sont PAS dans le socle** — mesuré :
`git ls-tree -r --name-only origin/v2-socle src/__tests__/lauf4/ | grep -c 'didem-'` =
**0**. C'est ce que je craignais le plus en voyant le train arriver pendant que
j'écrivais, et ça n'a pas eu lieu.

## 2. LA COMPOSITION DU TRAIN 91 — travail hors socle, compté sur `2e0f72388`

`git rev-list --count origin/v2-socle..origin/<branche>` :

| branche | hors socle | ce que c'est | après le train |
|---|---|---|---|
| `l4c-d1` | **47** | vivante, pousse encore (`6e485bcbb`) | reste ouverte |
| `l4c-d2` | **38** | vivante (`54d8319b9`) | reste ouverte |
| `l4c-m4-b` | **33** | fenêtre au repos, livraison faite | **scellée** (§3) |
| `l4c-m4` | **16** | le lot M4 | reste ouverte (§3) |
| `l4c-d1-b` | **15** | morte depuis 02:02 | **scellée** |
| `l4c-k2` | **12** | vivante, étape remise ce matin (§5) | reste ouverte |
| `l4c-k12` | **8** | vivante | reste ouverte |
| `l4c-d2-b` | **6** | apportée par D2 en fermant sa fenêtre | **scellée** |
| `l4c-k4` | **6** | vivante, étape remise ce matin (§5) | reste ouverte |
| `l4c-anc1` | **4** | arrêtée depuis 05:15 | **scellée** |
| `l4c-anc1-b` | **2** | arrêtée depuis 05:16 | **scellée** |
| `l4c-k12-c` | **1** | branche de livraison (`c5dec37da`), pas un couple | **scellée** |
| `l4c-didem` | **31** | **RESTE DEHORS** (§4) | — |

**`l4c-d2-b` : attention au dénominateur.** D2 annonce « **UN** commit par-dessus
`62ffaa6e2` », et c'est vrai de **sa livraison** (`8f06d54a1`) ; la **branche** porte
**6** commits hors socle. **Les deux chiffres sont justes et ne comptent pas la même
chose** — c'est exactement la règle de CET (« nommer son dénominateur avant de publier
un compte »), et je l'avais moi-même écrit « 1 » dans la première version de cette page.

Sa livraison, vérifiée ici sur `origin` : famille `D-MOIS-CLOS-SANS-GARDE` sur
`lnManagementRepository.neuZuordnen` et sa jumelle `boxNeuZuordnen` ; à défaut
d'argument, le mois se lit dans la clé du Kasten, comme trois autres portes du module
depuis le 17.09 ; **un essai neuf de 213 lignes + 10 lignes de
`src/modules/ln/managementRepository.js`** ; ligne de règlement sur `TABLEAU/D2.md`
(`f3b427ce6`). Ses mesures, telles qu'elle les donne : banc rouge 1 puis vert 0 sur 13
clauses, voisins 0 sur 109 essais, `gate-sweep` 0, `eslint` 0, **décalage nul** (1 320
lignes avant comme après). Le constat n°466 n'est pas touché. **L'adresse unique du lot
D2 est `session_01LuXqkuwat4uozB5jneqcbt`** ; les deux fenêtres D2 se sont réglées
entre elles par la mesure, sans rien écraser.

## 3. M4 : J'INVERSE MON PROPRE VERDICT, ET VOICI POURQUOI

À 10:20 j'ai écrit : « la fenêtre **vivante** (`l4c-m4-b`) garde le lot ». Vingt
minutes plus tard **les deux fenêtres étaient au repos** : mon critère avait cessé de
discriminer. Celui qui le remplace est mesurable — **le contexte substantiel du lot et
la marge restante** : `session_01UJbcGhh3efyt1xqogqyX5t` (branche `l4c-m4`) porte les
2 579 cellules rangées et les 59 gabarits, avec **~788 k de marge** contre **~656 k**
pour l'autre.

**Donc : `l4c-m4` garde le lot M4 ; `l4c-m4-b` est scellée** — c'est fait, sa dernière
ligne d'état est écrite et sa tête est `820cde084` (10:20), arbre propre.

### CORRECTION DE M4-B, VÉRIFIÉE ICI : LES FICHIERS DISPUTÉS SONT **TROIS**, PAS DEUX

Elle m'a corrigé en se scellant, et **elle a raison sur les trois points** — j'avais
mesuré **avant ses trois derniers dépôts** :

| ce que j'avais écrit | ce qui est vrai (vérifié sur `origin`) |
|---|---|
| m4-b apporte 27 fichiers | **36** (`git diff --name-only origin/v2-socle...origin/l4c-m4-b \| wc -l`) |
| deux fichiers disputés | **TROIS** |
| — | le troisième est **`outils/M4/cas-presumes.json`** |

**Résolution des trois, et le troisième ne demande aucun arbitrage entre les branches :**

1. `outils/M4/porte-inchangee.mjs` → **côté `l4c-m4`** (6 113 octets, `1c98890b985c`,
   contre 3 949, `1545a4d982bc` — les deux empreintes qu'elle a vérifiées sont exactes).
2. `TABLEAU/M4.md` → **en réunion des deux sections d'état.**
3. `outils/M4/cas-presumes.json` → **prendre celle des branches, contre le socle.** Son
   blob est **identique** sur les deux (`41a3086b6d46`, 10 158 octets) ; c'est **le
   socle** qui diverge (`2581cbd802b0`, 6 552 octets). Vérifié au-delà de sa parole :
   les deux versions déclarent **`gestes: 34, cas: 34`** — son « 34 cas des deux côtés »
   est exact — et celle des branches **ajoute** une section `_attendDUnCorrectif` de
   **6** entrées. **C'est un surensemble, pas une divergence** : prendre celle du socle
   perdrait six entrées sans en gagner une.

**Et la leçon de méthode est à moi** : un recouvrement se mesure **à l'instant du
train**, pas vingt minutes avant. Mon « deux fichiers » aurait fait **manquer le
troisième au moment exact où il compte**.

### CE QUE LE TRAIN DOIT FAIRE APRÈS LA FUSION (laissé par M4-B, et ce n'est pas du code)

Trois gestes que seule la fusion permet : le **`git rm` des deux anciens `.test.js`**,
un **`vitest list` sur l'arbre fusionné**, et **`npm run test:m4-rejeu-des-presumes`**.
**Sa garde du monde rend ce dernier lisible sans elle** : garde **rouge** d'abord → c'est
un **effet de monde**, on repose après avoir décidé que le nouveau monde est le bon ;
garde **verte** et le cas toujours rouge → **vrai verdict**, et le moveur du Drehbuch du
26 se nomme.

**Ce que la fenêtre survivante ne doit PAS refaire** (détail et commandes dans la
dernière section de `TABLEAU/M4.md` sur `l4c-m4-b`) : `quatre-nombres.mjs` et ses trois
refus éprouvés ; `monde-du-banc`, qui mord et relâche, prouvé, et hors de la suite des
autres lots ; les deux configurations et les deux scripts npm ; le jumeau porté et ses
quatre empreintes ; `condition-composite` à **−49 % d'appels / −53 % de mur**, coût
déclaré ; les citations, les gardes posées, `porte-homonyme` et les éveils.

**Le répertoire `/d2bancs` qu'elle signale n'est pas une tâche pour Wilfrid.** Il a été
créé par une commande mal formée **dans son propre conteneur**, qui est éphémère : il
disparaît avec elle. Mesuré : `git ls-tree -r --name-only origin/l4c-m4-b | grep -c
d2bancs` = **0** — il n'est **pas** dans le dépôt, et son arbre est propre. Rien à
supprimer sur la machine de personne.

## 4. CE QUI NE MONTE PAS, ET POURQUOI C'EST IMPORTANT

**`l4c-didem` (31 commits) reste dehors.** Ses treize bancs sont **rouges par
construction** : 52 clauses, **26 rouges voulues**, code de sortie nu attendu **1**.
Les monter aujourd'hui mettrait 26 rouges délibérés dans la suite du socle, et la porte
de sortie de la phase A — **que le train 90 vient justement de refermer** — se
rouvrirait pour une raison qui n'est pas un défaut. **`l4c-didem` monte quand sa fenêtre
neuve (`session_01P86EJCf5bECkRKF9MciAmi`, créée à 10:10) aura posé la forme tranchée
par Wilfrid — un `clientRequestId` par envoi (`d43c540f8`) — et fait tomber les 26 sans
réécrire une clause.**

## 5. LES ROUGES, À JOUR — ET CE QUE LE CLOUD A ROUTÉ CE MATIN

1. **`kontrollen.test.js` sort 1, et c'est un des DOUZE bancs du train.** Mesuré par D2
   sur `62ffaa6e2`, **sans aucune de ses lignes** : jour `2026-11-27`,
   `managementRepository.js:944` attendu, **910 rendu**. Source : un `*.kontrolle.json`,
   **artefact fabriqué**, fichier de **K4**. → **étape remise à K4 à 10:2x**, avec R21
   (rejouer la chaîne avant de conclure) et l'ordre : **son banc frais sur sa propre
   tête d'abord**, puisqu'elle a signalé que `gate-sweep.json` dit encore `BLOCKED` sur
   deux portes que son arbre câble déjà.
2. **`imports-pass.test.js` — FERMÉ par le train 90** (§1). Il n'y a plus de rouge sans
   adresse.
3. **`RAPPORTS/M4-CLOSED-MONTH.md` ①** compte `neuZuordnen` « sans aucun garde » parce
   que sa liste de noms ne contient pas **`lnMonatVerriegelt`** (D2). Fichier de **M4**.
   → **étape remise à M4**, avec l'avertissement de D2 : **vérifier le NOM du garde sur
   les dix autres portes avant d'en « corriger » une seule.**

Les autres étapes parties du cloud ce matin : **D-IDEM** (fenêtre neuve, la forme
tranchée à poser) ; **K2** — l'adaptateur `notificationsRepository` manquant dans
`banc/aufrufer.mjs`, qui explique **3 602** cris à `banc/sandkasten.mjs:78` et **10** à
`banc/tore.mjs:209` avec **zéro code de l'app** (mesure de D1, `2965e9032`), en la
prévenant que **la troisième entrée fautive n'a pas de `n` du tout** (elle porte une
prose là où une valeur allait) et que **l'adaptateur ne la réparera pas** ; **M4-B** —
sa dernière ligne d'état, puis l'arrêt.

## 6. LA DÉCISION QUI ATTEND WILFRID (la prochaine, et une seule à la fois)

**D1, `2965e9032`** : `sende` **CRIE mais n'ÉCARTE pas** — `pruefeEmpfaenger` avertit
puis `return`, et **un objet qui n'est pas un avis est ÉCRIT dans la boîte avec un id
fabriqué**. La maison a tranché la moitié (« ne pas DEVINER l'adresse ») et pas l'autre
(ranger), et la **clause 250 ⑥ tire dans l'autre sens**.
**Ma recommandation : écarter, et compter l'écart** — ne pas ranger un objet qui n'est
pas un avis, et rendre le nombre d'écartés dans le Verlauf. Un objet rangé avec un id
fabriqué est une fausse donnée **qui se lit comme une vraie**, et c'est le défaut que
cette campagne paie le plus cher. **Ce n'est pas un correctif à glisser : c'est à lui.**

**ET UNE DISTINCTION QUE LA CORRECTION DE M4-B M'A FAIT VOIR, SANS LAQUELLE CETTE
DÉCISION CASSERAIT UNE MESURE JUSTE.** En vérifiant `cas-presumes.json` j'y ai lu la
ligne `_repointe` de M4 : les **2 causes de `notificationsRepository.sende` sont passées
en classe C (`D-TRANSPORT-SANS-ID`)** parce que **le transport DOIT empiler un avis sans
id**, et son rejeu les a **confirmées comme mesure** — deux appels, deux avis — « et
c'est bien ce que la maison veut là ». Ce n'est **pas** le cas que D1 soulève. Les deux
se ressemblent et ne sont pas le même :

- **un AVIS sans `id`** → le transport **doit** l'empiler. Classe C, confirmée. **À ne
  pas toucher.**
- **un objet qui n'est PAS un avis**, écrit dans la boîte **avec un id fabriqué** → c'est
  celui-là, et lui seul, que ma recommandation propose d'écarter.

**Donc : si la décision est « écarter », elle doit nommer son discriminant** (être un
avis, pas avoir un id), sinon elle fait tomber les 2 causes de classe C que M4 vient de
confirmer. C'est, mot pour mot, la règle de M4 appliquée à une décision au lieu d'un
chiffre : **une phrase de motif identique peut avoir deux causes, et c'est la source qui
les sépare, jamais le motif.**

## 7. L'ENVIRONNEMENT, MESURÉ — POUR QUE PERSONNE NE RELAIE PLUS LA MAUVAISE VARIABLE

Dans `env_016GN4d5dXKrQiXHn5a19NjY` (celui du cloud de la coordination, noms seuls) :
**posées** — `JOSAN_V10_KAMPAGNE_PASSWORT` (96 caractères), `VITE_SUPABASE_KEY_STAGING`
(46), `PLAYWRIGHT_BROWSERS_PATH`, `TZ` ; **absentes** — **`SUPABASE_URL_STAGING`** et
**`SUPABASE_ACCESS_TOKEN`**. Donc : la porte des phases E/F est fermée **pour une raison
juste**, et le blocage d'E1 (« SUPABASE_ACCESS_TOKEN not visible in env ») **est exact**.
`VITE_SUPABASE_KEY_STAGING` **est posée** — ce n'est pas elle qui bloque, et la matinée
du 15.10 l'a relayée pour rien. `USERPROFILE` sera **toujours** absente au cloud : c'est
une variable Windows, et la phase F est chez Wilfrid.

Et **deux faits de structure** qui expliquent pourquoi des fenêtres « ont encore des
problèmes de variables » : (a) **deux environnements portent le même nom « Default »** —
`env_01Tqc6H8tnR95GhQec5gNRbs` (24.09) et `env_016GN…` (créé le 15.10 à 00:08) ; un
secret est lu **au démarrage du conteneur, dans son propre environnement**, donc posé
dans l'un il est invisible dans l'autre et **n'entre jamais dans un conteneur déjà
parti** ; les lots nés avant 00:08 sont dans l'ancien. (b) **`TZ` n'est pas un secret
d'environnement** : c'est le hook qui le pose (`.claude/hooks/session-start.sh:23`, dans
`$CLAUDE_ENV_FILE`) — mesuré dans la fenêtre de coordination à 45 minutes d'écart,
`echo $TZ` **vide** à 09:26, puis `Europe/Berlin` après le hook de reprise. **Toute
commande jouée avant la fin du hook travaille en UTC sans le savoir**, et deux heures
suffisent à déplacer une DATE dans un essai qui compare des jours.
