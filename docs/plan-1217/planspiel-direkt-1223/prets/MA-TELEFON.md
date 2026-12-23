# MA-TELEFON

**PAS PRÊT, nouveau sha attendu.** Ne pas poser 5c601213adc : des tests existants étaient rouges. Corrigé depuis sur `c4/app-ma-1223` ; le nouveau sha viendra ici quand les séries de tests en cours seront vertes et R11 corrigé. La suite de cette fiche décrit l'ancien état.

**Migration à poser avec l'app** : `20261223560000_ma_status_nachmelden_1223.sql` (retour : `_inverse.sql`). Elle ajoute une fonction qui reçoit « vor Ort / Feierabend » faits sans réseau, avec l'heure du geste, et une colonne. Sans elle, rien ne se perd : ces gestes restent dans le téléphone et attendent.

**Ce qui change pour le Mitarbeiter sans réseau**
- Ce qu'il saisit n'est plus refusé au retour du réseau, même sur un écran jamais ouvert avant.
- « Ich bin vor Ort » marche et dit qu'il attend. « Meine Anträge » et Tank disent « ⏳ wartet auf Netz » au lieu de « Eingereicht ».
- Tank montre ses Schichten au lieu de « Keine anstehende Schicht gefunden ».
- Le bandeau « Kein Netz » ne cache plus le titre, « Zurück », la cloche ni le haut des fenêtres.
- Un écran pas encore chargé dit « Keine Verbindung » au lieu de « Admin informieren ».

| Tests | Résultat |
|---|---|
| File hors réseau (120 fichiers), sur un état juste avant le dernier commit | 683 verts, 1 rouge corrigé depuis et rejoué vert, 5 sautés |
| Kraftstoff (204 fichiers), pareil | 1 968 verts, 1 rouge corrigé ; les 57 fichiers de la demande rejoués verts (598) |
| Tank et Material du MA, hors-réseau de l'app | 299 verts |
| Écrans à la demande (42 fichiers), sur 5c601213adc | 327 verts |
| App montée, 360 × 780, coupure du réseau, ancien et nouveau côte à côte | vu |
| **Pas joué** | suite entière ; 30 fichiers qui ouvrent un navigateur, en cours |

**À savoir avant de poser**
- `src/data/queryClient.js` change la règle de lecture pour toute l'app, pas seulement le Mitarbeiter : sans réseau, chaque écran essaie sa copie locale au lieu de rester vide.
- L'arrivée de « vor Ort » au serveur est prouvée dans la base de test, pas depuis l'app montée (le profil du banc n'a pas d'identifiant serveur).
- Le faux « Ein anderes Gerät war schneller » n'a été vu qu'une fois. La correction est logique, mais pas prouvée.
- Tests existants modifiés : `sw-ma-vorrat.test.js` (liste 20 → 22) et `ba10-ma-vorrat-vollstaendig.test.js` (cherche plus large).

**Images** : `docs/plan-1217/compte4/captures/ma-telefon-1223/` (à gauche avant, à droite après). **Défauts** : `inventaire/MA-TELEFON.md`.
