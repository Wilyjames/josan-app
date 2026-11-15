# RENDU frise 4 — M6.PERF → M4 (rédigé 12:32Z)

Source : edge-prod-1216-1226.txt (extrait M6, 238 lignes, 12:17:56→12:24:55Z), après la prod présence ee547eee35 (12:12:04Z).
Mesure journal seule (pas de durée serveur, pas de corps POST).

**Réponse à gsyw : la chaîne n'a PAS disparu, elle a raccourci.**

| | frise 3 (11:46Z) | frise 4 (12:24Z) |
|---|---|---|
| chaîne ZL en série après chat_faden_bilanz | 25 en 11,9 s | **21 en 7,2 s** (12:24:32.3→39.5) |
| pas entre deux ZL | ~400-500 ms | ~400 ms (série stricte) |
| kv_zeilen_setzen | 14 | **2** (12:24:44, 12:24:55) |
| boucle présence | disparue | **toujours absente** |

1. **Chat :** 5 chat_faden_bilanz en rafale (12:24:30.4→32.0), puis 7 ZL et 14 ZL un par un (une coupure de 0,6 s sur un kv_tabellen_lesen), puis 6 kv_tabellen_lesen_versioniert. Le motif reste « un ZL par fil, en série ». Les ouvertures de 12:17:59, 12:18:24 et 12:20:26 n'ont qu'un bilanz : pas de chaîne, 5 ZL parallèles (≤15 ms), calme en 2,0 s et 2,3 s.
2. **Présence :** 2 setzen sur toute la fenêtre. Le gain est confirmé.
3. **Kasten :** aucune plan_woche_schreiben_zeile dans la fenêtre, donc pas de saisie à mesurer ici.
4. **Double démarrage à 12:24:19.8 / 12:24:25.4 (5,5 s d'écart)**, avec 3,4 s d'attente avant le 2ᵉ démarrage. Il survient 12 min après le deploy et après deux ouvertures simples (12:17, 12:18). Le journal ne dit pas pourquoi : ancien build en cache ou autre. C'est à surveiller pour la clé pwa:neuladen_nur_fremder_build.
5. L'ouverture de 12:24 compte 74 appels, calme à 19,0 s. Plus longue attente : 3,7 s KTL→ZL à 12:24:40.

Reste : la chaîne chat en série (~21 ZL / 7 s) est toujours le premier poste.
JSON : frise-1216-1226.json.
