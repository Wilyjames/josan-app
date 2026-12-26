# Listes d'essais du 68 et du 69 (LOTS-RESTES, 26.12., 17:30)
| Train | Tête | Contre | Fichiers | Par tranche |
|---|---|---|---|---|
| 68 | af7aa2909ed (= 2a14fc1c5e7 + 331219de796) | 67b 71857c31c37 | 388 | `serie68/t68.1` à `.3` : 129 ou 130 |
| 69 | bc5d7fe890b | 68 af7aa2909ed | 4 796 | `serie69/t69.1` à `.3` : 1 598 ou 1 599 |

Le 69 est large parce qu'il change `src/lib/storage.js`, que 3 135 essais chargent. La page de la ville (`abnahme/`) n'est pas dans ces listes, les bancs PGlite et serveur non plus.
Attention : bc5d7fe890b ne contient pas af7aa2909ed. Si le 68 est réuni dans le 69, refaire la liste.
Façon de choisir, corrigée le 26.12. : `python3 wahl.py <ancien> <nouveau> <sortie> 3` dans l'arbre du nouveau. App.jsx changé = tout essai qui le lit ; une aide d'essai changée = tout essai qui la charge.
Jouer : `TZ=Europe/Berlin node node_modules/vitest/vitest.mjs run --project baenke --maxWorkers=3 --testTimeout=90000 --reporter=json --outputFile=r.json $(cat t69.1)`, rien de lourd à côté. Compter les fichiers livrés ; rejouer chaque rouge seul.
