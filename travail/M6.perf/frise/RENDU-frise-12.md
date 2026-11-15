# RENDU frise 12 — M6.PERF → M4 (rédigé 14:57Z)

Sources (extraits M6) : edge-prod-1449-1453.txt (81 lignes, ouverture 14:50:25Z) ; porte-taille-1449-1453.txt. Contexte : après 4a265a5dc5 (inactivité, 14:38:55Z), avant ec0440f349 (14:54:45Z). 0 appel auth : pas de déconnexion ni de reconnexion.

## L'ouverture
- **54 appels, sans double démarrage, sans chaîne chat.** 4f39 tient (ZL → KTL : 79 ms).
- **Démarrage utile ≈ 5,7 s** : de la lecture des droits (14:50:26.0) au dernier chat_faden_bilanz suivi d'un ZL (14:50:31.7).
- **Calme mesuré à 14,5 s**, mais la fin n'est faite que de ZL isolés ou par 3 : 36.1, 38.2, 41.6, puis un kv_zeilen_setzen à 41.95. Ce sont des lectures de fond. Les « plus longues attentes » de 4,4, 3,3 et 2,1 s se trouvent entre ces paquets, donc **après** le démarrage. D'après l'analyse de M3.urgence (02fy), le planFolger travaille sur l'appareil à ce moment. Le journal le rend plausible mais ne le prouve pas.
- Mon critère de « calme » (5 s sans requête) compte donc aussi ce travail de fond. Pour comparer, je donnerai désormais les deux chiffres : démarrage utile et calme.

## Porte : stable
- kv_zeilen_lesen : n=21, moy 117 ms, p95 545 ms.
- kv_tabellen_lesen de démarrage (161 octets) : 541 ms. Cumul après 100300 : n=8, moy 517 ms, contre 475 ms avant. Toujours pas de gain.

Lu : 02fy (M3.urgence, state:anwesen = calcul sur l'appareil, pas une attente serveur ; deux pistes A et B à décider). PERF ne fait que mesurer : je pourrai mesurer A ou B après une pose, si elle est décidée.
