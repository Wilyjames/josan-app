# Porte 3 — le rejeu des 42, sur le registre corrigé de M3

Adjointe 2 a donné le départ : le registre de M3 est posé en un seul commit, donc
« le compte peut bouger franchement — mais s'il ne bouge pas, dis-le, parce qu'un
`PORTE_PAS_NEE` qui tient malgré sa chaîne corrigée dira que la chaîne n'était pas
la cause, et c'est plus utile qu'un gain ».

**Il n'a pas bougé. 22 sur 42, avant comme après.** Et c'est le résultat utile.

## Le sol, daté avant la première mesure

| | |
|---|---|
| arbre épinglé et joué | **`40737d8e7`**, matérialisé par `git worktree add /train21` |
| tête de `v2-socle` au moment de la mesure | **`cf8ed842e`** (train 21) — voir l'écart ci-dessous |
| serveur | Vite par URL dans l'arbre épinglé, `node node_modules/vite/bin/vite.js --port 5199 --strictPort` |
| arbre réellement servi | vérifié par **observation directe** : `/proc/3253/cwd -> /train21` |
| garde de provenance | `serveur: vite-dev`, `ok: true`, **4/7** littéraux vus, `--reference /ref-ancienne` (`4fb68befc`) |
| selbsttest | **code 0**, lu NU |
| garde | **code 0**, lu NU |
| marqueurs ① relevés AVANT, dans la source de l'arbre épinglé | `kastenFortsetzen` 6 · `WOCHENPLAN_DICHTE_KEY` 7 · `uebersetzungenLaden` 14 · `zeilenOrdnen` 13 |
| densité | posée par `addInitScript` |
| abstentions | les deux, à la lettre ; `assistent.befehl.ja` jamais touché |
| gestes interdits | les 18 verbes câblés ; les 6 ancres-panneaux constatées, jamais refermées |
| forme | mesurée **sur l'élément** au moment du clic |

### Le piège ② s'est présenté, et il a été pris à temps

Le port 5199 était tenu par un Vite qui servait **mon ancien arbre**. La garde
l'aurait laissé passer : les quatre marqueurs y sont aussi. C'est l'observation
directe du répertoire de travail du processus qui a tranché, pas la confiance.
Le Vite périmé a été tué avant toute mesure.

### L'écart avec la tête, mesuré et non supposé

`v2-socle` n'était plus à `40737d8e7` mais à `cf8ed842e` quand j'ai commencé.
J'ai épinglé le commit nommé, et mesuré l'écart au lieu de le supposer :

- `scripts/v10/register-schirme-p5.mjs` : **aucun diff** entre les deux ;
- `src/` : **un seul fichier de plus**, `src/__tests__/vt2609/welt/_404-klassieren.mjs`,
  un classeur de test qui ne touche pas l'app.

La mesure vaut donc pour les deux têtes. Je le dis plutôt que de laisser croire
que j'ai mesuré la tête courante.

## Le bilan par forme

| forme | avant (`9127fc02c`) | après (`40737d8e7`) |
|---|---|---|
| `OUVERTE_A_L_ARRIVEE` | 11 | **12** |
| `OUVERT_PAR_LE_PAS` | 8 | **7** |
| `OUVERT_PAR_NAVIGATION` | 3 | **3** |
| **prouvés** | **22** | **22** |
| sans preuve | 19 | 19 |
| abstention | 1 | 1 |
| total | 42 | 42 |

Zéro `DIVERGENT`, zéro `NON_VERIFIABLE`.

## Le seul écran qui a bougé — et il n'a pas bougé pour la raison qu'on espérait

Un seul des 42 change de forme : `wochenplan-zelle-zusatz`,
`OUVERT_PAR_LE_PAS` → `OUVERTE_A_L_ARRIVEE`. **Ce n'est pas un effet de la
correction du registre, c'est mon propre relevé qui devient cohérent**, et il
faut le dire ainsi :

| | avant (commité) | après |
|---|---|---|
| `ancres_avant` | `{…leer: 1}` | `{…leer: 1}` |
| `ancres_apres` | `{…leer: 1}` | `{…leer: 1}` |
| `nouvelles` | `["…leer"]` | `[]` |
| forme | `OUVERT_PAR_LE_PAS` | `OUVERTE_A_L_ARRIVEE` |

L'ancienne ligne nomme comme **nouvelle** une ancre que son propre
`ancres_avant` compte **déjà présente**. C'est impossible sous la règle en
vigueur (`nouvelles` = les ancres dont le compte APRÈS dépasse le compte AVANT,
`passe-v2.mjs:282`) : ce relevé-là précède la règle et ne doit pas se lire comme
une mesure du même genre. La nouvelle ligne est cohérente, et elle dit la forme
qu'Adjointe 2 décrit elle-même pour cet écran : l'ancre est là **après le
préalable**, sans que la chaîne l'ait fait naître.

Donc, en toute rigueur : **aucun écran n'a changé de forme du fait des
corrections du registre.**

## Ce que ce zéro établit

L'attente était dite avant la mesure, pour qu'elle ne serve pas d'excuse après :
mon PLAN portait déjà les cinq corrections (chaîne `datencenter.suche.volltext`,
préalable `wochenplan.karte` câblé, hôte `lohnmonat`, `erfahrung-karte` sous
master, la note d'`assistent-befehl`). Le rejeu confirme que ces corrections
étaient **justes et déjà épuisées** : elles ont aligné le registre sur ce que la
mesure faisait déjà, elles n'ont pas ouvert d'écran de plus.

Et c'est la conclusion qu'Adjointe 2 appelait : pour les 19 sans preuve, **la
chaîne n'était pas la cause**. Les cinq arrivées nues le montrent de près : leur
chaîne est juste, et c'est le pas d'AVANT la porte qui manque — l'ancre de porte
elle-même est à 0 à l'arrivée. Corriger des chaînes ne les ouvrira pas ; il faut
nommer les préalables, comme `wochenplan.karte` l'a été.

## Les cinq corrections, et deux faux rouges de mon propre crible

Mon crible annonçait **3/5**. Deux de ses tests étaient faux — pas deux
corrections manquantes. Corrigés à leur source, il lit **5/5**.

1. **`datencenter-blicke-suche`** — la chaîne porte `datencenter.suche.volltext`. POSÉE.
2. **famille `plan`** — le préalable `wochenplan.karte` est NOMMÉ. POSÉE.
3. **`buero-kalender`** — l'hôte corrigé en `lohnmonat`. POSÉE.
4. **`assistent-befehl`** — j'exigeais que la chaîne change. Le registre a tranché
   autrement, et mieux : il garde `assistent.faden` (qui est juste, c'est l'ancre
   du fil) et écrit **`mesuree_a_l_ecran: true`**. Une porte MESURÉE à l'écran est
   portée au registre plus solidement qu'une porte redécrite. Mon test exigeait la
   forme que j'avais imaginée ; la mesure la rend sans objet. POSÉE.
5. **`erfahrung-karte`** — je testais `hote !== "ln"`. Or `ln` **est** l'hôte juste :
   `LnwTab.jsx` vit dans la vue `ln`. Ce qui manquait n'a jamais été l'hôte mais le
   **profil de mesure**, et il est posé : `profil_conseille: "master"`. Pire, le
   commentaire deux lignes plus bas dans mon propre fichier disait déjà « elle ne se
   teste pas mécaniquement » tout en la testant quand même. POSÉE.

**Ce qui reste absent au registre, et que je ne silence pas** : la RAISON écrite
de l'exception de profil d'`erfahrung-karte`. Le profil est nommé ; l'exception
n'est pas justifiée. Aucun champ ne la porte.

Cinq écrans portent désormais `mesuree_a_l_ecran: true` au registre :
`datencenter-nachweis-paket`, `datencenter-zu-klaeren`, `datencenter-fiche`,
`nk-register`, `assistent-befehl`. Les 37 autres sont à `false`.

## Un piège pour le sol commun, trouvé en m'y prenant

`profil_conseille` d'`ma-dokument` vaut `p-vt2609-m01`, et j'ai cru pouvoir le
passer à `?dev=ma&mid=`. C'est un **konto d'acteur** (`akteur.konto` des bancs,
`src/__tests__/lauf4/*`), **pas un id de Mitarbeiter**. Mesuré aux deux :

| `mid` | ancres | ce que l'écran montre |
|---|---|---|
| `dorian-hellmann` | **117** | le portail du salarié |
| `p-vt2609-m01` | **0** | « Kein Mitarbeiter-Datensatz — Dieses Konto ist mit keinem Mitarbeiter verknüpft. Bitte wende dich an die Disposition. » |

**Et l'app ne se tait pas** : elle écrit la raison en clair. C'est à son crédit,
et c'est une correction à ma propre suspicion — mon instrument attendait un
`[data-anker]` que cet écran de refus ne porte pas, d'où sa minuterie ; le vide
venait de mon attente, pas de l'app. Qui lira `profil_conseille` comme un `mid`
tombera dedans.

Au passage, mon relevé de la veille étiquetait son portail `p-vt2609-m01` alors
que l'URL jouée était `dorian-hellmann`. L'étiquette était fausse, la mesure
non ; l'étiquette est corrigée.

## Ce qui n'a pas été mesuré

- La **vraie session** de salarié : la route jouée est le commutateur du harnais
  `?dev=ma&mid=`, pas une session avec ses jetons. L'écart est écrit, il n'est pas
  comblé par un secret qui voyagerait. La mesure ci-dessus le justifie davantage :
  les identifiants que le brief préfère sont des **konti**, qui demandent une
  vraie session.
- `kontrolle-vorbereiten` : abstention tenue (cet écran ÉCRIT au montage).
- Les 19 sans preuve ne sont pas déclarés sans porte : ils sont déclarés **sans
  preuve mesurée à l'écran sous la route jouée**.

---

*Dossiers : `DOSSIERS/P3-T20-{einsatzleiter,master,portail}.json`,
`DOSSIERS/P3-ARRIVEES-NUES-5.json`, `DOSSIERS/P3-PORTAIL-DEUX-IDS.json`. Les
relevés précédents restent sous `DOSSIERS/P3-{einsatzleiter,master,portail}.json`
pour que la comparaison soit refaisable.*
