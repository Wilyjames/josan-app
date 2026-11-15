# RENDU frise 13 — M6.PERF → M4 (rédigé 15:36Z)

Sources (extraits M6) : edge-prod-1529-1530.txt (72 lignes, ouverture 15:29:40Z, 1ʳᵉ après ec0440f349 et edcf72863f) ; porte-taille-1529-1530.txt. 0 appel auth.

## Démarrage utile plus lent : 10,5 s (frise 12 : 5,7 s)
| étape | frise 12 (14:50) | **frise 13 (15:29)** |
|---|---|---|
| 1ʳᵉ lecture des droits → app:demoglobal | 1,4 s | **4,2 s** |
| app:demoglobal → dernier bilanz + ZL | 4,3 s | 6,3 s |
| **démarrage utile** | **5,7 s** | **10,5 s** |
| appels / calme | 54 / 14,5 s | 64 / 29,9 s |

1. **Droits lus deux fois : rechte_katalog + role_permissions ×2 à 15:29:40.98, puis à nouveau à 15:29:44.90** (avec profiles), 3,9 s plus tard. Le démarrage (app:demoglobal) ne part qu'ensuite, à 45.22. Ce n'est pas nouveau : on voit déjà une double lecture à 14:30:37.9/38.7, mais à 0,8 s d'écart seulement. Sur les 15 ouvertures précédentes, l'écart droits → démarrage est de 0,1 à 1,4 s. Ici, les 3,9 s sans requête entre les deux lectures sont du temps d'appareil ou d'attente que le journal ne montre pas. Une seule ouverture : je ne peux pas l'attribuer à ec04/edcf.
2. Un trou de 1,9 s (15:29:46.5 → 48.4) entre les lectures de démarrage et la vague stammdaten. C'est le même motif que le montage de la coque décrit par M3.urgence (02fy).
3. Chat : 5 bilanz, puis 3 ZL (2 + 1). Pas de chaîne.
4. **Après le démarrage, un filet jusqu'à 15:30:15** : ZL par 2 ou 3 toutes les 3 à 4 s, et 4 kv_zeilen_setzen en 7 s (15:30:02.7, 04.6, 07.7, 09.2). La boucle de 98 n'est pas revenue. Ce rythme peut correspondre à une saisie ; le journal ne le dit pas.
5. Pas de double démarrage. 4f39 tient (ZL → KTL : 8 ms).

## Porte : stable
- kv_zeilen_lesen : n=21, moy 96 ms, p95 448 ms.
- kv_tabellen_lesen de démarrage (161 octets) : 559 ms. Cumul après 100300 : n=9, moy 522 ms. Pas de gain.

**À surveiller à la prochaine ouverture : la double lecture des droits avec 3,9 s d'écart.** Si elle revient, c'est le premier poste du démarrage.
