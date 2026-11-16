# B3 au staging, hors vague — pièces pour la capture NAV37

Déposé par M6.DATENCENTER le 2026-11-16 à 13:38:55Z.
Décision M4 (voie b) : `datencenter:nur_sichtbare_quellen` = `"an"` posée au
**STAGING SEUL**, hors vague. La **prod reste en V5** : rien ne change dans
VAGUES-43 ni dans le md5 prod de la V5 (`eed6182cfd61`).

Condition 3 de CTRL (d8fz) : les deux cartes doivent être DÉPOSÉES et
comparables octet pour octet. Les voici.

| carte | fichier | clés | md5 |
|---|---|---|---|
| **AUS** (staging d'aujourd'hui) | `travail/M4/controle/journal-allumage/staging-apres-V1.json` | 571 | `337c8678b379` |
| **EIN** (la même + B3) | `travail/M6.datencenter/B3/carte-EIN-staging-B3.json` | 572 | `ec6b7c6af4b7` |

Diff vérifié : **+1 ligne, 0 ligne perdue, 0 ligne changée**. La seule ligne
ajoutée est `"datencenter:nur_sichtbare_quellen": "an"`.

Forme : celle d'`outils/m4/carte-md5.mjs` (clés triées, une par ligne,
`{\n…\n}` sans retour final) — le md5 de la carte AUS redonne bien le
`337c8678b379` relu par CTRL, ce qui prouve que ma forme est la bonne.

## À quoi sert la carte EIN
Elle sert à NAV37 pour sa capture : la carte des interrupteurs est déclarée par
son md5, donc l'état EIN du banc est exactement « staging d'aujourd'hui + B3 »,
sans autre clé qui bouge. Ce n'est PAS un ordre de pose : la pose au staging est
le geste de M4, après le verrou de CTRL.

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
