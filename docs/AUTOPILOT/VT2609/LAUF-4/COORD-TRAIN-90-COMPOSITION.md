# COORD · la composition du train 90, et les trois rouges à connaître avant de l'ouvrir

Écrit le **15.10.2026 à 10:20 (Berlin)** par la coordination **cloud**
(`session_01TtBgYj1n6F7yepGzE4UVeH`). **Partage tranché par Wilfrid ce matin :
la machine garde le socle (les trains) et la phase F ; le cloud tient les fenêtres
des lots, la remise des étapes, le battement de A1 et les mesures.** Cette page est
l'interface : elle est écrite pour la fenêtre qui monte le train.

Socle de référence : **`10a836478`** (train 89). Tout compte ci-dessous est du
travail **hors socle** — `git rev-list --count origin/v2-socle..origin/<branche>` —
et non un compte depuis une base de fusion, qui mesurerait qui a mergé le socle.

## 1. CE QUI MONTE

| branche | hors socle | après le train |
|---|---|---|
| `l4c-d2` | vivante (tête `54d8319b9`, elle pousse encore) | reste ouverte |
| `l4c-d2-b` | **1** — `8f06d54a1` | **scellée** |
| `l4c-d1-b` | **15** | **scellée** (morte depuis 02:02) |
| `l4c-anc1` | **4** | **scellée** |
| `l4c-anc1-b` | **2** | **scellée** |
| `l4c-k12-c` | **1** — `c5dec37da` | **scellée** (branche de livraison, pas un couple) |
| `l4c-m4` | **16** | **scellée** (§4 des verdicts) |
| `l4c-m4-b` | **33** | reste le lot M4 |

**Résolution des deux seuls fichiers que M4 et M4-b se disputent** (recouvrement
mesuré : deux fichiers, pas plus) : `outils/M4/porte-inchangee.mjs` **côté `l4c-m4`**
(version pleine, 6 113 octets contre 3 949) ; `TABLEAU/M4.md` **en réunion des deux
sections d'état** — elles ne mesurent pas la même chose, aucune ne se jette.

`l4c-d2-b` apporté par D2 elle-même en fermant sa fenêtre (son message du 15.10) :
famille `D-MOIS-CLOS-SANS-GARDE` sur `lnManagementRepository.neuZuordnen` et sa
jumelle `boxNeuZuordnen` ; à défaut d'argument, le mois se lit dans la clé du Kasten,
comme trois autres portes du module depuis le 17.09. Ses chiffres, vérifiés ici sur
`origin` : tête `8f06d54a1`, parent `62ffaa6e2`, **un essai neuf de 213 lignes + 10
lignes de `src/modules/ln/managementRepository.js`**, et sa ligne de règlement sur
`TABLEAU/D2.md` (`f3b427ce6`). Ses mesures, telles qu'elle les donne : banc rouge 1
puis vert 0 sur 13 clauses, voisins 0 sur 109 essais, `gate-sweep` 0, `eslint` 0,
**décalage nul** (1 320 lignes avant comme après). Le constat n°466 n'est pas touché.
**L'adresse unique du lot D2 est `session_01LuXqkuwat4uozB5jneqcbt`** ; les deux
fenêtres D2 qui écrivaient `l4c-d2` se sont réglées entre elles par la mesure, sans
rien écraser.

## 2. CE QUI NE MONTE PAS, ET POURQUOI C'EST IMPORTANT

**`l4c-didem` (31 commits) RESTE DEHORS.** Ses treize bancs sont **rouges par
construction** : 52 clauses, **26 rouges voulues**, code de sortie nu attendu **1**.
Les monter aujourd'hui mettrait 26 rouges délibérés dans la suite du socle et la porte
de sortie de la phase A (« suite complète verte ») ne pourrait plus fermer — pour une
raison qui n'est pas un défaut. **`l4c-didem` monte au train 91, quand sa fenêtre
neuve (`session_01P86EJCf5bECkRKF9MciAmi`, créée à 10:10) aura posé la forme tranchée
par Wilfrid — un `clientRequestId` par envoi (`d43c540f8`) — et fait tomber les 26
sans réécrire une clause.**

## 3. LES TROIS ROUGES À CONNAÎTRE AVANT D'OUVRIR

1. **`kontrollen.test.js` sort 1, et c'est UN DES DOUZE BANCS DU TRAIN.** Mesuré par
   D2 sur `62ffaa6e2`, **sans aucune de ses lignes** : jour `2026-11-27`,
   `managementRepository.js:944` attendu, **910 rendu**. C'est un `*.kontrolle.json`,
   donc un **artefact fabriqué** — fichier de **K4**, à qui l'étape est remise par le
   cloud ce matin. R21 s'applique : **rejouer la chaîne AVANT de conclure**, un
   artefact ne se corrige pas à la main.
2. **`imports-pass.test.js` est rouge, et aucun train ne l'a introduit** (rouge déjà
   sur `12d5b06e7`, passation §3) : la garde mord sur trois noms là où son cas connu en
   attend deux, et le nom de trop est `erzeugeKontrollen`, le nom réel de l'import.
   **La porte de sortie de la phase A reste ouverte tant que ce rouge vit. Propriétaire
   toujours à désigner** — c'est, à ma lecture, le seul rouge de la campagne qui n'ait
   pas d'adresse.
3. **`RAPPORTS/M4-CLOSED-MONTH.md` ① compte `neuZuordnen` « sans aucun garde »** parce
   que sa liste de noms ne contient pas `lnMonatVerriegelt` (D2). C'est un fichier de
   **M4**. **Avertissement de D2, qui vaut pour les dix autres portes : vérifier le NOM
   du garde sur chacune avant de les « corriger »** — sinon le rapport fabrique dix
   fausses accusations à partir d'une liste incomplète.

## 4. LES DEUX DÉFAUTS DE LA LOI DU TRAIN, TOUJOURS À LA COORDINATION

Rappelés ici parce qu'ils décident de la lecture du banc, pas du contenu du train :
le banc des douze **joué en parallèle rend des rouges qui ne sont pas des rouges**
(mesuré au train 86 : 4 rouges en parallèle, **168 verts** joués sans) — donc
`--no-file-parallelism` ; et le banc du train **ne voit que 11 des 105 fichiers
d'essai LAUF 4**, ce qui a laissé `imports-pass` rouge pendant dix trains.
