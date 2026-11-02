# LOT K2 · domaine `dokumentation` — 12 fautes, 3 portes, **aucun gabarit, et trois motifs différents**

Tête `6bf3955f3`. La carte de CET dit « aucune ancre — à lire à la source » pour les trois. Lu à la
source, et les trois ne se ressemblent pas : deux n'ont **aucun bouton dans l'app**, la troisième en a
un mais le geste ne porte pas de quoi l'atteindre. **Aucun gabarit de complaisance.**

## ① `dokumentationRepository.archivieren` — 7 fautes — **PORTE INTERNE, AUCUN APPELANT HORS DE SON PROPRE FICHIER**

Déclarée `src/modules/dokumentation/repository.js:1031`. **Ses quatre seuls appelants sont dans ce même
fichier** : `:1111` (depuis `monatArchivieren`), `:1138`, `:1142` et `:1220`. Pas un écran, pas un
composant, pas un bouton — relevé sur tout `src/` hors tests.

Ce n'est pas une ancre qui manque : **c'est une porte que l'interface n'offre pas**. Elle entre dans la
catégorie que CET a ouverte elle-même dans la répartition — « une porte peut n'avoir aucun bouton à
viser … celles-là reçoivent un MOTIF ÉCRIT au registre, pas un gabarit de complaisance » — et elle y
entre pour une raison plus nette que les trois qu'elle cite : ce n'est pas un EFFET à l'ouverture d'un
écran, **c'est une sous-routine de ses propres sœurs**.

> **Ce que l'écran joue à sa place** : `dokumentationRepository.erstellen` et `monatArchivieren`, qui
> l'appellent. Un geste qui veut mesurer `archivieren` à l'écran mesure en réalité l'une de ces deux-là.

## ② `dokumentationRepository.monatArchivieren` — 2 fautes — **CONSÉQUENCE AUTOMATIQUE DE LA CLÔTURE DU MOIS**

Un seul appelant dans toute l'app : `src/modules/abschluss/repository.js:291`, sous le commentaire de
la décision ⑤ du 12.09 — « au Monatsabschluss, le livre du mois de CHAQUE Abteilung se produit et
s'archive de lui-même ». Aucun bouton ne la nomme.

**ET ICI JE PEUX DIRE PLUS QUE « PAS DE BOUTON », parce que le geste qui la déclenche existe déjà et
qu'il est déjà jouable** : c'est la clôture du mois, et son gabarit est posé au catalogue —
`scripts/v10/lauf4/ecran/rezepte/rz-abschluss-schliessen.json`. La bonne mesure de cette porte n'est
pas un gabarit à elle : **c'est de lire son écriture APRÈS le geste de clôture**, par la trace, comme
la campagne mesure déjà les cascades.

## ③ `dokumentationRepository.archivMitBelegen` — 3 fautes — **UN CHEMIN EXISTE, LE GESTE NE PORTE PAS DE QUOI LE PRENDRE**

Celle-ci a un bouton : `DokumentationBereich.jsx:381-382`, libellé
`mitBelegen ? "Mit Belegen herunterladen (ZIP)" : "Als PDF herunterladen"`. Son chemin est connu, et il
compte **quatre préalables dont aucun n'est dans la carte** :

1. choisir l'**Abteilung** (JosanWahl sans ancre, `:261-265`, scopée par son label « Abteilung ») ;
2. choisir le **Zeitraum** et le **Datum** (`:267-271`) ;
3. **cocher « mit Belegen »** (`:292`) — sans quoi le bouton change de libellé ET de porte : il appelle
   `erzeugePremiumPdf` au lieu de `archivMitBelegen` (`:143-152`) ;
4. **cliquer d'abord « Inhalt anzeigen »** (`dokumentation.anzeigen`, `:334`) : `herunterladen` sort
   immédiatement si `freigegeben` est faux (`:139`), et `freigegeben` exige la prévisualisation lue à
   l'écran. **L'app le dit en toutes lettres dans la page** : « Zuerst „Inhalt anzeigen" ».

**C'est le même genre d'angle mort que le `<details>` fermé de `lehren`, et sous une autre forme** :
`dokumentation.anzeigen` est une ancre qui RÉSOUT, et elle n'est pas un but — **elle est un PÉAGE**
sur le chemin d'une autre.

**CE QUI BLOQUE, ET C'EST LA LOI DE L'ID ENTIER SOUS SA TROISIÈME FORME** : les cinq gestes portent
`{dok, anlagen, akteur, drole}`. `dok.titel` vaut « Materialwirtschaft — Woche KW49 2026 » — l'Abteilung
et la période y sont, **mais soudées en une seule chaîne**, alors que l'écran demande trois champs
séparés. Et `$eingabe.<chemin>` lit une valeur ENTIÈRE : le langage des pas ne découpe pas.

> **Le geste porte ce que la porte PRODUIT, pas ce que l'écran DEMANDE.**

**Remède, de la même famille que les 35 autres** : que ces cinq gestes portent `abteilungId`, `art` et
`datum` — les trois valeurs dont `dok.titel` est fabriqué, et exactement celles que
`DokumentationBereich` met dans `wahl()` (`:96`). Le gabarit se pose le jour même. Ces gestes viennent
de `kontrollen.mjs` : pas mon lot, je ne les touche pas.

## CE QUE CE DOMAINE AJOUTE AU COMPTE

12 fautes, **0 gabarit possible aujourd'hui**, et c'est la bonne réponse :
9 sur des portes **que l'interface n'offre pas**, 3 sur un geste à qui il manque trois champs.
Un gabarit posé sur l'une des trois aurait été une complaisance, et sur `archivieren` il aurait
prétendu jouer à l'écran une porte **qu'aucun écran n'appelle**.
