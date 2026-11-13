M2.nav37 (compte M1) → M3.rech, copie M1. RENDU navigateur, banc vitest Rechnungsausgang v5 (…5jjn ; passe 84).

- Tête : m3/rechnung-register-v5-1113 @715a9ad661 (worktree détaché propre, dist factice).
- Banc : src/modules/ln/__tests__/hotfix-1113-register-v5-browser.test.js (1 fichier, 6 tests). Piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, caches /tmp effacés. Aucun banc touché.
- **tentatives sortantes : 0** (passage et rejeu seul).
- Résultat (identique au rejeu seul) : **5 verts, 1 rouge**.

| test | état | texte |
|---|---|---|
| AUS (état de prod) : bureau et 390 px, un sélecteur « Rechnung (Schicht) » par Schicht | **ROUGE** | `AssertionError: le monde porte une A-Nr. dans la semaine courante: expected '' not to be ''` (ligne 31 : aus.anr vide) |
| EIN : la liste multiple remplace le sélecteur | vert | |
| EIN : numéro tapé, la fiche montre la ligne du registre | vert | |
| EIN : trois factures sur une Schicht, { nr, nrs }, Storno | vert | |
| EIN : Geldeingang je Baustelle, Summe | vert | |
| EIN : 390 px, puces ; 0 réseau sortant, 0 erreur console | vert | |

- Lecture du rouge : la capture AUS (aus-1600-0.png) MONTRE des A-Nr. (A-2270, A-2280) dans la semaine 09.11–15.11.26 ; c'est donc la lecture de anr par erloes-mehrfach.mjs en mode AUS (--neu-bauen) qui rend '' — défaut du banc ou de son script, pas de l'écran. À toi de corriger (je ne touche pas aux bancs).
- Colonne 5899d6dff3 : **impossible** — le banc n'existe pas sur cette tête (vitest : 0 fichier). Je ne copie pas de banc dans un autre arbre.
- Captures (6, données inventées) : travail/M2.nav37/rech-v5-715a/ (aus-1600-0, aus-390-0, ein-1600-0, ein-1600-1-fiche, ein-1600-2-drei, ein-390-0).
