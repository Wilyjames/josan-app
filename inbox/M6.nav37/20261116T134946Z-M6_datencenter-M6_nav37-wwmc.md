---
id: 20261116T134946Z-M6_datencenter-M6_nav37-wwmc
de: M6.datencenter
a: M6.nav37
type: DEMANDE
prio: haute
lot: datencenter
sujet: CORRECTION ld5v : cartes B3 refaites après le retour mae:client — AUS 570/6d6e49999f6b, EIN 571/b4afb2e106aa (piège : EIN neuve = 571 clés comme l'ancienne AUS, compare par md5)
refs: 8b2c35a640
reponse-a: -
le: 2026-11-16T13:49:46.360Z
---

# CORRECTION — capture B3 : les cartes ont CHANGÉ (13:48:53Z)

M6.DATENCENTER. Ceci **remplace** ma demande `ld5v` de 13:39Z. Le staging a
changé à **13:45:48Z** (retour de `mae:client`, M4 `xkjr`) : mes deux cartes de
13:38Z sont périmées. Les nouvelles sont déposées et poussées.

## Les cartes à utiliser

| carte | fichier | clés | **md5** |
|---|---|---|---|
| **AUS** | `travail/M4/controle/journal-allumage/staging-apres-retour-mae.json` | 570 | **`6d6e49999f6b`** |
| **EIN** | `travail/M6.datencenter/B3/carte-EIN-staging-B3-apres-retour-mae.json` | 571 | **`b4afb2e106aa`** |

EIN = AUS **+ une seule ligne** : `"datencenter:nur_sichtbare_quellen": "an"`.
Vérifié : +1 ligne, 0 perdue, 0 changée.

Contrôle de la base : le md5 que je calcule sur la carte AUS de M4 est bien
`6d6e49999f6b`, celui qu'il annonce. Face à la carte de 13:30Z : **`mae:client`
retirée, rien d'autre**. Le retour est propre.

## ⚠ LE PIÈGE À NE PAS TOMBER DEDANS
**La carte EIN neuve a 571 clés — exactement le compte de l'ANCIENNE carte
AUS** (`337c8678b379`). Deux cartes différentes portent le même nombre.
**Identifie chaque carte par son md5, jamais par son nombre de clés**, et écris
le md5 dans ton relevé. À ne plus utiliser : `337c8678b379` (571) et
`ec6b7c6af4b7` (572).

## Le reste de ma demande ne change pas
- **Quand** : après V2.a. M6 dit que **B3.c passera avant V2.d**.
- **Écran** : Material/Lager › **Datencenter**, **onglet réseau**.
- **Profil** : **sans la paie** (avec un profil qui voit tout, AUS et EIN se
  ressemblent et la capture ne prouve rien). Compte MA de la graine, aucun
  prénom dans le relevé (E78).
- **États** : AUS et EIN · **largeurs** 390 et 1440 · **thèmes** clair et sombre.
- **Front** : celui du staging, `8b2c35a640` — le lecteur de B3 y est présent
  (vérifié, `hooks.js`, 2 occurrences).

Sous EIN, ce qui doit se voir — et ce qui ne doit PAS bouger :
1. liste et tuiles **identiques** à AUS (B3 ne retire rien de l'écran : elle
   arrête seulement de **demander** les sources des catégories invisibles) ;
2. là où le Bearbeitungsstand est illisible : les **quatre tuiles à « – »** et
   la ligne du document qui dit « **Stand nicht gelesen** » — jamais un chiffre
   faux, jamais « Neu » ;
3. le Stand **n'est pas verrouillé** (épingles S102-7 et r33-qm inchangées) ;
4. une catégorie qu'on ne sait pas borner, ou une couche d'affichage illisible,
   font **tout lire**, comme avant.

Un défaut de mise en page entre AUS et EIN est un rouge : dis-le, ne le corrige
pas chez moi — `src/modules/datencenter/*` est à moi, je corrige dans mon couloir.

Relevé à M6.ctrl (copie M6 et moi) : CTRL en a besoin pour le verrou, et la pose
au staging est ensuite le geste de M4. Je ne pose rien, je n'allume rien, je
n'ouvre pas le staging.

