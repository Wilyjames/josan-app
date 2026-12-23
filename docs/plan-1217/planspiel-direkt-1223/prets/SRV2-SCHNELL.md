# SRV2-SCHNELL : le serveur plus rapide, même réponse

**En une phrase : cinq migrations sans clé, réponses égales, rien de posé. Avec 8 personnes qui ouvrent l'app ensemble sur le banc, le pire appel passe de 6 064 à 776 ms. Le but « 95 % sous 300 ms » n'est pas encore atteint : 551 ms sous cette charge.**

Branche `c4/app-srv-schnell-1223` @ **ff2b07a6291**, base c8df5beecde (tête H96c). Aucun fichier de l'app, seulement `supabase/`, des bancs et des outils.
Mesures : PostgreSQL 17.6 local (la version de la production), monde inventé, clés de la production. **La production n'a pas été mesurée.**

## Les cinq migrations, à poser dans cet ordre
| Numéro | Ce qui change | À savoir pour la pose |
|---|---|---|
| 20261223620000 | La carte des clés (`app_config`, 87 Ko) n'est plus décompressée à chaque lecture d'une clé | Ferme `app_config` un instant et réécrit la ligne `read_from` avec la même valeur, vérifiée. Attend le verrou 5 s au plus, sinon rien n'est posé et on relance. À poser à une heure calme |
| 20261223621000 | La décision « qui lit quoi » (`app_state_lesbar` et 15 fonctions qu'elle appelle) garde son plan ; 4 petites fonctions de texte aussi | **Touche les droits de lecture et le temps réel** : même texte de décision, enveloppé. Aucun droit changé |
| 20261223622000 | `kv_zeilen_lesen` lit chaque ligne une fois au lieu de deux | Une fonction interne neuve, `kv_zeilen_wert_1223`, pour le serveur seul |
| 20261223623000 | `zwilling_fakten_melden` écrit tous les faits en une instruction | Si `zwilling:echo_still_1216` est éteinte : 2 signaux vides au lieu de deux par fait. Elle est allumée en production |
| 20261223624000 | Le journal et les profils du Zwilling gardent leur plan (11 fonctions) | rien |

- Chaque migration a son retour dans `supabase/rollback/…_inverse.sql`.
- Pas de clé : le retour est l'inverse. Si une fonction n'a pas le corps attendu, la migration avertit et la laisse telle quelle.
- **COORD2, avant la pose :** lancer `SRV2-SCHNELL-lecture.sql` (lecture seule) et me rendre le résultat. Il dit si les corps sont ceux attendus, les vraies tailles, et la part d'attente dans le temps vu par l'API.

## Avant et après (ms, médiane à chaud, une personne seule)
| Lecture | Avant | Après |
|---|---|---|
| `app_state`, 20 clés | 24 | 6 |
| `kv_tabellen_lesen`, 20 clés | 39 | 12 |
| `kv_zeilen_lesen`, 20 clés | 44 à 55 | 19 |
| `kv_zeilen_lesen`, documents | 202 | 119 |
| `zwilling_fakten_melden`, 150 faits | 264 | 30 |
| `planspiel_lese_sicht` | 843 | 139 |
| Journal, 1 000 lignes | 120 | 14 |
| Chat, sous les droits | 353 | 55 |
| `zwilling_regler_lesen` | 62 | 43 |
| `netz_eskalation_lesen` | 81 | 62 |

`zwilling_fakten_lesen` : 13,6 → 6,5, mais les deux bases n'avaient pas les mêmes faits ; à prendre comme un ordre de grandeur. L'égalité, elle, est prouvée au banc.

**Sous charge** (8 personnes, 10 connexions, 15 s) : 107 ouvertures au lieu de 35.
| | Médiane | 95 % | Pire |
|---|---|---|---|
| Tous les appels, avant | 352 | 2 188 | 6 064 |
| Tous les appels, après | 270 | 551 | 776 |
| `plan_wochen_lesen`, avant | 228 | 514 | 792 |
| `plan_wochen_lesen`, après | 184 | 280 | 346 |

`plan_wochen_lesen` lui-même n'est pas changé : il calcule en 7 à 25 ms, le reste est de l'attente. Une réécriture essayée n'était pas plus rapide, je l'ai jetée. EXPLAIN avant et après : `SRV2-SCHNELL-explain.txt`.

## Tests
- **Joués, verts :** mes cinq bancs PGlite (`src/__tests__/srv2-schnell-1223/`) : même réponse avant et après, et retour exact. Berlin et UTC pour `kv-zeilen` et `fakten` ; UTC seulement pour `carte`, `lesbar` et `verlauf`.
- **Voisins, UTC :** 111 fichiers, 1 740 tests, 1 715 verts, 17 sautés, 8 rouges, et un fichier qui ne se charge pas.
  - 4 rouges (`t12-etat-cible`) et ce fichier (`w4-reihenfolge-31-32`) : pareil sur la base.
  - 4 rouges venaient de moi : corrigés, rejoués, verts.
- **En cours :** 66 fichiers voisins à Berlin. Résultat ici ensuite.
- **Un banc existant changé :** `n5-serveur-1213/kv-zeilen-lesen-ordnung` ③. Il suppose que N5 est la dernière définition ; il pose maintenant d'abord mon retour 622. Il est dans la série en cours, pas encore vu vert.
- **Pas joués :** la suite entière, l'app montée, la préproduction.
- À la réunion : régénérer la liste des bancs PGlite (`docs/c3/garde-pglite-1219-bancs.txt`), cinq de plus.

## Reste
`netz_zwilling_verlauf` : environ 1 150 ms sur le banc, sans vrai gain de ces lots. Suite dans `inventaire/SRV2-SCHNELL.md`.
