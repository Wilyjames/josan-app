# ABW-MATERIAL-LAGERABGLEICH-GMSR-CROSS-BAUSTELLE-01

**Candidat** de la ligne Material (créneau 03 h 53, commit `9e400aad8`,
branche `sim5/kap-14-material`), reproduit par elle sur deux connexions
fraîches. Routé au lot C le 23.10 par la coordination : « mesure d'abord ; si
c'est confirmé, rouge d'abord, puis correction en 1:1 ».

**Verdict : CONFIRMÉ, et la cause n'est pas dans le Lager.**

## 1. Ce qui était vu

> La ligne GMSR (article partagé D+E) ne liste QUE Musterstadt D
> (FEHLT 5 STÜCK) ; la position Mi/GMSR/2 de Musterstadt E n'apparaît NULLE
> PART — ni la ligne, ni « nicht im Lagerbestand », ni « vereinheitlichen ».
> FA Normal (A+B), lui, s'agrège correctement.

## 2. La mesure, faite dans le code et non à l'écran

Je n'ai ni navigateur ni compte : j'ai rejoué le semis du créneau en données —
**un bloc**, un titre **par jour**, D lundi-mardi et E mercredi-jeudi, avec les
quatre positions réellement posées (D : Mo GMSR 3, Di GMSR 5 ; E : Mi GMSR 2,
Do SH2 Scheibe 4) — à travers la chaîne complète
`materialVerlauf` → `lagerPositionen` → `lagerVerteilen` → `lagerUebersicht`.

Sortie, avant correction :

```
— materialVerlauf
    2026-10-22 SH2 Scheibe  menge 4 → baustelle: "Musterstadt D"
    2026-10-21 GMSR         menge 2 → baustelle: "Musterstadt D"
    2026-10-20 GMSR         menge 5 → baustelle: "Musterstadt D"
    2026-10-19 GMSR         menge 3 → baustelle: "Musterstadt D"
— lagerUebersicht
    GMSR         fehlt 5 | Baustellen: Musterstadt D (5)
    SH2 Scheibe  fehlt 4 | Baustellen: Musterstadt D (4)
    ohneArtikel : 0
```

C'est **l'écran de la ligne de mesure, mot pour mot et chiffre pour chiffre** :
GMSR FEHLT 5 avec la seule Musterstadt D, SH2 Scheibe FEHLT 4, et
`ohneArtikel: 0` — donc rien dans « nicht im Lagerbestand », exactement comme
elle l'a noté. Musterstadt E n'existe nulle part.

## 3. La cause : une ligne, et elle est dans le Verlauf

`src/modules/material/logic.js:317`, dans `materialVerlauf` :

```js
const title = (b.titles || []).find(Boolean) || ("Baustelle " + (bi + 1));
```

Le titre est pris **une fois par bloc**, et c'est le **premier titre non vide**.
Or `titles` est **un titre PAR JOUR** : `emptyBlock()` le crée en
`Array(7).fill("")` (`src/lib/woche.js:654`), le plan le remplit par jour, et
l'idiome de la maison lit **celui du jour d'abord** :

```js
// src/lib/woche.js:819
baustelle:((b.titles&&(b.titles[d]||b.titles.find(Boolean)))||"—"),
```

Un bloc qui porte Musterstadt D lundi-mardi et Musterstadt E mercredi-jeudi
voyait donc **tout son matériel compté sur Musterstadt D**. Le Lager, lui,
groupe parfaitement par `(article, Baustelle)`
(`lagerBedarf.js:60`, `k = a:<id>|<baustelle>`) : il n'a jamais reçu la ligne de
Musterstadt E. **Rien n'était à corriger dans le Lager-Abgleich.**

Et c'est bien pour cela que **FA Normal (A+B) s'agrégeait** : A et B vivent dans
**deux blocs** distincts, chacun avec son titre — le défaut ne se voit qu'à
l'intérieur d'un bloc partagé entre deux chantiers.

## 4. Pourquoi personne ne pouvait le voir

La règle « Vorhaltung » garde **le plus gros jour**, pas la somme (en-tête de
`lagerBedarf.js` : « la Vorhaltung est le plus gros jour »). Les positions de D
(3 et 5) **plus** la ligne volée de E (2) font toujours `max(3, 5, 2) = 5`.

L'écran affichait donc **le même « FEHLT 5 STÜCK »** qu'avec les seules
positions de D : aucun total faux, aucune incohérence, aucune alerte. Une
Baustelle entière disparaissait **en silence**. Si la règle avait été la somme,
le chiffre aurait crié depuis le premier jour.

## 5. L'écart est plus large que son nom

La position **Do / SH2 Scheibe / 4 de Musterstadt E** était elle aussi comptée
sur Musterstadt D. Sa ligne existait bien (FEHLT 4), donc rien ne sautait aux
yeux — **avec le mauvais chantier écrit à côté**. La ligne de mesure ne pouvait
pas le voir : elle cherchait une position manquante, pas une position déplacée.

Et la portée dépasse le Lager : `materialVerlauf` est lu par la mosaïque, la
tuile du cockpit, la sortie prévue, la liste des jours annulés et l'alerte de
pénurie (son propre en-tête les énumère, l.306-313). Tous attribuaient le
matériel d'un bloc partagé au premier chantier du bloc.

## 6. Rouge d'abord

`src/modules/material/__tests__/sim5-abw-material-lagerabgleich-gmsr-cross-baustelle.test.js`,
8 clauses — **5 rouges** avant correction, 3 vertes dès le départ (elles tiennent
ce qui ne doit PAS changer) :

| clause | avant |
|---|---|
| ① chaque ligne porte la Baustelle **de son jour** | ROUGE |
| ② la ligne GMSR agrège les deux Baustellen | ROUGE |
| ③ chaque Baustelle porte son besoin (5 et 2) | ROUGE |
| ④ le total de la ligne : 5 avant, **7** après | ROUGE |
| ⑤ la position de jeudi est sur E, pas sur D | ROUGE |
| ⑥ rien ne tombe dans « nicht im Lagerbestand » | verte |
| ⑦ un bloc à un seul titre ne change pas de sens | verte |
| ⑧ un bloc sans titre garde « Baustelle 1 » | verte |

⑦ et ⑧ gardent les deux secours : `setTitle` pose légitimement le nom dans
`titles[0]` quand aucun jour n'est planifié (`woche.js:701-702`), et un bloc sans
titre garde son nom de rang.

## 7. La correction, en 1:1

`src/modules/material/logic.js` — **2895 lignes avant, 2895 après**, trois lignes
**remplacées** (317, 322, 324), **aucune insérée**. Le fichier porte **57 lignes
citées** par l'arbre, dont `313` et `346` qui encadrent `materialVerlauf` : une
insertion les aurait toutes périmées.

- `317` : le titre devient un lecteur **par jour**, avec les deux secours dans
  l'ordre de la maison —
  `clean((b.titles || [])[d]) || (b.titles || []).find(Boolean) || ("Baustelle " + (bi + 1))` ;
- `322` : `materialPlanStatus(m, titel(dtag), …)` — le statut et le standort se
  dérivent du chantier **du jour** ;
- `324` : `baustelle: titel(dtag)`.

Aucune autorité neuve : `titel` est l'idiome de `woche.js:819`, lu là où il vit.

## 8. Rejeu

- le banc neuf : **8/8** ;
- le module `material` complet **plus** les 13 bancs qui nomment
  `materialVerlauf` : **92 fichiers, 1227 tests, 0 rouge** ;
- les **652** bancs qui parlent de matériel : **650 passés, 1 sauté,
  11 949 tests verts** — et **un rouge que je ne masque pas et qui n'est pas le
  mien** : `agenten-11-09-rezepte-dokumentation`, clause X05 d'O4, qui exige
  `dateien["000_Inhaltsverzeichnis.pdf"] = …` dans
  `src/modules/dokumentation/repository.js` alors qu'il écrit désormais
  `dateien[archivName("Inhaltsverzeichnis.pdf", 0, gesehen)]`. Antériorité
  **prouvée** le même jour (identique avec mes fichiers remisés) ; le module est
  à O4, je n'y touche pas ;
- **Gate Sweep : 4267 vert, rot 0, ohne 3257** — inchangé.

## 9. Périmètre — je le nomme plutôt que de le taire

`src/modules/material` est à **O6** (PERIMETRES-SIM5.md §« Les sept
corrections »). La mesure et la correction m'ont été demandées par la
coordination après mon créneau de relecture ; je n'ai touché que la ligne de la
cause et je n'ai rien ajouté au module. Si O6 préfère reprendre le geste, il se
reporte en trois lignes.
