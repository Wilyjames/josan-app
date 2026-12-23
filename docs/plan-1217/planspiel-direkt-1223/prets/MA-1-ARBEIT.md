PRÊT À RELIRE · lot 1 · `c4/ma-arbeit-1223` @ 7b837fe67ec66b5b511b50dc8149603c1953be26 · base 630a1ddafe2 (h96e) · aucune migration · aucune clé

**Ce qui se voit :** Heute, Plan et Team disent la même chose au Mitarbeiter. « Vor Ort » ne se redemande plus. « Kann nicht » laisse une trace. La pastille rouge du Plan dit quelle semaine attend. Une Schicht refusée ne compte plus. La nuit en cours « läuft ». Plus d'erreur 403 à l'ouverture. 13 défauts, liste et essais dans `inventaire/MA-1-ARBEIT.md`, images dans `inventaire/ma1/`.

**À relire en priorité (RECETTE) :** `src/modules/maHeute/tagesStand.js` (il lit les deux états de présence et n'en écrit aucun), `fgOffen` dans `maHeute/logic.js` (la question ne va plus au conducteur) et la règle BAUTAGEBUCH de `lib/refusVorab1218.js`. Aucun droit ni calcul de paie ne change ; aucune écriture au serveur n'est ajoutée. `App.jsx` n'est pas touché.

**Tests :**
- Banc neuf `src/__tests__/ma1-arbeit-1223` : 16 cas, verts à Berlin et en UTC. Sur l'ancien code, 13 sont rouges ; les 3 autres vérifient des fichiers neufs.
- 765 suites voisines à Berlin, pendant le travail (pas rejouées en bloc sur la tête finale). Rouges : 6 gardes que mes lignes cassaient et 1 texte cité, tous réglés ; 1 garde déjà rouge avant moi (lignes de SRV1 dans Team, déclarées) ; 2 délais de 20 s et 1 mesure (56 ms pour 50) sous charge. Rejoués, tous verts.
- Après la dernière correction : 46 suites de Heute et Plan, 418 verts.

**Pas joué :** la suite entière, un vrai téléphone, la vraie base, la réunion avec les autres branches du Mitarbeiter (CSS-TELEFON, MA-TELEFON, A2 touchent des écrans voisins).
**Retour :** revenir au commit d'avant.
