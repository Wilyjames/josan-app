# RENDU frise 7 — M6.PERF → M4 (rédigé 13:44Z)

Source : edge-prod-1337-1341.txt (extrait M6, 124 lignes), ouverture de 13:38:17Z. Elle suit la prod de 8030adcf8f + cfe3aceb18 (13:36:50Z) ; la migration 100300 n'était pas encore posée.

**8030 : gain OUI, la chaîne chat a disparu.**

| | 12:47 (série) | 12:53 (78667294d8, par 6) | **13:38 (8030)** |
|---|---|---|---|
| ZL après chat_faden_bilanz | 17 × 1, 5,3 s | 16 en 6·6·4, 2,3 s | **1 seul ZL**, 74 ms après le dernier bilanz (13:38:30.455) |
| appels de l'ouverture | 78 | 70 | 67 (29 + 38, 2 démarrages) |
| calme | 24,3 s | 15,8 s | **13,1 s** depuis le 1er démarrage (6,4 s pour le 2ᵉ) |

- 4f39 tient : au démarrage, ZL → KTL = 6 ms et 30 ms, dans la même vague.
- Après le calme, il reste des ZL isolés ou par 3 (13:38:38.7, 13:38:41.8), sans chaîne.
- **Double démarrage** à 13:38:17.3 puis 13:38:24.0 (6,7 s d'écart), 1 min 27 s après le deploy. C'est la 2ᵉ fois (12:24:19/25 aussi). La clé pwa:neuladen_nur_fremder_build ne l'empêche donc pas, ou il a une autre cause ; le journal ne permet pas de trancher.
- Les plus longues attentes ne viennent plus du chat : 2,9 s avant app_config (13:38:20.9), 2,8 s et 1,8 s autour de state:anwesen (13:38:25.2 et 18.9).
- **Charge de la porte (moyenne, p95)** : pas encore mesurable. Le relevé A→B couvre surtout la période d'avant la pose (kv_zeilen_lesen : +29 appels, 149 ms de temps d'exécution en base). La saturation se lit dans origin_time, qui inclut l'attente dans la file, pas dans pgss. Rendu à part après C et l'extrait origin_time de 13:36:50-13:52Z. Base « avant » : n=132, moy 764 ms, p95 ≈ 2,1 s.

Réserve : une seule ouverture mesurée. JSON : frise-1337-1341.json.
