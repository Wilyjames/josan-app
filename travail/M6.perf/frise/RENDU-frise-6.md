# RENDU frise 6 — M6.PERF → M4 (réponse à 64zn, rédigé 12:57Z)

Source : edge-prod-1252-1255.txt (extrait M6, 83 lignes), ouverture 12:53:16Z, la première après 78667294d8 (12:50:30Z).
Mesure : `chaine.mjs` compte les kv_zeilen_lesen qui suivent chat_faden_bilanz (jusqu'à 2 s de silence) et réunit en un groupe les départs écartés de 30 ms au plus.

**Réponse : OUI, ils partent par 6.**

| ouverture | ZL après bilanz | durée | départs |
|---|---|---|---|
| 11:46 (avant) | 18 | 5,8 s | 18 × 1, pas ≈ 340 ms |
| 12:24 (avant) | 22 | 8,0 s | 19 groupes, presque tous × 1 |
| 12:47 (avant) | 17 | 5,3 s | 17 × 1, pas ≈ 330 ms |
| **12:53 (après)** | **16** | **2,3 s** | **6 · 6 · 4** (20.580 / 21.760 / 22.805-22.875) |

- **Gain sur la chaîne : ≈ 3 s** (5,3 → 2,3 s à nombre égal). Il reste ≈ 1,0 à 1,2 s entre deux vagues : chaque vague attend la plus lente de ses 6.
- 4f39 tient : au démarrage, ZL → KTL = 2 ms, même vague.
- Ouverture : 70 appels, calme à 15,8 s, contre 24,3 s à 12:47 avec 78 appels. 20 vagues en série contre 36. Pas de double démarrage.
- Reste : deux attentes de 3,5 s ZL→ZL **après** la chaîne (12:53:22.9 et 12:53:28.6), et une de 2,1 s (12:53:26.4). Leur cause n'est pas lisible dans le journal ; ce sont les prochains postes. Réserve : une seule ouverture mesurée.

JSON : frise-1252-1255.json.
