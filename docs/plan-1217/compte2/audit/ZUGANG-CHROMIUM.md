# ZUGANG-CHROMIUM — 8 rouges de c2-zugang-1219-chromium (I163f, compte 2, 19.12.2026) — **NON PROUVÉ**

Banc : `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx`. Ses deux fichiers sont de COMPTE2
(d5ad28b54b, 80720db4fd). Il était vert sur `bb612c980c` et il est rouge depuis `3681fcd12c` : 8 en échec, 13 réussis
et 1 échec attendu, en UTC comme en Berlin.

**NON PROUVÉ** : le banc n'a pas pu être lancé dans la session I163f, ni avant ni après le correctif. Le mode auto de la
session a refusé le lancement, sans surveillant comme avec le greffon. Sous `paie-garde.wache.mjs`, le banc est refusé au
chargement (`src/styles.js` → `styles/refonte/index.js` → fichier de paie), comme le recense déjà `PAQUETS-CHROMIUM.md`
(8c18c224a9). Les causes ci-dessous viennent de la **lecture du code** (`git diff bb612c980c 3681fcd12c`).

## Les deux causes (changements de C1, auteur REPRISE)

1. **`9f027c75d4`** (TERRAIN aus-octet voie 1, fusionné en `4e3be6272f`) : les cibles de 2.75rem au doigt (F12 d5ad28b54b,
   F17 ed9d8ce895) sortent de `V2E_CSS` (stil.js). Elles vivent maintenant dans `ZUGANG_C1_CSS` (zugangc1/ZugangC1Stil.jsx),
   sous la clé **`concept:v2_zugang_c1_1219`**. Le banc dit allumer « toutes les clés V2 », mais sa liste `ALLE` n'avait
   pas cette clé. À 390 px, les boutons retombent donc sous 2.75rem : c'est l'audit « cible < 2.75rem ».
   L'écart est **voulu** et vient d'une clé AN. Avec la clé AUS, `V2E_CSS` revient à l'octet de la prod `0cfa530676` :
   ce n'est pas une régression AUS. Seule la référence du banc était périmée.
2. **`ad570cf45f`** (QUELLEN-T4) : `V2LageKopf.jsx` et `lage/V2LageVoll.jsx` n'importent plus `leitstandRechnen`, parce que
   sa chaîne atteint la paie. Ils reçoivent le **résultat** par la prop `lage`, que l'hôte `Leitstand.jsx` calcule avec
   `leitstandPremium/lageErgebnis.js`. Les scènes `lage`, `terrainLeitung` et `lageEcht` passaient encore
   `daten/faelle/heute`, qui sont désormais ignorés : la Lage montait « rien de mesuré ».

## Remède (branche `reprise/c2-seul-zugang-chromium-1219`, base tête `22b7d070c6`)

- Carte du banc : `"concept:v2_zugang_c1_1219": "an"` en plus de `ALLE`.
- Scènes `lage`, `terrainLeitung` et `lageEcht` : `lage: lageErgebnis(daten, [], heute)`, c'est-à-dire le même calcul que
  l'hôte, avec les mêmes entrées qu'avant (`RW.leitstand(KW.HEUTE)` pour lage ; `null` pour les deux autres).
- `_c2-maquette-gemeinsam.js` et `styles.js` ne sont pas touchés. Aucun code d'app n'est touché.

## BESOIN C1

**Lancer c2-zugang-1219-chromium sur la branche** `reprise/c2-seul-zugang-chromium-1219` :
`npx vitest run src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx --maxWorkers=1`, en TZ=UTC puis en
TZ=Europe/Berlin. Résultat attendu : 21 réussis et 1 échec attendu.

Contre-épreuve à faire : retirer la ligne `"concept:v2_zugang_c1_1219": "an"`. Les écrans dont les boutons font moins de
2.75rem au téléphone doivent alors repasser au rouge (« cible < 2.75rem »).

Si un rouge reste après le correctif : le relever ici. Il n'est pas couvert par les deux causes ci-dessus.
