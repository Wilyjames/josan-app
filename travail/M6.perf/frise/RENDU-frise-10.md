# RENDU frise 10 — M6.PERF → M4 (rédigé 14:23Z)

Sources (extraits M6) : edge-prod-1417-1419.txt (43 lignes, 14:18:05→14:18:20Z) ; porte-duree-1417-1419.txt (origin_time).

## Ce n'est PAS une ouverture à froid
- Pas d'app:demoglobal, pas de profiles/role_permissions au démarrage, pas de chat_faden_bilanz. Il s'agit d'un retour sur l'app déjà ouverte : reprise après mise en veille, ou navigation.
- On ne peut donc pas la comparer aux frises 1 à 9. Activité : 43 appels en 15 s, en petites vagues, sans chaîne.

## Porte — toujours basse
- kv_zeilen_lesen : n=12, **moy 82 ms, p95 207 ms**. Cumul depuis 100300 (13:45:56→14:19) : n=41, **moy 134 ms, p95 427 ms**, contre 764 et 2119 ms avant 8030.
- kv_tabellen_lesen_versioniert : n=5, moy 102 ms.

## 100300 seul — toujours pas tranché
| kv_tabellen_lesen après 100300 | contexte | durée |
|---|---|---|
| 13:50:55 | démarrage (frise 8) | 495 ms |
| 14:00:27 | démarrage (frise 9) | 490 ms |
| 14:18:20 | reprise (frise 10) | 66 ms |

Le 66 ms vient d'un autre contexte : en reprise, la lecture porte très probablement sur moins de clés (le corps POST n'est pas visible). Il ne se compare pas aux lectures de démarrage. **Au démarrage, kv_tabellen_lesen coûte toujours environ 0,5 s après 100300**, contre 339 ms en moyenne (n=3) avant. Le gain annoncé n'est pas visible. Pour trancher, il faudrait le nombre de clés de chaque appel (request.headers.content_length dans origin_time). Je le demande à M6.
