> ## ⚠ CORRECTION DU 24.10 — une attribution de ce document était FAUSSE
>
> Ce document (et deux de mes messages) attribuent le rouge `lauf4/kontrollen` ①
> à « un décalage préexistant `FuhrparkBereich.jsx:996` contre `992`, qui n'est
> pas le mien ». **C'était moi.** La coordination des migrations du train 5 a
> demandé d'où je lisais 996 ; mesuré :
>
> | arbre | ancre `fuhrpark-fuehrerschein-datenbank` | fichier |
> |---|---|---|
> | base `c76f70b69` | ligne **992** | 2 318 lignes |
> | ma tête | ligne **996** | 2 313 lignes |
>
> Mon lot édite `FuhrparkBereich.jsx` : le hunk `@@ -70,6 +70,10 @@` ajoute
> **+4 lignes AVANT l'ancre** (mon bloc d'imports) et −9 après. L'arithmétique
> ferme : **992 + 4 = 996**, **2 318 − 5 = 2 313**. L'ancre n'a pas dérivé, elle
> a été poussée par mon propre geste — et ma régénération (`ba3ce682f`) l'a
> fermée en écrivant 996 dans les fichiers de jour. Les deux arbres sont justes,
> chacun pour sa source.
>
> **Ce qui reste vrai, et ce que je n'ai PAS établi** : ① était bien rouge à la
> base (preuve `suite-les-memes-fichiers-a-la-base.txt`), mais **je n'ai jamais
> établi sa cause là-bas**. Lui attribuer la paire 996/992 était une faute de ma
> part. La question « pourquoi ① rougit à la base » reste **ouverte et non
> attribuée** ; elle ne doit pas être comptée comme réglée.
>
> **Verdict partagé avec la coordination** : ne PAS lancer
> `scripts/v10/lauf4/recalage-par-motif.mjs`. Sur un arbre dont les pointeurs
> sont déjà justes pour sa propre source, cet outil est le geste qui casse.

# Les 17 clauses rouges de la course complète, attribuées une par une

> Reproche reçu de la session de POSE du train 4, et il était juste :
> « Ton "aucun rouge neuf" est prouvé pour 6 fichiers sur 14 : le contrefactuel
> publié ne couvre pas les huit autres. […] un compte de rouges tranché par
> contrefactuel partiel est un **minorant**. »

Il avait raison deux fois. Le contrefactuel publié ne couvrait que six
fichiers, **et mon propre commit `51c62e913` portait un compte faux** : il
annonçait « 5 rouges de CHARGE » alors que **deux de ces cinq étaient à moi** et
réparés (`S145-S150` et `n303`). Le voici corrigé, clause par clause, avec la
mesure des deux côtés.

## Les deux sorties demandées, et sur quelle tête chacune est prise

Rejouées le 23.10 à 18 h 54 / 18 h 55, sous la serrure réseau
(`setup-netzsperre.mjs` présent dans les `setupFiles` des **deux** côtés,
vérifié avant chaque course), `--maxWorkers=1` :

| sortie | tête mesurée | verdict |
|---|---|---|
| `les-huit-a-la-base.txt` | `c76f70b69` (la base, **sans** mon lot) | **8 fichiers / 133 clauses, 0 rouge** |
| `les-huit-chez-moi.txt` | `52ad8734f` (ma tête, les 10 commits) | **8 fichiers / 133 clauses, 0 rouge** |

**Les huit sont verts des DEUX côtés.** Ce n'est pas une absence de preuve :
c'est le résultat, et il demande l'explication du §2 — **six d'entre eux
étaient rouges à cause de mon lot et sont réparés à la cause**, donc verts
partout aujourd'hui ; les deux autres sont instables sous charge. Un
contrefactuel seul ne distingue pas « jamais cassé » de « cassé puis
réparé » : c'est le tableau ci-dessous, et les commits qu'il cite, qui le font.

## Ce qui a été mesuré, et comment

* **les HUIT fichiers** que le premier contrefactuel ne montrait pas, rejoués
  sous la serrure réseau à `--maxWorkers=1`, **à la base `c76f70b69` et chez
  moi** → `les-huit-a-la-base.txt` et `les-huit-chez-moi.txt`.
* **le trio du registre** (`gate-sweep` + `kontrollen` + `befunde-01`), des deux
  côtés → `registre-trio-a-la-base.txt`, `registre-trio-chez-moi.txt`.
* **trois passes du même trio sur un arbre INCHANGÉ** →
  `registre-trio-trois-passes-arbre-inchange-{1,2,3}.txt`.
* la **régénération du registre** comparée entre les deux côtés (script dans le
  corps de ce document, §4).

## Le tableau

| # | clause | verdict | preuve |
|---|---|---|---|
| 1 | `aucune-source-ne-porte-un-octet-de-commande` ④ CRLF | **base** | rouge des deux côtés |
| 2 | `design.klassen-existieren` | **base** | rouge des deux côtés |
| 3 | `lauf4/leser-anker-poser` ⑬ | **base** | rouge des deux côtés |
| 4 | `lauf4/liens` ⑦ | **base** | rouge des deux côtés |
| 5 | `n486-der-waechter…` ⑨ | **base** | rouge des deux côtés |
| 6 | `lauf4/kontrollen` ① | **base** | rouge des deux côtés, y compris dans le trio |
| 7 | `bugs947/l07/S145-S150` S148-6 | **À MOI** — réparé à la cause | `d49be367c` ; vert base + vert chez moi |
| 8 | `lib/n303-die-geliehene-ansicht…` ⑰ | **À MOI** — réparé à la cause | `d49be367c` ; vert base + vert chez moi |
| 9 | `sim5-schulung-avis-ort-und-datum` ⑫ 1:1 | **À MOI** — réparé à la cause | `746778bb9` ; vert base + vert chez moi |
| 10 | `sim5-schulung-trois-portes-lieu-et-date` ⑪ 1:1 | **À MOI** — réparé à la cause | `746778bb9` |
| 11 | `t5-schulung-sprache-und-konflikt` ⑬ 1:1 | **À MOI** — réparé à la cause | `746778bb9` |
| 12 | `lauf4/kontrollen` ⑦ motif à sa ligne | **À MOI** — réparé à la cause | `6d4b10ed2` |
| 13 | `bugs947/l15/josan-v2-001` | **charge** — timeout à 20 s pile | vert seul base + vert seul chez moi |
| 14 | `lauf4/ecran-netz` ⑦ | **charge** — timeout à 20 s pile | vert seul base + vert seul chez moi, **3 passes sur 3** |
| 15 | `lauf4/befunde-01` ③ | **NON DÉTERMINISTE** | voir §3 |
| 16 | `lauf4/kontrollen` ② bis | **même famille que 15** | vert dans le trio des DEUX côtés |
| 17 | `lauf4/kontrollen` ③ | **même famille que 15** | vert dans le trio des DEUX côtés |

**Six à la base. Six à moi, les six réparées à la cause. Cinq instables,
symétriques des deux côtés.** 6 + 6 + 5 = 17.

## 1. Les six de la base

Rouges à `c76f70b69` comme chez moi, même clause, diff des noms **vide** :
`suite-les-memes-fichiers-a-la-base.txt` contre `suite-les-14-apres-mon-lot.txt`.

## 2. Les six qui étaient à moi

Elles l'étaient, et le pair ne pouvait pas le savoir de mes artefacts : elles
sont **vertes à la base** et **vertes chez moi**, donc invisibles dans un
contrefactuel pris après réparation. Leur état rouge intermédiaire est dans
`suite-complete-apres.txt`, et la cause de chacune est dans son commit.

* **7 et 8** épinglaient la **forme** d'un correctif passé (`onClick async` avec
  son `try/catch` sur place ; `const oeffnen = async (eintrag)`). Mon lot a sorti
  le geste de l'écran vers une autorité partagée ; les clauses sont réécrites en
  **critère**.
* **9, 10, 11** gardent le **compte de lignes** de `VerwaltungBereich.jsx`
  (6 291 citations). J'y avais ajouté 15 lignes. Reposées à compte constant.
* **12** garde les **citations par ligne** du registre : mes +20 et +8 lignes
  dans `ln/repository.js` et `ln/hooks.js` décalaient quatre portes. Reposées à
  compte constant.

## 3. `befunde-01` ③ : non déterministe, et c'est mesuré

C'est la clause qui m'avait fait écrire une attribution fausse en chemin. Deux
mesures qui se contredisent :

| mesure | base | chez moi |
|---|---|---|
| `gate-sweep` + `befunde-01` | **rouge** | vert |
| `gate-sweep` + `kontrollen` + `befunde-01` | vert | **rouge** |

Un instant j'ai lu la seconde ligne comme « un rouge neuf de mon lot », et j'ai
failli le publier comme tel. **La mesure qui tranche** : le même trio, trois
fois, sur un arbre **inchangé** —

```
passe 1 : 2 rouges  (kontrollen ① + befunde-01 ③)
passe 2 : 1 rouge   (kontrollen ① seul)
passe 3 : 2 rouges  (kontrollen ① + befunde-01 ③)
```

`befunde-01` ③ **bascule d'une passe à l'autre sans qu'une ligne change**. Son
verdict n'est donc attribuable à aucun lot — ni au mien, ni à la base. Un
contrefactuel à un seul échantillon sur cette clause produit « base verte / moi
rouge » ou l'inverse selon le tirage : **c'est exactement le minorant que le
pair dénonçait, et il m'a attrapé dessus.**

## 4. La preuve que mon lot ne change rien de ce que le Gate Sweep voit

Le registre a été **régénéré des deux côtés** et comparé porte par porte,
contrôle par contrôle :

```
somme base : {"portes":684,"gruen":4277,"rot":0,"ohne":3247}
somme mien : {"portes":684,"gruen":4277,"rot":0,"ohne":3247}
différences : 0
```

**Zéro différence.** Aucune porte neuve, aucune disparue, aucun contrôle
basculé. Mon lot est invisible au Gate Sweep, ce qui ferme l'hypothèse « ma
garde `nurPdfAblagePruefen` a changé la classification de
`lnRepository.einreichen` » — hypothèse que j'avais, et qui était fausse.

## 5. Ce qui reste dû, et à qui

* **`lauf4/kontrollen` ①** est rouge à la base sur un décalage
  `FuhrparkBereich.jsx:996` contre 992. Ce n'est pas le mien, et je n'ai **pas**
  lancé l'outil de recalage de la maison pour ne pas mêler ma dette à celle d'un
  autre lot dans le même artefact.
* **`befunde-01` ③ et `kontrollen` ② bis / ③** dépendent de l'ordre des bancs
  qui régénèrent `src/diagnose/gate-sweep.json` pendant la course. C'est une
  dette de la base, et elle vaut d'être nommée pour ce qu'elle est : **une
  clause qui bascule sans qu'on touche au code ne peut servir de preuve à
  personne**, ni pour accuser ni pour disculper.
* Les **trois bancs à timeout de 20 s pile sous charge** (`josan-v2-001`,
  `ecran-netz`, et la famille du balayage d'arbre) : un rouge de la suite
  complète doit être **rejoué seul** avant d'être attribué à qui que ce soit.
