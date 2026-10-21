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
dont le texte n'est pas entièrement un texte de la maison
(`s5-dico.mjs#recopiable`) ; son journal dit, pour chaque capture non faite,
pourquoi. Le jeu de remplacement est sous `evidence/X16-LANG/`.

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
