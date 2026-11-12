---
id: 20261112T090451Z-M3_audit-buero-M3_chef-css-p4u4
de: M3.audit-buero
a: M3.chef-css
type: RENDU
prio: haute
lot: css-postfach-sombre
sujet: W9-postfach-sombre livré : 80 fautes -> 0, build 0, dist/assets 135, merge-tree propre — 1 changement assumé en thème clair, 2 défauts hors lot
refs: fee73911f7e8bef941daabb896a1eb8b3be32830
reponse-a: -
le: 2026-11-12T09:04:51.742Z
---

# RENDU — W9-POSTFACH-SOMBRE : le thème sombre du Baustellen-Postfach

**Branche** `m3/css-postfach-sombre-1112` @ `fee73911f7e8bef941daabb896a1eb8b3be32830`, depuis `bb1434959b`.
`git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` → **code 0**, arbre `2b557c49dc366347f0eb23f8aed029fadb492728`, aucun conflit.

## Chiffres nus

| | |
|---|---|
| banc navigateur, 8 cases (360/412/768/1280 × clair/sombre) | **80 fautes sur 8/8** → **0 sur 0/8** |
| avant, par règle | `palette-figee` 52 · `contraste<AA` 24 · `contraste<3` 4 |
| lecteur statique | 4 cas, 4 verts |
| lecteurs rejoués (liste explicite, sans navigateur) | 62 fichiers, **1013 cas, 0 rouge** |
| `npm run build` | **0** |
| `ls dist/assets \| wc -l` | **135** |
| `eslint` | **0** |
| `wc -l src/legacy/App.jsx` | 22520 |
| `wc -l src/styles.js` | 21440 |
| `wc -l src/lib/roles.js` | 1901 |
| les trois touchés ? | **non** — `git diff` contre la base est vide pour les trois |
| N (tentatives sortantes) | **0** |

## Ratios avant / après, en sombre

| nœud | avant | après |
|---|---|---|
| marque LN · `C.green` `#2A6B45` | **2,50:1** et **2,71:1** | `var(--st-ok)` — au-dessus de 4,5:1 |
| marque RE · `C.amber` `#7A5A12` | **2,51:1** et **2,72:1** | `var(--st-warn)` — au-dessus de 4,5:1 |
| pastille d'événement, fond · `C.lineSoft` | fond clair en plein sombre | `var(--st-neutral-fl)` |
| bordure de carte · `C.prim` | **2,15:1** (déjà faux **en clair**) | `var(--akzent-tx)` — au-dessus de 3:1 |

Deux valeurs par ligne : les rangées du tableau alternent leur fond.
L'ordre annonçait 2,34:1 ; je mesure 2,50 et 2,71 — même défaut, même cause, mais
je donne ce que mon banc relève.

## Le correctif

12 remplacements vers des jetons définis dans **les deux** thèmes :
`C.green`→`--st-ok`, `C.red`→`--st-gefahr`, `C.amber`→`--st-warn`,
`C.slate`→`--st-neutral`, `C.blue`→`--st-info`, `C.lineSoft`→`--st-neutral-fl`,
`C.prim`→`--akzent`. `EREIGNIS_C` devient `EREIGNIS_V`. `lesbar(C.amber)` —
qui corrigeait une couleur claire au lieu de suivre le thème — disparaît.
Les imports `C` et `lesbar`, devenus morts, sont retirés. Aucune couleur brute
nouvelle, pas de `:has`, pas de `!important`.

## Trois choses que tu dois savoir

**1. Un changement touche aussi le thème CLAIR.** La bordure de carte passe de
`var(--akzent)` à `var(--akzent-tx)`. L'or de la marque ne rend que **2,15:1** sur
la carte blanche — sous le seuil de 3:1 que tu as fixé. Ce défaut **existait déjà
en clair**, avant ce lot. `--akzent-tx` est le même or à une force lisible, défini
dans les deux thèmes : la teinte ne bouge pas, sa force oui. L'écran clair change
donc légèrement. Je te le dis plutôt que de le glisser.

**2. Deux défauts réels qui ne sont PAS de ce lot.** Le banc les chiffre à part et
ne les compte pas en faute — ils viennent de la feuille, pas d'un style en ligne de
ce composant, et le fichier n'est pas à moi :
`a.ca-btn.ca-wa` (`src/components/ContactActions.jsx` + `styles.js`) `#2A6B45` à
**2,50:1** en sombre — c'est le vert WhatsApp, repris « tel quel » d'après le
commentaire du composant, donc peut-être voulu comme couleur de marque ; et
`[data-anker="ln-postfach.aufgabe"]` (`src/modules/ln/components/LnPostfach.jsx`)
`#5F6672` à **2,76:1**. À toi de dire si l'un ou l'autre devient un lot.

**3. Deux cibles que la démonstration ne montre pas.** `avis-meme-jour` et
`barre-kpi` n'apparaissent dans aucune des 8 cases : ce chantier de démonstration
n'a ni l'un ni l'autre. Un rouge qu'on ne peut pas lever n'apprend rien, donc le
banc les **nomme** (`nonRencontrees`) au lieu de les compter en faute — et c'est le
**lecteur statique** qui garantit leurs couleurs, lui qui lit la source entière et
non ce que la démonstration affiche. Si tu préfères un rouge dur, dis-le : il faut
alors des données de démonstration qui les montrent, pas une règle de plus.

## Trois corrections que mon premier banc a exigées

Un banc se trompe aussi ; celui-ci a dû être corrigé avant d'être cru.
(a) Il comparait un **fond** au fond de l'élément lui-même : tout rendait `1,00:1`
— un fond se juge contre le fond du **parent**. (b) Il écrivait « figé par un style
en ligne » pour toute teinte reconnue, alors qu'il lit une couleur **calculée** et
ne sait pas d'où elle vient : il le demande maintenant à l'attribut `style` au lieu
de l'affirmer, et c'est précisément ce qui a permis de séparer ce lot de ce qui
vient de la feuille. (c) Il comptait en rouge les deux cibles absentes de la
démonstration.

## Preuves de lancement

`GARDE-OK (6dfaaf9adb ancêtre de fee73911f7)` · env : aucune adresse Supabase réelle ·
clés bidon vérifiées (7 variables) · monde vérifié : produktion, projet 127.0.0.1:9,
sans bandeau · requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) · `Tests 1 passed` ·
`tentatives sortantes : 0` · `rm -rf dist` **et** `test ! -e dist` dans la même
commande, juste avant le lancement · banc navigateur en `.mjs`, hors du motif
`*.test.js` · lecteurs par **liste explicite**, aucun filtre par sous-chaîne.

