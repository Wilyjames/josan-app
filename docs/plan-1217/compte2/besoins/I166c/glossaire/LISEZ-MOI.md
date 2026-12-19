# I166c · glossaire §19.2 : « R, SI, SA » lu dans le Josan-Funktionskatalog — PROPOSITION du compte 2

`src/modules/v2/zeit/glossar.js` est d'auteur REPRISE (commits 9855818ce0, de2f44248a…) : ce n'est pas un fichier du compte 2. La
correction n'y touche donc pas. Elle est écrite en PATCH ici, à poser par le compte 1.

## Contenu de `0001-…patch` (base : `reprise/c2-besoins-i166c-1219` + le patch migration ; s'applique par `git am`)
- `src/modules/v2/ansicht/glossar/funktionen1219.js` : clé **`fix:v2_glossar_funktionen_1219`, AUS**.
  - AN : le terme « R, SI, SA » lit ses codes dans `src/lib/funktionen.js` (`FUNKTIONS_KATALOG`) et donne
    « … R: nicht im Funktionskatalog · SI = 100 · SA = 150 ». Le pointeur devient `src/lib/funktionen.js#FUNKTIONS_KATALOG`.
  - AUS : `GLOSSAR` est rendu tel quel, le même objet.
- `V2Glossar.jsx` (hôte non épinglé) : un import et `glossarDazu` passe `begriffe={glossarBegriffe1219()}`. Clé AUS = HTML identique à
  l'octet (banc).
- La fiche `docs/schalter/fix-v2-glossar-funktionen-1219.md`.
- Le banc `src/__tests__/c2-besoins-i166c-1219/glossar-funktionen-1219.test.jsx`.
- 2bis : version de la tête + 1 clé (68).
- `fichenIndex.json` et `schalterManifest.json`, régénérés par leurs scripts.

**À trancher par le compte 1** : « R » n'est pas dans le catalogue des fonctions. Deux voies : l'ajouter au catalogue, ou garder la
mention « nicht im Funktionskatalog », qui est dite et jamais inventée.

**Compatibilité avec `reprise/raccord-c1-i162-i158c-1219` @ ea2ea6ad5d** (`fix:v2_glossar_leer_1219`, qui attend la pose C1) :
`git merge-tree` fusionne `V2Glossar.jsx` sans conflit. `fichenIndex.json` est à régénérer par son script après la fusion. Le conflit
sur `REGISTRE-LIVRAISON.md` vient de la base du raccord, pas de ce patch.

## Bancs (patch appliqué, chaque fichier seul, UTC et Berlin)
| Banc | UTC | Berlin |
|---|---|---|
| `glossar-funktionen-1219` | 6/6 | 6/6 |
| `c2-cles-2bis-1219` | 152/152 | 152/152 |
| `glossar-a30` | 7/7 | 7/7 |
| `glossar-a30-chromium` | 4/4 | 4/4 |
| `audit-19-g` | 8/8 | 8/8 |
| `zeit` | 33/33 | 33/33 |
| `keine-paie` | 480/480 | 480/480 |
| `keine-paie-jsx-1219` | 86 + 4 expected fail | 86 + 4 expected fail |

`messung-schalter-manifest --pruefen` : « aktuell ».

Le banc `glossar-funktionen-1219` couvre :
- AUS = octet ;
- AN = valeur du catalogue ;
- catalogue illisible → « nicht im Funktionskatalog », aucun chiffre ;
- contre-épreuve : un catalogue avec « R » le dirait ;
- le pointeur existe ;
- le graphe d'import ne touche aucun fichier de paie.

Premier essai rejeté par `zeit.test` (« zeit » doit rester pur) : le module a été déplacé de `zeit/` vers `ansicht/glossar/`.
