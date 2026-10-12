# K8 · audit des chiffres hérités jamais remesurés

Étape dite par la coordination le 12.10.2026. **Relevé, pas correction** :
aucun chiffre n'est corrigé, aucun registre n'est touché, rien n'est posé.
La correction d'un chiffre dans un registre est une pose de la coordination.

## La tête, épinglée avant la première mesure

**`cf4e1f9a9`**, la tête nommée par la coordination. Ma branche la porte sous
le commit de fusion `21542fdd1` ; tout ce que ma branche ajoute au socle est
`RAPPORTS/K8-TROUS-PROFIL-TAGE.md` et `TABLEAU/K8.md`, deux documents dont
aucune mesure ne dépend (vérifié par `git diff --stat cf4e1f9a9 HEAD`).

Un relevé qui parle de péremption ne doit pas naître périmé : toute valeur
« vivante » ci-dessous est mesurée sur cette tête, ce jour.

## Les deux instruments, et la ligne à ne jamais franchir

La coordination l'a dit et c'est repris ici pour que personne ne les mélange :

**Les gestes du plan** se mesurent par `scripts/v10/lauf4/deckung-plan.mjs`,
et la population brute par `liesDrehbuch()` de `geste-schema.mjs`. Mesure de
ce jour : **7 278 gestes**.

**Le compte des tests** se mesure par le rapport de la suite. **Vitest ne
produit pas le thermomètre.** Aucune ligne de ce relevé ne mêle les deux.

## PÉRIMÉ MESURÉ : j'ai la vraie valeur, les deux sont données

### 1. Les 28 VERGLEICH portent 7 236 entrées, pas 7 280

| | valeur portée | valeur vivante | écart |
|---|---|---|---|
| entrées des 28 `VERGLEICH-*.json` | **7 236** | 7 278 gestes | **42 manquantes** |

Mesuré en comptant les entrées `gesten[]` des 28 fichiers et en confrontant
leurs `id` à `liesDrehbuch()`. Trois précisions qui changent la nature du
problème :

**Les 7 236 sont 7 236 ids DISTINCTS : il n'y a pas un seul doublon.** Le
compte n'est pas gonflé, il est court.

**Rien n'est périmé dans l'autre sens** : aucune entrée des VERGLEICH ne
porte un geste qui n'existe plus. Les VERGLEICH sont donc EN RETARD sur le
Drehbuch, ils ne le contredisent pas.

**Les 42 absents sont nommés** : 31 de source `deckung` et 11 de source
`kontrolle`, répartis un ou deux par jour du 27.11 au 16.12, plus onze sur le
07.01. Exemples : `2026-11-27|k10-master-nichtgetragen-experience#deckung`,
`2026-11-28|k10-gf-nichtgetragen-experience#deckung`.

**Sur le chiffre de 7 280 qui m'a été transmis** : je ne le retrouve pas. Je
mesure 7 236, et je donne la méthode pour qu'on puisse me contredire. C'est
le genre de chiffre que cet audit cherche, et il se trouve qu'il était dans
sa propre commande : hérité, cité de bonne foi, jamais remesuré.

### 2. `PORTE-6-AUSSCHLUSS-LISTE.json` porte la même population courte

| | valeur portée | valeur vivante | écart |
|---|---|---|---|
| `summe.gesten` | **7 236** | 7 278 | **42** |

Exactement le même nombre que les VERGLEICH : ces deux registres sont issus
de la même lecture du Drehbuch. Le fichier **ne porte aucune date** ; sa
provenance se lit dans git : dernière écriture au commit `230aeba9a`, le
13.10 à 00:21.

### 3. `PROBE-TROCKEN.json` porte 7 267

| | valeur portée | valeur vivante | écart |
|---|---|---|---|
| `anzahl` | **7 267** | 7 278 | **11** |

Celui-ci porte sa date, `2026-10-12T22:37:09`, et c'est ce qui permet de le
classer sans hésiter.

### 4. Le compte qui est juste, et qu'il faut dire aussi

`LIENS-PLAN.json` porte `summe.gestes` = **7 278**, daté
`2026-10-12T23:35:43` : à jour au geste près. Un audit qui ne nommerait que
les fautes laisserait croire que tout est faux.

## REMESURABLE : l'instrument existe, il est nommé

**Les dix-neuf registres sans champ de date.** `APP-STRUKTUR-LAUF-4`,
`COPIE-FIGEE`, `DECKUNG-PLAN-LAUF-4`, `D0-LAUF-4`, `J0-PLAN`, `J0-WELT`,
`JOUBAR-TABELLE`, `MUETS-A-BUILDER`, `ORDRES-K5`, `ORDRES-K6`, `ORDRES-K7`,
`P5-A-OUVRIR`, `PORTE-6-AUSSCHLUSS-LISTE`, `RELIQUAT-JOUR-1`,
`TORE-AUSSER-REGISTER`, `F-DIRIGENT-PLAN`, `F-SESSIONS-PARK`,
`ANCRES-TRACEUR-K12`, `VERLAUF-SOL-2026-11-26`. Aucun ne dit d'où il vient.
Ce n'est PAS indécidable pour autant : `git log -1` sur chaque fichier donne
le hash et la date de sa dernière écriture, c'est-à-dire exactement la
provenance demandée. Relevé pour huit d'entre eux : `APP-STRUKTUR` et
`DECKUNG-PLAN` à `fb9ad0261` (12.10, 23:18), `PORTE-6` à `230aeba9a` (13.10,
00:21), `P5-A-OUVRIR` à `4a89e62de` (13.10, 01:25), `MUETS-A-BUILDER` à
`639c78572` (12.10, 15:17), `ORDRES-K5` à `a202b493c` (12.10, 00:08),
`JOUBAR-TABELLE` à `cf4e1f9a9` (13.10, 01:35), `COPIE-FIGEE` à `db1ba8aed`
(11.10, 20:50).

**Les registres qui se régénèrent** portent leur date et se remesurent par
leur propre outil : `LIENS-LAUF-4` et `LIENS-PLAN` par
`scripts/v10/lauf4/liens.mjs`, `PROFIL-TAGE` par `profil-tage.mjs`,
`ANCRES-PAR-VUE`, `LESEPLAN-P5`, `PORTES-TABLES`, `PROBE-TROCKEN` par les
leurs. Pour ceux-là, « hérité » ne dure que jusqu'à la prochaine course.

## INDÉCIDABLE : ce qui manque est nommé

**La date des `SCHNAPPSCHUSS-BANC-*` et des `VERGLEICH-*` est la date du
MONDE, pas celle de la fabrication.** `VERGLEICH-2026-11-26.json` porte
`erzeugt: 2026-11-26T22:59:00`, qui est le soir simulé du 26 novembre, pas
l'instant où le fichier a été écrit. Aucun de ces 57 fichiers ne porte le
hash ni l'heure réelle de sa production. **On ne peut donc pas dire, en les
lisant, s'ils ont vieilli** : c'est le défaut de forme qui a permis aux 42
manquants de passer inaperçus, et il vaut plus que n'importe lequel des
chiffres de ce relevé. Ce qui manque est nommé : un champ de provenance
réelle, hash et heure, à côté de la date du monde.

**Les trois thermomètres 2 657, 2 688 et 2 727.** Je ne les ai trouvés dans
aucun registre, plan ou rapport de `docs/AUTOPILOT/VT2609/LAUF-4/`. Sans leur
porteur je ne peux dire ni sur quelle base chacun a été pris ni lequel
contredit lequel. Ce qui manque : le fichier ou le message qui porte chacun
des trois. Je n'ai pas non plus remesuré le thermomètre lui-même, et je ne
reprends donc pas à mon compte le 2 857 sur 7 278 (39,3 %) de la
coordination : c'est sa mesure, d'avant le train 4.

**Le compte des vues : 66, 68 ou 76.** `ANCRES-PAR-VUE.summe.vues` porte 66,
`APP-STRUKTUR.summe.ansichtMenu` porte 68 et `summe.ansicht` porte 76, et le
juge d'écran annonce « l'inventaire en porte 68 ». Trois nombres qui comptent
peut-être trois choses différentes (les vues du menu, toutes les vues, les
vues qui portent des ancres). **Je ne les déclare pas contradictoires** :
sans la définition écrite de chacun, les opposer serait fabriquer un faux
constat. Ce qui manque : la définition de ce que chaque champ compte.

**Le « 777 sur 779 ».** Il ne figure nulle part dans mon héritage : les seules
occurrences de 777 et 779 dans `HERITAGE-LAUF-4.json` et dans le rapport K8
sont des numéros de ligne de code. Je ne peux donc ni le confirmer ni le
dater, et je n'ai pas remesuré le 822 : c'est le recompte de la coordination.

## Ce que cet audit dit de lui-même

Toute valeur « vivante » de ce document est mesurée sur `cf4e1f9a9` le
12.10.2026. Les valeurs « portées » sont lues dans les fichiers à cette même
tête. Les hash de provenance viennent de `git log -1` sur chaque fichier. Et
le seul chiffre que je reprends sans l'avoir mesuré est nommé comme tel à
chaque fois qu'il apparaît : le thermomètre de la coordination, et son
recompte de 822.
