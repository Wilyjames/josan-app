# Z4-APP-START — le calcul au démarrage de l'app (23.12.2026)

Branche `c4/app-start-rechnen-1223`, base 3ad4ba9ac80. **PAS PRÊT, en cours.**

## Pour COORD2 : ce que je prends, ce que je laisse
- **Je prends** : dans App.jsx, le calcul `lohnIstAbweichung` (l'app déplie toutes les semaines pour une ligne du menu), et la recherche `mitFicheEintrag` (une lecture de toute la carte des confirmations par personne et par jour).
- **Je ne touche pas** : lecture du serveur, SQL, mémoire et vagues du Planspiel, « Lage d'abord » (P1), feuille de style critique (P4), `chunk-plan`.

## Mesuré avant (téléphone 360, processeur ×4, semaine inventée, 26 semaines, Geschäftsführung)
- `/lage` prête en 4,4 à 4,9 s ; plus long bloc 1,2 à 1,4 s (2,6 s une fois) ; 11 à 14 blocs de plus de 200 ms.
- Une semaine est dépliée 97 fois, `mitFicheEintrag` est appelée 5 257 fois, `namensSchluessel` 54 797 fois.
- Le plus long bloc = `lohnIstAbweichung` (≈ 860 ms sur 1 219).
