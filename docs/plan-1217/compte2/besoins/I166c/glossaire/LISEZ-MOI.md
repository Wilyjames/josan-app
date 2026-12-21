# I166c · glossaire §19.2 : « R, SI, SA » lu dans le Josan-Funktionskatalog — PROPOSITION du compte 2

`src/modules/v2/zeit/glossar.js` est d'auteur REPRISE (commits 9855818ce0, de2f44248a…) : ce n'est pas un fichier du compte 2. La
correction n'y touche donc pas. Elle est écrite en PATCH ici, à poser par le compte 1.

## Ordre de pose
Après `migration/0001` et `migration/0002` (voir leur LISEZ-MOI), sur la base `reprise/c2-besoins-i166c-1219` @ 5fb7d86fa6 :
`git am glossaire/0001-*.patch glossaire/0002-*.patch`. `0002` applique la RÈGLE C1 07:44Z au banc :
- PAIE_NAME est testé avant tout stat ou lecture ;
- les imports sur plusieurs lignes, ou plusieurs par ligne, sont compris ;
- la copie de PAIE_NAME est vérifiée sur le texte de d2-alt-spuren.mjs.

## Contenu de `0001-…patch`
- `src/modules/v2/ansicht/glossar/funktionen1219.js` : clé **`fix:v2_glossar_funktionen_1219`, AUS**.
  - AN : le terme « R, SI, SA » lit ses codes dans `src/lib/funktionen.js` (`FUNKTIONS_KATALOG`) et donne
    « … R: nicht im Funktionskatalog · SI = 100 · SA = 150 ». Le pointeur devient `src/lib/funktionen.js#FUNKTIONS_KATALOG`.
  - AUS : `GLOSSAR` est rendu tel quel, le même objet.
- `V2Glossar.jsx` (hôte non épinglé) : un import et `glossarDazu` passe `begriffe={glossarBegriffe1219()}`. Clé AUS = HTML identique à
  l'octet (banc).
- La fiche `docs/schalter/fix-v2-glossar-funktionen-1219.md`.
- Le banc `src/__tests__/c2-besoins-i166c-1219/glossar-funktionen-1219.test.jsx`.
- 2bis : version de la base 5fb7d86fa6 + 1 clé (73).
- `fichenIndex.json` et `schalterManifest.json`, régénérés par leurs scripts.

**À trancher par le compte 1** : « R » n'est pas dans le catalogue des fonctions. Deux voies : l'ajouter au catalogue, ou garder la
mention « nicht im Funktionskatalog », qui est dite et jamais inventée.

**Compatibilité avec `reprise/raccord-c1-i162-i158c-1219` @ ea2ea6ad5d** (`fix:v2_glossar_leer_1219`, qui attend la pose C1) :
`git merge-tree` fusionne `V2Glossar.jsx` sans conflit. `fichenIndex.json` est à régénérer par son script après la fusion. Le conflit
sur `REGISTRE-LIVRAISON.md` vient de la base du raccord, pas de ce patch.

## Bancs (4 patchs appliqués, chaque fichier seul, UTC et Berlin, sous `strace -f` ; « paie » = fichiers de paie OUVERTS)
| Banc | UTC | Berlin |
|---|---|---|
| `glossar-funktionen-1219` | 7/7, paie 0 | 7/7, paie 0 |
| `c2-cles-2bis-1219` | 162/162, `[wache] 270 lectures, 0 paie` | 162/162, `[wache] 270 lectures, 0 paie` |
| `glossar-a30` | 7/7, paie 0 | 7/7, paie 0 |

**Bancs C1/REPRISE, verts mais LISANT LA PAIE**, signalés et non relancés :
| Banc | Fichiers de paie ouverts |
|---|---|
| `glossar-a30-chromium` | 40 |
| `zeit/audit-19-g` | 198 |
| `zeit/zeit` | 199 |

Chacun est vert en UTC et en Berlin. Ces lectures existent sans ce patch : elles viennent de leurs propres imports. À corriger par
leurs propriétaires selon la règle 07:44Z.

`messung-schalter-manifest --pruefen` : « aktuell ».

Le banc `glossar-funktionen-1219` couvre :
- AUS = octet ;
- AN = valeur du catalogue ;
- catalogue illisible → « nicht im Funktionskatalog », aucun chiffre ;
- contre-épreuve : un catalogue avec « R » le dirait ;
- le pointeur existe ;
- le graphe d'import ne touche aucun fichier de paie.

Premier essai rejeté par `zeit.test` (« zeit » doit rester pur) : le module a été déplacé de `zeit/` vers `ansicht/glossar/`.
