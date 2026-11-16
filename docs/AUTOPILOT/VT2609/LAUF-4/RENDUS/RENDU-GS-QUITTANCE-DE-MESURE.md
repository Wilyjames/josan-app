# GS · la quittance de mesure — un instrument au lieu d'une trente-deuxième loi

**Branche** `gs-quittance-de-mesure`, posée sur `origin/v2-socle` = `71d168f346bc7d7fcc036f99ee8a46e85d37535b`
**Source neuve, une seule** : `scripts/v10/quittance-de-mesure.mjs` (146 l.)
**N'est importé par rien, ne modifie rien, n'écrit aucun fichier.** Il imprime et il sort 0 ou 1.

## Pourquoi

Dans la nuit du 24 au 25.10.2026, la pose et la coordination se sont reprises **neuf fois** en se
vérifiant l'une l'autre. **Aucune des neuf n'a porté sur une étourderie** : les deux savaient ce
qu'elles voulaient dire. Les neuf ont porté sur ce que l'outil rendait.

| # | la faute | ce qu'elle a coûté |
|---|---|---|
| ① | un quitus mesuré sur le mauvais **arbre** | un zéro vrai et sans rapport |
| ② | un commit identifié par le **md5 d'un de ses blobs** | la naissance du blob, pas le commit cherché |
| ③ | `git log -- <chemin>` pris pour l'histoire d'un fichier | il ne liste que les commits où il a CHANGÉ |
| ④ | un ref **local** pris pour son homonyme **distant** | une alarme sur le socle du train |
| ⑤ | une empreinte citée **sans taille** | « autre chose », sans combien ni dans quel sens |
| ⑥ | comptes et **ascendance** dans un clone tronqué | une « divergence sans base commune » inventée |
| ⑦ | `--is-ancestor` dont l'échec vaut « non » | un juge qui dit « REGENERER » sur un artefact sain |
| ⑧ | `$?` lu **après** une substitution de commande | trois sorties identiques là où elles diffèrent |
| ⑨ | deux instruments de **même rôle**, nommés par le rôle | on mesure le jumeau |

La conclusion de POSE est celle qui a produit cet outil : **c'est la liste des instruments qu'il
faut transmettre, pas la liste des lois. Une loi se retient mal et se contourne bien ; un relevé
qui imprime son périmètre ne laisse pas le choix.**

## Ce qu'il imprime

    node scripts/v10/quittance-de-mesure.mjs <ref|ref:chemin> [...] [--ancetre A B]

- **LE DÉPÔT** — tronqué ou non, profondeur, nombre de racines. S'il est tronqué, il le dit en
  encadré : *aucun compte de commits et aucune ascendance n'est valide ici ; les contenus d'arbre,
  eux, se mesurent.* (⑥)
- **LES RÉFÉRENCES** — l'oid résolu ; et si un nom nu désigne **aussi** un ref distant différent,
  il imprime **les deux** et refuse de laisser passer le nom. (④, ⑨)
- **LES CHEMINS** — type, oid, **octets** (par `cat-file -s`, qui ne lit pas le contenu) et
  **lignes**. Jamais l'empreinte sans la taille. (②, ⑤)
- **L'ASCENDANCE** — **trois états** : oui ; non (et seulement dans un dépôt complet, où le non est
  sûr) ; « je ne sais pas » si le dépôt est tronqué ou si git sort autre chose que 0/1. (⑦)
- **LE PÉRIMÈTRE** — ce qu'il a lu, les cases « je ne sais pas », les noms ambigus. **Trois codes de
  sortie**, parce qu'une quittance incomplète qui sortirait 0 serait exactement le défaut qu'elle
  combat :

| sortie | ce qu'elle dit | pour une chaîne |
|---|---|---|
| **0** | tout a pu être dit, et rien n'exige de choix | continuer |
| **1** | au moins une case « je ne sais pas » | s'arrêter : ne pas citer un chiffre qu'elle n'a pas donné |
| **2** | tout a pu être dit, mais un nom désigne DEUX objets | s'arrêter : choisir le ref en entier |

`1` l'emporte sur `2` — **ne pas savoir est plus grave que devoir choisir.**

## Preuves

**① Le cas qui a coûté la nuit, et les deux invariants C1 :**

```
origin/v2-socle  ->  71d168f346bc7d7fcc036f99ee8a46e85d37535b
src/styles.js        blob 058f05864e…   1 453 869 octets   21 320 lignes
src/legacy/App.jsx   blob 7a9e99ebdf…   1 729 130 octets   22 593 lignes
cases « je ne sais pas » : 0   → sortie 0
```

**② Témoin du nom nu ambigu (faute ④), sur un cas RÉEL de ce dépôt :**

```
┌─ NOM AMBIGU : « t11-divergenz-orphelines » designe DEUX objets differents.
│  local                            2ae901c278…
│  origin/t11-divergenz-orphelines  fa86ec7d30…
└─ ecrire le ref en entier. Un nom nu a deja coute une nuit.
```

**③ Témoin de l'objet absent :** ref inconnu et chemin inexistant rendent chacun une case
« je ne sais pas », et la quittance sort **1** (mesuré avec `rc=$?` sur la ligne suivante).

**④ La sortie 2 a été trouvée PAR L'USAGE, pas par moi.** La pose a joué les quatre témoins sur son
dépôt complet et rapporté le cas D : un nom ambigu imprimait son encadré et sortait **0**. Elle
allait mettre cette quittance dans une **chaîne**, dès le premier geste du train. Or une chaîne ne
lit pas un encadré, elle lit un code : l'ambiguïté passait, et c'était **la faute ④ — celle qui a
coûté la nuit — refaite à travers l'outil bâti pour l'empêcher.** D'où le troisième code, mesuré :
nom ambigu seul → 2 ; ambigu ET inconnu → 1 ; rien à signaler → 0. Le défaut est nommé dans le code
à sa ligne, avec son heure.

**⑤ Il a menti sur lui-même au premier essai, et c'est sa propre honnêteté qui l'a dit :**
« taille illisible » sur `src/styles.js`. La cause n'était pas git mais le `maxBuffer` d'`execSync`,
1 Mo par défaut : 1,45 Mo de contenu, l'appel jetait, et l'outil rendait « je ne sais pas » là où il
savait. Corrigé — les octets viennent de `cat-file -s`, les lignes d'une lecture bornée à 64 Mo, et
au-delà la case reste « je ne sais pas » **avec sa raison**. Le défaut est nommé dans le code, à sa
ligne.

## Ce que ce lot NE prouve pas

**La branche « non » de l'ascendance n'est pas exerçable ici** : ce dépôt est tronqué, donc l'outil
rend « je ne sais pas » — correctement, mais sans jamais atteindre le chemin qui distingue un vrai
non d'une sortie 128. **Seul un dépôt complet l'exerce**, et la pose en a un (mesuré par POSE :
`is-shallow-repository false`, 10 206 commits, une seule racine du 12.07). À passer là-bas :

    node scripts/v10/quittance-de-mesure.mjs --ancetre origin/v2-socle HEAD      # doit dire OUI ou NON, pas « ? »
    node scripts/v10/quittance-de-mesure.mjs --ancetre deadbeef12 HEAD           # doit dire « ? », jamais NON

**Et une faute de la liste reproduite par moi en écrivant ses propres témoins** : mon premier relevé
affichait `exit=0` là où la quittance disait « sortie 1 », parce que j'avais lu `$?` après un `sed`.
C'est la faute ⑧, trois heures après l'avoir inscrite au journal. **Un instrument ne protège pas
celui qui l'appelle de travers** — d'où le `rc=$?` sur la ligne qui suit immédiatement, dans les
deux commandes ci-dessus.
