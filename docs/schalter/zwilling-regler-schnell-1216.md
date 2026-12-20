# zwilling:regler_schnell_1216

**Clé** : `read_from["zwilling:regler_schnell_1216"] = "an"` (AUS par défaut). FIX-SERVEUR (16.12.2026), audit 3, point A4 :
**les lectures du Regler et de l'autonomie font moins de travail**. Clé lue côté serveur seulement (migration
`20261216100200_zwilling_regler_schnell.sql`, fonction `zwilling_regler_schnell_an()`) → entrée dans `ETAT-CIBLE.json`.

**AUS** : `zwilling_netz_stufe` et `zwilling_autonomie_einheitlich` suivent le corps d'hier (20261213140000) mot pour mot.
Prouvé par `regler-schnell-1216-pglite.test.js` ① (mêmes réponses AUS/AN, ligne par ligne).

**AN** :

| Fonction | Ce qui change |
|---|---|
| `zwilling_netz_stufe` | requête statique (plan mis en cache) au lieu d'un `execute` dynamique à chaque appel |
| `zwilling_autonomie_einheitlich` | sous-requête `offset 0` : netz_stufe, réglage de la ligne et existence calculés UNE fois par ligne (hier : jusqu'à 3 appels de netz_stufe et 2 lectures de zwilling_autonomie par ligne) |

**Mesure** : en prod, avant (pg_stat_statements, lecture seule, 16.12) : regler_lesen 2 216 ms en moyenne (max 7 356),
autonomie_lesen 2 121 ms, einheitlich 4 524 ms ; timeouts 57014 à 2,2 s. Au banc PGlite avec les 143 clés de prod :
einheitlich 1 482 ms AUS → 577 ms AN. Le reste du temps de regler_lesen / autonomie_lesen (autonomie_stufe ×1 535,
matrice ≈ 1,2 s) n'est PAS couvert par cette clé : voir le rapport FIX-SERVEUR. Mesure interne en prod : « nicht gemessen »
(rôle lecture seule sans droit d'exécution, track_functions = none).

**Paie** : aucune table de paie lue.

**Rollback** : clé AUS. Serveur : `supabase/rollback/20261216100200_zwilling_regler_schnell_inverse.sql` (corps d'hier,
retrait de la fonction de clé).
