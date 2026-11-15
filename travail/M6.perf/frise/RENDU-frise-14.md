# RENDU frise 14 — M6.PERF → M4 (rédigé 20:41Z)

Sources (extraits M6) : edge-prod-1727-1729.txt (125 lignes, auth comprise) ; porte-duree-1727-1730.txt. Ouverture à froid de 17:27Z, la 2ᵉ après koepfe (546b, prod 16:10:30Z). Téléphone Android.

## Reconnexion encore (règle des 25 min), comptée depuis le token
17:27:45.5 refresh_token → 45.9 logout local → **51.349 token password**.

| étape | 15:29 (frise 13) | **17:27 (frise 14)** |
|---|---|---|
| token → 1ʳᵉ requête du démarrage | 0,5 s | **3,4 s** (profiles à 51.84, puis rien jusqu'à 54.78) |
| démarrage → fin de la 1ʳᵉ vague | 6,3 s | 3,2 s (→ dokumente_ketten_der_ids 57.97) |
| **démarrage utile (depuis le token)** | **6,8 s** | **6,6 s** |

- **Nouveau poste : 2,9 s sans aucune requête entre profiles (17:27:51.84) et app:demoglobal (54.78).** À 15:29, le même passage prenait 0,3 s. Le journal ne dit pas ce qui occupe l'appareil pendant ce temps. Il peut s'agir du chargement du code après le déploiement de 546b (cache vidé), ou d'un calcul. Une seule ouverture : à confirmer à la prochaine.
- Une fois parti, le démarrage est plus rapide qu'à 15:29 (3,2 s contre 6,3 s), ce qui compense.
- Chat : un seul chat_faden_bilanz au démarrage (57.25), pas de chaîne. 4f39 tient (ZL → KTL : 35 ms).
- Calme 11,5 s après le démarrage, 45 appels. Les deux attentes suivantes (4,2 s et 3,8 s) arrivent après la 1ʳᵉ vague, en fond.

## koepfe
- dokumente_wahlkoepfe_lesen part dans la 1ʳᵉ vague (54.84), dokumente_ma_koepfe_lesen à 57.03. **La taille des réponses n'est pas mesurable** : l'edge ne donne ni taille ni durée de réponse, et la porte-durée ne couvre que kv. Pour mesurer le gain de koepfe, il faudrait l'origin_time et la taille de réponse de ces deux rpc (log_attributes, comme pour kv), avant et après 16:10:30Z.

## Porte : très basse
- kv_zeilen_lesen : n=20, **moy 53 ms, p95 82 ms**. C'est le plus bas de la journée.
- kv_tabellen_lesen de démarrage (161 octets) : **753 ms**, le maximum depuis 100300. Cumul n=10 : moy 545 ms, contre 475 ms avant 100300. Pas de gain. Cette lecture reste le plus gros appel unitaire du démarrage.
