# Les 60 captures d'Unterkunft ont été retirées de la tête de branche

**Ce fichier remplace `evidence/unterkunft-unterkunft.seg-*/panneau.png`.**

## Pourquoi

`CONSIGNES-SIM5.md §7` :

> ⚠ **Aucune capture ne doit montrer une personne autre que les cinq salariés
> du jeu** (Alice Muster, Benoit Muster, Cem Muster, Daria Muster, Elena
> Beispiel) : le staging porte des fiches réelles importées. Vise l'élément,
> ou masque.

Les 60 captures étaient des captures de **page entière**. Vérifié image par
image sur un échantillon :

| Capture | Ce qu'elle montre |
|---|---|
| `seg-entscheidung-de-bureau` | le nom d'une personne réelle, qui n'est pas des cinq du jeu, avec son chantier et son calcul de trajet |
| `seg-haeuser-de-bureau` | un tableau d'occupation : **trois** noms réels, leur numéro de lit, leurs dates d'entrée et de sortie, et l'adresse postale de la pension |
| `seg-uebersicht-de-bureau`, `seg-zuordnungen-de-bureau`, `seg-zuordnungen-fr-375px`, `seg-entscheidung-tr-375px` | pas de personne visible — mais par chance de cadrage, pas par construction |

La règle est catégorique et ne distingue pas l'onglet : les 60 sont donc
retirées ensemble. Une capture qui ne montre personne « parce que la liste est
sous la ligne de flottaison » n'est pas une capture conforme, c'est une
capture chanceuse.

## ⚠ Ce que ce retrait NE fait PAS

**Il n'efface pas les images de l'historique git.** Elles ont été poussées par
le commit `a3cab4d33` sur `origin/sim5/mesure-s5`, et elles y restent. Seule la
coordination peut trancher : réécrire l'historique de cette branche, ou ne pas
l'intégrer telle quelle. **À décider avant que `sim5/mesure-s5` entre dans
`bugs947/integration`.**

## Ce que ces captures devaient prouver, et comment le refaire proprement

Cinq onglets × six langues × deux largeurs = 60, sur `/unterkunft` avec
`p-rolle-unterkunft`. Les cinq onglets, par leurs ancres réelles :
`unterkunft.seg-entscheidung`, `unterkunft.seg-uebersicht`,
`unterkunft.seg-haeuser`, `unterkunft.seg-zuordnungen`,
`unterkunft.seg-vertraege`.

Ce qu'elles prouvaient — **la langue prend sur les libellés, et la mise en page
tient à 375 px** — ne demande jamais la liste des personnes. Il suffit de viser
l'élément :

1. la barre d'onglets elle-même (que des libellés d'onglet) ;
2. le titre du panneau et sa phrase d'intention ;
3. le sélecteur de langue, qui porte la langue courante ;
4. tout élément relevé comme débordant ou coupé, **pris seul**.

`RUN/scripts/sim5/s5-captures.mjs` le fait et refuse de lui-même tout élément
dont le texte n'est pas entièrement un texte de la maison dans la langue
affichée (`s5-dico.mjs#texteSansDonneeEn`) ; son journal dit, pour chaque
capture non faite, pourquoi.

**Le jeu de remplacement existe : `evidence/X16-LANG/`, 57 captures, 16 refus
écrits.** Les 57 fichiers ont été relus un par un et mesurés : aucun ne montre
une personne, et le plus grand fait 375 × 282 px (la feuille des six langues).
Ce sont des éléments, pas des pages :

| Élément visé | Combien | Ce qu'il prouve |
|---|---|---|
| le sélecteur de langue | 12 (6 langues × 2 largeurs) | la langue prend : « Deutsch / Français / English / Türkçe / Polski / Română » |
| la feuille des six langues, ouverte à 375 px | 1 | les six choix tiennent dans l'écran du téléphone |
| le motif d'un refus (`/diagnose` demandé) | 12 | le motif reste lisible dans les six langues **et** à 375 px |
| le résumé d'un volet replié (`/datencenter`) | 12 | relevé comme coupé aux deux largeurs |
| l'en-tête de semaine (`/quartal`) | 12 | relevé comme coupé aux deux largeurs |
| le filtre « à vérifier » (`/todos`) à 375 px | 6 | relevé comme coupé : l'action doit rester lisible |
| le choix de semaine de la barre haute, en allemand | 2 | relevé comme débordant à 375 px dans les cinq langues traduites |

**Deux cibles restent refusées, et c'est écrit plutôt que contourné** : le menu
de gauche (26 lignes de la maison sur 52 en allemand, 17 sur 52 en roumain) et
le choix de semaine de la barre haute dans les cinq langues traduites (0 sur 2).
Leur texte n'est pas entièrement reconnu comme un texte de la maison ; le garde
ne les laisse donc pas partir en image. Le journal le dit ligne à ligne.

### Ce qu'il a fallu corriger dans le garde, et ce qui n'a PAS été ouvert

Le premier passage a rendu **0 capture sur 19**. La cause n'était pas la
confidentialité : `recopiable()` ne connaît que des chaînes **allemandes** (les
clés du dictionnaire et les littéraux de `src/`). Sur un écran turc, le menu
porte les **valeurs** turques du dictionnaire — le garde refusait donc tout
écran traduit par construction. Trois ajouts, tous vérifiables :

1. **la valeur traduite** — une valeur de `src/i18n.auto.js` est une chaîne
   livrée dans le dépôt, et elle n'est acceptée que si **sa clé allemande passe
   déjà le garde-fou** `motsTousConnus`. Vérifié le 21.10 : aucune des 65 900
   valeurs ne porte un des noms vus sur le staging ;
2. **les six noms de langue**, lus dans le tableau `LANGS` de `src/i18n.js` —
   « Türkçe » et « Română » ne sont pas des mots allemands ;
3. **le découpage d'une ligne** sur les séparateurs que la maison met elle-même
   entre un libellé et son compte (`Archiv (3)`, `KW 43 · 19.10.`) : chaque
   morceau doit passer seul. **Un nom de personne ne porte pas de séparateur** :
   il reste un seul morceau, et ce morceau est refusé.

Contre-épreuve exécutée sur **les chaînes exactes qui avaient causé la fuite**,
reprises telles quelles des captures retirées — les trois noms de personnes
réelles, l'un d'eux suivi de son numéro de lit entre parenthèses, et l'adresse
postale complète de la pension. **Toutes refusées**, en allemand comme en turc.
Le nom d'une des cinq salariées du jeu, essayé lui aussi, est refusé également :
le garde est plus strict que la règle, et c'est le bon sens du refus.

Ces chaînes ne sont pas recopiées ici : les écrire dans un fichier du dépôt
ferait exactement ce que le retrait des images voulait empêcher. Elles sont
dans le code de la contre-épreuve au moment où elle tourne, jamais sur le
disque.

Et le relevé de texte complet des cinq onglets, dans les six langues et aux
deux largeurs, existe déjà sans aucune image :
`evidence/s5-formes-base-brut.json` (épuré), dépouillé dans
`ist/formes-X16.json`.

## Note sur l'autre fichier de la jumelle

`evidence/s5-mesure-brute.json` est conservé tel quel. Sa propre session le
déclare non fiable : « un sélecteur générique qui n'a pas trouvé le bon
conteneur (retombé sur body/side-nav) — seules les captures PNG valent preuve
pour l'instant ». Il ne porte donc pas de mesure utilisable, et le relevé qui
le remplace est `evidence/s5-formes-base-brut.json`, pris sur `main`.
