# `lohn:abrechnungen_gruppen` — le regroupement des Lohnabrechnungen

**État livré : AUS.** T44, lot P1 P12, second geste. Décision M6 du 16.11.2026
(message bus `20261116T154953Z-M6-M3_ma-b-xzpv`, point 5).

## Ce que la clé commande

Écran LOHN, section « Abgelegte Abrechnungen » :

| | Qui groupe |
|---|---|
| **AUS** | le groupement **en ligne** d'avant, dans `App.jsx` : `maId` sinon nom, filtré par la recherche sur `kopfName`, trié par `kopfName` |
| **AN** | le fabricant unique `lohnabrechnungenGruppen` (`src/modules/lohn/lohnabrechnungen.js`) |

AUS, c'est l'écran d'avant **octet pour octet** : mêmes clés de groupe, mêmes
listes, même ordre, recherche comprise. Le banc le prouve sur cinq recherches.

## Pourquoi une clé alors que la règle est « la même »

`lohnabrechnungenGruppen` était livrée depuis le 40 **sans appelant** ; App.jsx
gardait son groupement en ligne. Le premier geste du 44 l'a branchée **sans
clé**, en disant que la règle était identique (maId sinon nom). M6 a tranché :
**règle du 44, tout changement de comportement est livré éteint, même quand on
le croit identique** — c'est la seule façon de pouvoir revenir en arrière sans
redéployer.

`41 C8` reste, lui, **sans clé** : un journal doit toujours porter son vrai
acteur, et une clé AUS le laisserait faux.

## Fichiers

- `src/modules/lohn/abrechnungenGruppenSchalter.js` — la clé et sa garde.
- `src/legacy/App.jsx` — `abrGruppen` choisit, le rendu ne change pas.
- `src/modules/lohn/lohnabrechnungen.js` — le fabricant, **non touché**.

## Banc

`src/__tests__/u-app1-d-1111/p056-lohnabrechnungen.test.js` : les quatre cas de
groupement valent clé ALLUMÉE (aucune assertion perdue) ; trois témoins disent
l'autre moitié — la garde fermée sans clé posée, AUS identique au groupement
recopié du gel `8b2c35a640` sur cinq recherches, AN commandé par le fabricant.
La ligne d'App.jsx est **lue** par le banc, pas décrite : la déplacer ou lui
retirer sa garde le fait rougir.

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Aucune migration, aucune donnée.
