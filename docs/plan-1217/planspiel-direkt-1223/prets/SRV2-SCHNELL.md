# SRV2-SCHNELL : le serveur plus rapide, même réponse

**En une phrase : dix migrations sans clé, toutes prêtes, réponses égales, rien de posé. Avec 8 personnes qui ouvrent l'app ensemble sur le banc, le pire appel passe de 6 836 à 784 ms. Le but « 95 % sous 300 ms » n'est pas encore atteint : 430 ms sous cette charge.**

Branche `c4/app-srv-schnell-1223`, base c8df5beecde (tête H96c).
- **PRÊT, tout, à prendre @ `04ab531b4f7`.** Pour les lots 1 à 5 seuls : `72c7dfa52be`.
- Ordre de pose : 620000, 621000, 622000, 623000, 624000, 625000, 626000, 628000, 629000, 630000.
 Aucun fichier de l'app, seulement `supabase/`, des bancs et des outils.
Mesures : PostgreSQL 17.6 local (la version de la production), monde inventé, clés de la production. **La production n'a pas été mesurée.**

## Lots 1 à 5, à poser dans cet ordre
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
| `planspiel_lese_sicht`, 7 tables | 843 | 139 |
| Journal, 1 000 lignes | 120 | 14 |
| Chat, sous les droits | 353 | 55 |
| `zwilling_regler_lesen` | 62 | 43 |
| `netz_eskalation_lesen` | 81 | 62 |

`zwilling_fakten_lesen` : 13,6 → 6,5, mais les deux bases n'avaient pas les mêmes faits ; à prendre comme un ordre de grandeur. L'égalité, elle, est prouvée au banc.

**Sous charge, lots 1 à 5** (8 personnes, 10 connexions, 15 s) : 107 ouvertures au lieu de 35. Essai refait avec les dix migrations : voir plus bas.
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
- **Voisins, Berlin :** 66 fichiers, 1 110 tests, 1 033 verts, 67 sautés, 10 rouges, et 5 fichiers qui ne se chargent pas.
  - 7 rouges et 4 de ces fichiers : pareil sur la base (rejoués là, même message).
  - `tagesbericht/vertretung` : déjà rouge sur la base. C'est la liste des migrations, à compléter à la réunion avec les miennes.
  - 3 rouges venaient de moi : trois bancs jouent le retour de 20261218200000, qui refuse tant que 623000 est posée par-dessus. Ils jouent maintenant mon retour d'abord. Verts (7, 16 et 7 tests).
- **Quatre bancs existants changés**, chacun joue d'abord mon retour ; aucune vérification retirée : `n5-serveur-1213/kv-zeilen-lesen-ordnung` (vert, 5 sur 5), `n3-q2-1213/7-ereignis-start`, `material-objekt-1213`, `ueberwachung-r8`.
- **Pas joués :** la suite entière, l'app montée, la préproduction.
- À la réunion : régénérer la liste des bancs PGlite (`docs/c3/garde-pglite-1219-bancs.txt`), cinq de plus.

## Lots 6 à 8
| Numéro | Ce qui change | Avant → après (ms, médiane) |
|---|---|---|
| 20261223625000 | La mémoire des verdicts de protection tient en 256 cases au lieu d'un réglage par sujet. **Le verdict lui-même (paie, argent) n'est pas touché** | `netz_zwilling_verlauf` : 987 → 662 (avec 626000) |
| 20261223626000 | Six petites fonctions du pilote gardent leur plan | `netz_automatik_heute` : 151 → 87 |
| 20261223628000 | Les profils d'un dossier : chaque dossier calculé une fois au lieu de deux. **La règle « qui voit une étape Lohn » est reprise mot pour mot** | `netz_dossier_profil_lesen`, 265 dossiers inventés : 1 407 → 347 |
| 20261223629000 | Les rôles d'un compte lus une fois par question, dans `planspiel_fassung_platz` seule (signalé par Z5-SERVER). Aucun droit changé | `planspiel_fassung_platz` : 330 → 2,5 |
| 20261223630000 | La liste des tâches est décodée une fois par requête, au lieu d'une fois par Ablauf (53) | `zwilling_regler_lesen` : 216 → 43 |

- Égalité au banc, Berlin et UTC : verdicts sur les Abläufe du catalogue, y compris quand la même instruction change une classe, un modèle, le réglage ou la carte des clés ; dossiers étranges compris. En plus, 3 578 verdicts égaux sur PostgreSQL 17.6.
- **Ordre des retours, important :** le retour de 625000 AVANT celui de 20261222125200. Dans l'autre ordre, le verdict de protection tombe en erreur.
- 627000 n'existe pas : essai abandonné. Il retirait un réglage de sécurité que des bancs exigent.

**Tests des lots 6 à 8**
- Voisins à Berlin : une série de 88 fichiers (951 tests, 27 rouges), puis 50 fichiers (687 tests, 6 rouges). Comparé à la base : deux rouges venaient de moi, corrigés et verts. Les autres rouges et fichiers qui ne se chargent pas sont aussi en échec sur la base.
- 630000 : 18 fichiers voisins (147 tests, 105 verts, 38 sautés, 4 rouges) ; les rouges sont pareils sur la base.
- Un cinquième banc existant changé : `netz-schutz-wort-1222` ⑥ joue d'abord mon retour (vert, 7 sur 7).
- Pas joués : la suite entière, l'app montée, la préproduction.

**Essai de charge refait avec les dix migrations** (8 personnes, 20 s ; monde plus lourd qu'au premier essai, 265 dossiers ajoutés) : 164 ouvertures au lieu de 50.
| Tous les appels | Médiane | 95 % | Pire |
|---|---|---|---|
| Avant | 390 | 2 114 | 6 836 |
| Après | 215 | 430 | 784 |

Sous 300 ms à 95 % : `plan_wochen_lesen` (4 semaines) 219, `kv_tabellen_lesen` 249, `kv_zeilen_lesen` 251, `app_state` 299. Encore au-dessus : chat 504, documents 489, journal 471, `zwilling_autonomie_lesen` 433.

## Reste
`netz_zwilling_verlauf` reste le plus lent (662 ms au banc, une personne seule). Suite dans `inventaire/SRV2-SCHNELL.md`.
