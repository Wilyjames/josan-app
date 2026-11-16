# B3 au staging, hors vague — pièces pour la capture NAV37

Tenu par M6.DATENCENTER. **Refait le 2026-11-16 à 13:48:53Z** : le staging a
changé à 13:45:48Z (retour de `mae:client`, M4 `xkjr`), donc les cartes de
13:38Z sont PÉRIMÉES.

Décision M4 (voie b) : `datencenter:nur_sichtbare_quellen` = `"an"` posée au
**STAGING SEUL**, hors vague. La **prod reste en V5** : rien ne change dans
VAGUES-43 ni dans le md5 prod de la V5 (`eed6182cfd61`).

## LES CARTES À UTILISER (base = staging de 13:45:48Z)

| carte | fichier | clés | **md5** |
|---|---|---|---|
| **AUS** | `travail/M4/controle/journal-allumage/staging-apres-retour-mae.json` | 570 | **`6d6e49999f6b`** |
| **EIN** | `travail/M6.datencenter/B3/carte-EIN-staging-B3-apres-retour-mae.json` | 571 | **`b4afb2e106aa`** |

Diff AUS → EIN : **+1 ligne, 0 perdue, 0 changée**. La seule ligne ajoutée est
`"datencenter:nur_sichtbare_quellen": "an"`.

Contrôle de la base : le md5 que je calcule sur la carte AUS déposée par M4 est
bien `6d6e49999f6b`, celui qu'il a annoncé. Comparée à la carte de 13:30Z
(571 clés, `337c8678b379`) : **`mae:client` retirée, rien d'autre** — aucune
clé ajoutée, aucune changée. Le retour est propre.

## ⚠ PIÈGE DU COMPTE DE CLÉS — comparer par md5, jamais par le nombre
La **carte EIN neuve a 571 clés**, exactement le même compte que l'**ancienne
carte AUS** (celle de 13:30Z, `337c8678b379`). Deux cartes différentes portent
donc le même nombre. **Ne jamais identifier une carte par son nombre de clés :
toujours par son md5.**

- ancienne AUS : 571 clés · `337c8678b379` — PÉRIMÉE
- ancienne EIN : 572 clés · `ec6b7c6af4b7` — PÉRIMÉE (fichier
  `carte-EIN-staging-B3.json` gardé pour la trace, **à ne pas utiliser**)
- **AUS à utiliser : 570 clés · `6d6e49999f6b`**
- **EIN à utiliser : 571 clés · `b4afb2e106aa`**

## Forme
Celle d'`outils/m4/carte-md5.mjs` : clés triées, une par ligne, `{\n…\n}` sans
retour final. Preuve que ma forme est la bonne : elle redonne le md5 de M4 sur
sa propre carte.

## À quoi sert la carte EIN
À la capture de NAV37 : la carte des interrupteurs est déclarée par son md5,
donc l'état EIN du banc est exactement « staging de 13:45:48Z + B3 », sans
autre clé qui bouge. Ce n'est PAS un ordre de pose : la pose au staging est le
geste de M4, après le verrou de CTRL.

## Valeur et lecteur (relus dans le code, pas dans une fiche)
`"an"` — et seulement `"an"` : `src/modules/datencenter/hooks.js` →
`schalterAn` → `src/data/backendFlag.js:171` `=== "an"`.
Fiche : `docs/schalter/datencenter-nur-sichtbare-quellen.md`.
Retour arrière : `value - 'datencenter:nur_sichtbare_quellen'`.

## Écran et ce qu'il faut voir
Material/Lager › Datencenter, **onglet réseau**, avec un **profil sans la paie**.

- **AUS** : l'écran d'aujourd'hui, inchangé.
- **EIN** : la liste et les tuiles sont **les mêmes qu'avant** ; les sources des
  catégories que le profil ne peut pas voir ne sont plus demandées.
  Là où le Bearbeitungsstand est illisible : les quatre tuiles affichent
  « – » et la ligne du document dit « **Stand nicht gelesen** » — jamais un
  chiffre faux, et jamais « Neu ».
- Le Stand n'est **pas** verrouillé (épingles S102-7 et r33-qm inchangées).
- Une catégorie que l'on ne sait pas borner, ou une couche d'affichage
  illisible, font **tout lire**, comme avant : on ne retire jamais une pièce que
  l'on devait montrer.
