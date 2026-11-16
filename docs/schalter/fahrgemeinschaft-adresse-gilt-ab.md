# `fahrgemeinschaft:adresse_gilt_ab` — une adresse corrigée ne réécrit pas le passé

**Lot** T44 · 42 FZ-14 · branche `m3/t44-42-fz14-1116` · base `8b2c35a640`
**État livré** ÉTEINT — et même ALLUMÉE, la clé ne change rien tant qu'aucune
fiche ne porte d'histoire (cas ④ du banc).

## Ce qui est mesuré

`startpunktVon` (`logic.js` §5C) choisit le point de départ réel. Deux de ses
trois sources sont **datées** :

- l'Unterkunft : `maUnterkunftAm(unterkuenfte, id, datum)` — von/bis ;
- le départ manuel : « borné au jour concerné » ;
- le **domicile** : `const wohnort = (ma && ma.start) || "";` — le champ
  courant de la fiche, **sans aucune date d'effet**.

On corrige donc une adresse aujourd'hui, et toutes les courses passées —
l'analyse de la Fahrgemeinschaft, l'écart en km, l'économie annoncée — sont
recalculées avec une adresse où la personne n'habitait pas encore.

## Ce que fait la clé

| | la lecture du domicile |
|---|---|
| **AUS** | `ma.start`, le champ courant, quel que soit le jour — la ligne d'avant, mot pour mot. Aucun champ de plus n'est lu ni écrit. |
| **AN** | `ma.start` dès que le jour atteint `ma.startAbDatum` ; **avant**, la dernière entrée de `ma.startFrueher` dont la date d'effet est déjà passée. Une entrée sans date vaut depuis toujours. |

Sans `startAbDatum` dans la fiche, AN rend exactement ce que rend AUS : poser
la clé seule ne déplace rien. C'est la propriété qui rend l'allumage sûr.

## Aucune migration

`startAbDatum` et `startFrueher` vivent dans la **fiche** (blob des
Stammdaten), à côté de `start` : aucune colonne, aucun déclencheur, aucun SQL.
La forme est celle que **L04** a déjà posée pour les conditions du Bureau
(`konditionDatieren` : la valeur courante, sa date d'effet, et `frueher`).

## Où

- **neuf** `src/modules/fahrgemeinschaft/adresseGiltAb.js` — deux fonctions
  pures, aucun magasin lu ou écrit : `wohnadresseAm(ma, datum)` (lecture) et
  `adresseDatieren(ma, neueAdresse, abDatum)` (l'**objet de champs** à écrire,
  aucune écriture faite ici).
- `src/modules/fahrgemeinschaft/logic.js` — l'import, et la seule ligne
  `const wohnort = …`. Rien d'autre.

## L'écran : ce qui est posé, et ce qui ne l'est pas — à trancher par M6

Le lot est livré **côté lecture**, qui est celle que l'écran BUREAU consomme
(`fgAnalyse` → `FahrgemeinschaftBereich`, monté). Le côté **écriture** n'est
pas posé, et voici la mesure qui l'explique :

- il n'existe **aucun écran Bureau** qui corrige l'adresse de domicile. Le
  départ manuel du Bureau (`startManuell`) n'est alimenté par personne :
  `fgAnalyse` le reçoit toujours vide (`startManuell = {}`, aucun appelant
  dans tout le source) ;
- `MaFahrgemeinschaftPanel`, le panneau du salarié, **n'est pas monté**
  (`MQ_PROFIL=true`) — rien d'utile à y écrire, comme le dit l'ordre ;
- le **seul** écrivain vivant de l'adresse est le champ « Startpunkt /
  Adresse » du salarié, `App.jsx:21750` (`updMe({start:v})`), qui vit dans
  `MaAntraege` — un écran **monté**, mais côté salarié, pas côté Bureau.

L'ordre disait « côté BUREAU seulement ». Poser `adresseDatieren` à
`App.jsx:21750` est une ligne, remplacée et non insérée, et la fonction est
prête et prouvée (cas ⑤). **Je ne l'ai pas posée sans un mot de M6**, parce
que c'est l'écran du salarié. Un mot suffit à la poser.

## Le banc

`src/__tests__/t44-fz14/fz14-adresse-gilt-ab.test.js`, 6 cas, par
`startpunktVon` — la porte réelle, pas une recopie. Données inventées :
aucune adresse réelle, aucun nom réel.

**Rouge d'abord, pour la bonne raison** : sur la base `8b2c35a640` avec le
**seul** module d'interrupteur greffé, le cas ② tombe —
`expected 'Neue Gasse 2, …' to be 'Alte Gasse 1, …'` : la course passée
prenait la nouvelle adresse. Vert sur la branche : 6/6.

① AUS : toutes les courses prennent le champ courant, comme aujourd'hui.
② AN : la course passée garde l'ancienne adresse (la veille du jour d'effet comprise).
③ AN : du jour d'effet inclus, c'est la nouvelle.
④ AN **sans histoire** : rien ne change — la clé seule est inerte.
⑤ l'écriture datée : l'ancienne descend dans l'histoire, la même adresse n'en crée pas, une seconde correction s'empile dans l'ordre.
⑥ carte absente : AUS des deux côtés, lecture et écriture.

Voisinage vert : 83 fichiers, 751 cas (logique Fahrgemeinschaft, s048
startpunkt, scénario S47, tout `modules/notifications`).
