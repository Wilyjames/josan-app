# C4-ABNAHME-2 · Leitwerk rapide (K7) : **BON** (23.12., 23:45)

Moteur `c4/leitwerk-schnell-1223` @ **e6b1afb7ae1** avec page `c4/leitwerk-schnell-seite-1223` @ **3340febddb4**. Avant : 5160b8b537e avec page 42e4496d841. Même outil, même monde inventé (11 000 lignes de Verlauf), app montée. La réunion 79617f08f85 elle-même n'est pas rejouée.

| Banc | Demandes avant → après | dont Verlauf | dont réglages | Tout lu avant → après |
|---|---|---|---|---|
| Geschäftsführung 1440, sans attente réseau | 299 → 238 | 42 → 8 | 27 → 0 | 12,1 → 13,9 s |
| Quality Manager 1440, sans attente | 196 → 135 | 42 → 8 | 13 → 0 | 12,1 → 10,8 s |
| Einsatzleiter 390, 250 ms par réponse | 189 → 134 | 37 → 6 | 13 → 0 | 12,8 → 9,3 s |
| Statistiker 1440, 250 ms | 169 → 113 | 34 → 5 | 13 → 0 | 13,2 → 10,2 s |
| Fuhrpark 390, 250 ms | 164 → 121 | 34 → 5 | 13 → 0 | 16,6 → 15,3 s |

Une mesure par case : les demandes sont sûres, les secondes bougent d'un essai à l'autre. La ville apparaît au même moment qu'avant (5 à 11 s) ; c'est la fin de la lecture qui avance.
- **Nombres** : données de la page comparées une à une (Geschäftsführung, Quality Manager) et textes des cinq profils : rien ne change, sauf ce qui dépend du Verlauf et le dit (« erster Eintrag im Verlauf seit 09.12.2026 »). Les neuf moteurs, « Gelernt » et « Was kommt » compris (« eingetroffen » y est) : mêmes nombres.
- **Jour ancien, semaine ancienne, Einstellungen** : `nachlesen-live.mjs` vert à 1440 (Geschäftsführung) et à 390 (Geschäftsführung, Quality Manager avec la clé des profils).
- **Dernière visite il y a 30 jours** : « 1846 neue Ereignisse … 09.12. (dein letzter Besuch war davor) ».
- **Réseau coupé pour le Verlauf et les réglages** : la page dit « wird gelesen », jamais « rien » ; tout revient seul en 40 s au plus après le retour.

Non bloquant :
1. L'onglet « Neu 1846 » (avant : 3681) porte le nombre partiel sans « seit » ; l'explication est seulement plus bas et dans le Verlauf.
2. Pendant une panne longue, « wird gelesen » reste sans dire que la lecture ne passe pas (vu 50 s).
3. Déjà là avant ce lot : pendant la lecture, le Quality Manager voit « 0 von 0 Schichten sind sicher », « 0 von 0 heute ».

Non fait : production, vrai téléphone, 768.
