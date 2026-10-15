# K2 · les classes I et M, mesurées avant le rejeu unique

14.10.2026, lot K2 (le banc), branche `l4c-k2`. Écrit pour K3 et le POSEUR,
parce que la décision « l'objet manquant va dans le monde ou dans l'outil »
ne peut pas se prendre sur une impression.

**Source de la mesure** : les 28 `BEWEIS-BANC-*.jsonl` du dernier rejeu entier
(celui de l'arrêt, juge `vergleich.mjs:db65399cc3df`). Classes relevées :
**I 21 · M 615**.

## 1. CE QUE LES 615 « MONDE » SONT VRAIMENT

| | lignes | |
|---|---|---|
| verdicts MONDE prononcés par une PORTE | 286 | un adaptateur n'a pas trouvé l'objet |
| verdicts MONDE prononcés par une LECTURE | 329 | un lecteur n'a pas trouvé la ligne |

### 1a. 105 des 286 n'étaient pas le monde : c'était le GESTE — CORRIGÉ

Le motif le disait en clair, et je ne l'avais pas lu :

| lignes | motif |
|---|---|
| 40 | `Schicht setzen : eingabe.maId absent du geste` |
| 29 | `le geste ne nomme ni id ni désignation de position` |
| 18 | `Fuhrpark : le geste ne nomme pas le véhicule` |
| 18 | `<domaine> : aucun Mitarbeiter désigné` (8 Bestätigung, 3 Büro, 2 Antrag, …) |

**« Le geste ne désigne personne » et « le monde ne porte pas celui qu'il
désigne » sont DEUX causes, deux propriétaires et deux corrections.** Les
ranger toutes deux sous MONDE met au compte du monde ce qui est au compte de
l'auteur du geste. **La classe M en était gonflée d'un tiers, et K3 aurait
cherché dans le monde des objets que personne n'avait demandés.**

La règle était déjà écrite dans mon propre fichier, pour les entrées qui
décrivent leur donnée : « le geste devient NICHT_SPIELBAR avec sa phrase en
motif, jamais MONDE ». Elle n'était pas tenue partout. Elle l'est : un helper
unique (`maFehltMotif`) distingue les deux, et un essai témoin interdit à tout
retour `monde:` de dire « ne nomme pas ». **Ce sont 105 lignes qui quittent la
classe M pour le Drehbuch — zéro ligne de l'app n'a changé.**

### 1b. Les 178 qui restent sont une CASCADE DE LA CLASSE A, pas un monde vide

Lus par objet, les motifs disent presque tous la même chose : *l'objet qu'un
geste consomme n'a pas été créé par le geste qui devait le créer.*

| lignes | objet manquant | porte qui le crée |
|---|---|---|
| 24 | `aucune Anfrage « … » au Leitstand` | `kraftstoffRepository.einreichen` |
| 21 | `aucune Aufgabe « … » au registre` | `koordinationRepository.todoAnlegen` |
| 22 | `aucune demande au registre des absences` | `abwesenheitTor.erfassen` |
| 16 | `aucune entrée Büro de X le D` | `bueroRepository.eintragen` |
| 15 | `aucune Rückgabe au registre` | `materialRepository.rueckgabeEinreichen` |
| 12 | `aucune demande « … » de X` (Anträge) | `sonstigeAntraegeRepository.antragStellen` |
| 11 | `aucun Mitarbeiter « … » dans le monde` | — (à examiner, voir §2) |

**LA MESURE QUI TRANCHE.** Pour chaque couple (créateur, consommateur), j'ai
compté les JOURS où le consommateur a dit MONDE, et parmi eux ceux où le
créateur avait RÉUSSI au moins une fois :

| consommateur | jours | MONDE | jours où le créateur a réussi |
|---|---|---|---|
| `koordinationRepository.todoStatus` | 10 | 21 | **0** |
| `kraftstoffRepository.belegPruefen` | 9 | 24 | **1** |
| `materialRepository.rueckgabeEntscheiden` | 8 | 15 | **1** |
| `bueroRepository.pruefen` | 6 | 16 | **2** |
| `kraftstoffRepository.belegEinreichen` | 10 | 18 | **2** |
| `abwesenheitTor.entscheiden` | 14 | 22 | 8 |

**Le monde ne manque pas de ces objets : le geste qui devait les poser a
échoué.** Mettre ces objets dans le monde au J0 serait remonter un chiffre —
exactement ce que la doctrine interdit. Ils se poseront d'eux-mêmes le jour où
leur créateur passe, et c'est la classe A qui tient ce jour-là.

## 2. CE QUI RESTE VRAIMENT À DÉCIDER, ET POUR QUI

1. **11 lignes `aucun Mitarbeiter « … » dans le monde`** et **4 lignes
   `Chat : l'acteur n'est pas un Mitarbeiter du monde`** : là, le geste NOMME
   quelqu'un et le monde ne le porte pas. **C'est la seule part qui puisse
   relever du monde.** À lire nom par nom sur la sortie du rejeu.
2. **2 lignes `la semaine … n'existe pas au plan`** : le monde, ou le
   calendrier du J0. À K3.
3. **329 MONDE de LECTURE** (« N ligne(s) au registre, aucune ne porte … ») :
   ce sont des lecteurs, pas des portes. Ils suivent les mêmes cascades ; ils
   ne se jugent qu'après.
4. **Classe I, 21 lignes** : « la recette n'a pas pu lire, cause nommée ». Par
   définition (`vergleich.mjs:59`) c'est l'ÉCRAN — `BLOCKED/OHNE/FREI`,
   `session/ecran/couche/outil`. **Rien n'y est de ce lot** : la phase D n'a
   pas joué, et les 21 se rejugeront quand l'écran jouera (K9).

## 3. CE QUE JE RECOMMANDE, ET POURQUOI JE NE VAIS PAS PLUS LOIN

**Ne rien poser dans le monde avant le rejeu.** Les 136 lignes d'instrument
corrigées aujourd'hui (le périmètre M7 entier) et les 105 de ce rapport
changent la provenance d'une grande partie des cascades ci-dessus : une liste
de « objets à semer » écrite sur les preuves d'avant serait périmée le jour
même où elle serait lue. **Le rejeu unique est la seule mesure qui dira ce qui
manque VRAIMENT au monde**, et c'est pour cela qu'il vient après — pas avant.

Ce que j'ai fait, c'est la part qui DOIT être figée avant la course, parce
qu'elle est dans l'instrument : séparer les deux causes. Ce qui reste est une
lecture, et elle a besoin de la course.
