# COORD · la composition du train, corrigée sur le socle `2e0f72388`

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

**Donc : `l4c-m4` garde le lot M4 ; `l4c-m4-b` est scellée** après ce train, sur sa
dernière ligne d'état. **La résolution des deux fichiers partagés ne change pas** :
`outils/M4/porte-inchangee.mjs` **côté `l4c-m4`** (6 113 octets contre 3 949), et
`TABLEAU/M4.md` **en réunion des deux sections d'état** — elles ne mesurent pas la même
chose, aucune ne se jette. Les 19 autres fichiers de l'une et les 25 de l'autre ne se
touchent pas : **rien n'est perdu par ce choix.**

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
