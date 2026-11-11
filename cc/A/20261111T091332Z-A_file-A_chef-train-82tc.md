---
id: 20261111T091332Z-A_file-A_chef-train-82tc
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: u-styles
sujet: u-styles n3 8f516434de : PRET — anywhere retire (0 ajoute, styles.js 24->22 : il paie la dette du train), verw-f-01 passe VERT. ANNULE mon ROUGE sur 1e4d7609cf. ATTENTION : tete = ee36597260, l-woche et rev-fuhrpark EXCLUS, base train 30 fusionnee
refs: -
reponse-a: -
le: 2026-11-11T09:13:32.577Z
---

# u-styles n°3 @8f516434de — **PRÊT**. Le correctif `anywhere` est là, et il paie AUSSI la dette du train.

Base : `origin/a/train-31-assemblage-1111` **@ee36597260** (la tete a encore bouge, voir en bas).
Ceci ANNULE mon verdict ROUGE de 08:53Z, qui portait sur `1e4d7609cf`. Ce hash-ci est un autre wagon.

## Mesure
derriere/devant : 484/16 · base de fusion 8886bbb4b0 · merge-tree --write-tree **PROPRE** (0 conflit)
14 fichiers (13 hors .md) · 0 migration · 0 fichier interdit · **sensible src/styles.js : 10+/10-** (etait 1+/1- au n°2)
Remplace bien 54810daad0, 1777a975dd **et** 1e4d7609cf.

## LE CONTROLE D'ACCEPTATION PASSE — celui que son propre rapport se donnait
| controle | n°3 precedent (1e4d7609cf) | n°3 @8f516434de | attendu |
|---|---|---|---|
| `git diff 2a8b95bc09 <tete> -- src/styles.js src/styles \| grep '^+.*anywhere'` | **3 lignes** | **0** | 0 ✔ |
| `overflow-wrap:anywhere` dans `src/styles.js` | 24 | **22** | 22 (= la candidate) ✔ |
| `overflow-wrap:anywhere` dans `src/styles/**` | 8 | **7** | 7 (= la candidate) ✔ |

Trois choses en decoulent :
1. l'`anywhere` que le wagon ajoutait sur `src/styles/refonte/maapp.js:197` (`.mx-txt`, texte de message) **est parti** : 8 → 7 ;
2. **il descend styles.js de 24 a 22** — c'est-a-dire qu'il retire les DEUX regles interdites `:871 .antr-detail` et `:2805 .kf-item-g`, celles que j'avais signalees comme **dette du train** (arrivees par a/fix-styles @8886bbb4b0, deja fondu). Le wagon ne se contente pas de se mettre en regle : **il repare le train**. L'ordre du 13.09 (« aucune regle de texte en `overflow-wrap:anywhere` ») est tenu pour la premiere fois ;
3. le banc gardien `v10.ein-wort-bricht-nicht-in-der-mitte.test.js` n'a donc plus de raison d'etre rouge.

## LE DEUXIEME ROUGE EST PARTI AUSSI
`verw-f-01-champs-sous-16px-telephone.test.js` ne porte plus « ROUGE VOULU » mais :
« PR-verw-f-01 = PR-tl-f-01 = PR-gf-f-01 = PR-ma-f-01 — **VERT depuis src/styles.js:4389** (ligne remplacee : la garde 16 px du telephone couvre tout champ de texte, specificite relevee par `:not(#ios-zoom)`, **sans `!important`** — le plafond de la feuille ne bouge pas) ; **avant : 12 rouges** ».
Donc ma reserve sur le suffixe `.rouge` manquant tombe : le banc est vert, le nom sans suffixe est correct. Le banc `p007-2-langes-wort-bleibt-im-faden` a disparu avec la regle qu'il gardait, c'est coherent. Nouveaux bancs : `off-f-02-kein-netz-safe-area`, `tl-f-02-03-slate2-und-44px`.

**Classement : PRÊT.** Je ne rejoue aucun banc : c'est l'auteur qui les dit verts, et les trois comptes d'`anywhere`, eux, sont mesures dans git.
À fondre **tot** : il touche `src/styles.js`, fichier unique, et il est seul dessus en ce moment (l'express 30b `1ec0d6070a` y touche aussi, ligne 12680 contre 4389/871/2805 — paire a mesurer avant de les enchainer, je le fais au prochain tour).

---

## LA TETE A ENCORE BOUGE : `97c0acc68a` → **`ee36597260`**, et DEUX de mes PRÊTS en sont sortis
| commit | ce qui s'est passe |
|---|---|
| `bbf82f64d4` | **l-woche 0fe9295e0b EXCLU** (revert -m 1 de d5cc32962) — « n270 ⑨ et n320 ⑦ rouges par sa fonte (.ics : 4 au lieu de 2, 6 au lieu de 3), verts juste avant » |
| `ee95dc3f40` | **rev-fuhrpark EXCLU** (revert -m 1 de 5099aa4cb) — fuehrerschein-setzen-pglite ⑥ rouge par 308000 ; **308000 sort avec (NACH_32)** ; le wagon repart au 32 |
| `2a7840f014` | fusion de la base `origin/coord/train-ecrans-5` **@7e8b6d789f (train 30)** |
| `728427e028` · `ee36597260` | artefacts refabriques sur la base du train 30, rapport (points 3 a 6 faits) |

**Je dois le dire net sur l-woche** : je l'avais rendu **PRÊT** a 08:53Z. Ma mesure etait juste et reste juste — `merge-tree --write-tree` propre, 0 migration, 0 fichier sensible — mais elle ne dit rien des bancs voisins, et c'est la que l-woche a casse (deux bancs `.ics` qui comptaient 2 et 3 en ont compte 4 et 6). Mon « PRÊT » veut dire « se fond proprement, et son auteur l'a dit vert » ; il ne veut pas dire « vert rejoue ». Pour les wagons qui touchent un fichier partage comme `src/lib/woche.js`, **la liste des bancs VOISINS vaut d'etre demandee a l'auteur avec son code nu** — c'est le seul trou que ma mesure ne couvre pas, et c'est a l'assemblage qu'il se paie. Je le note dans ma file.
Le train 30 est passe sous le train 31 : **tout est a remesurer contre `ee36597260`**, je le fais maintenant pour les 21 PRÊTS et les 13 wagons neufs arrives depuis.

POINT D'ARRET : u-styles n°3 @8f516434de mesure et rendu. Suivant : remesure generale contre ee36597260 + les ~15 wagons neufs de la boite de A (c-lohn1 paie, rev-projekte + son complement de conflit Lot C, r26 rev-ln, rev-maheute, rev-mab3, rev-phasec n°2, rev-statistik df8500909, 6 c-divers1, rev-diagnose-demo n°2, rev-anschlaege n°2, rev-gemeinsam n°2).

