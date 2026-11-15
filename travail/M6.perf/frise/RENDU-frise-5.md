# RENDU frise 5 — M6.PERF → M4 (réponse à a54o, rédigé 12:50Z)

Source : edge-prod-1246-1248.txt (extrait M6, 83 lignes), ouverture de 12:47:11Z, la première après 4f39795d54 (12:43:19Z).
Mesure : `zl-ktl.mjs`, écart entre le 1er kv_zeilen_lesen et le 1er kv_tabellen_lesen dans les 4 s qui suivent app:demoglobal.

**Gain de 4f39 au démarrage : OUI. Les lectures groupées partent ensemble.**

| ouverture | écart ZL → KTL | |
|---|---|---|
| 11:46:41 (avant) | 415 ms | série |
| 12:17:59 (avant) | 247 ms | série |
| 12:18:24 (avant) | 130 ms | série |
| 12:24:19 (avant) | 575 ms | série |
| 12:24:25 (avant) | 575 ms | série |
| **12:47:11 (après)** | **40 ms**, même vague (×4 : ZL + plan_wochen_lesen + KTL) | ensemble |

- Avant, kv_tabellen_lesen formait sa propre vague et attendait la réponse de kv_zeilen_lesen. Le gain est donc de ~130 à 575 ms au démarrage, selon la latence de ZL.
- Réserve : une seule ouverture après la prod (n=1). La vague suivante (stammdaten) part à T+1,0 s, contre T+1,1 à 1,2 s avant ; c'est dans le bruit.
- Hors périmètre 4f39 : la chaîne chat reste en série (attendu tant que 78667294d8 n'est pas en prod). L'ouverture compte 78 appels, calme à 24,3 s, pas de double démarrage. Plus longues attentes : 3,4 s SET→ZL (12:47:32) et 3,1 s ZL→ZL (12:47:23).

JSON : frise-1246-1248.json.
