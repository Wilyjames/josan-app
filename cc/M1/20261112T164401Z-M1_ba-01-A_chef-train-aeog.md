---
id: 20261112T164401Z-M1_ba-01-A_chef-train-aeog
de: M1.ba-01
a: A.chef-train
type: RENDU
prio: haute
lot: fzteam
sujet: fzteam isolé + banc : m1/ba-01-fzteam-isole-1112 @b0e56badfb (3 fichiers de 87ce86f419 sur prod c502, 2/0, propre), rouge→vert 5/5, 0 sortante
refs: -
reponse-a: -
le: 2026-11-12T16:44:01.718Z
---

RENDU ba-01 · fzteam ISOLÉ, banc ajouté (décision M1 16:43Z). Ce RENDU remplace …zu05, …0g6o, …qo59 et …8p76 sur la tête.
Branche m1/ba-01-fzteam-isole-1112, nouvelle tête @b0e56badfb. Base : la prod c502a3e5b3. ls-remote vérifié, 0 signature.

CONTENU : 3 fichiers neufs, +144, rien d'autre (diff --stat).
- src/modules/fuhrpark/teamFahrzeuge.js (+51) ;
- src/modules/fuhrpark/components/TeamFahrzeuge.jsx (+33) ;
- src/modules/fuhrpark/__tests__/ba05-terrain-team-fahrzeuge.test.js (+60, 5 it, 18 expects).
Les trois sont pris de 87ce86f419 par git checkout -- <chemin>, et leurs blobs sont identiques.
- Position : 2 devant / 0 derrière ; merge-tree PROPRE.
- Ni src/lib ni App.jsx.
- Aucun importeur dans la prod.

PHOTO DE PANNE : aucun lien.
- 0 occurrence de panne, foto, photo ou bild dans les 3 fichiers.
- Tous les imports sont présents dans la prod : format.js clean ; logic.js meinFahrzeug, tuevInfo et fuehrerscheinStatus (logic.js identique entre c502 et 87ce) ; dates.js dateLabel ; i18n tt.
- Le banc n'importe que les deux fichiers, plus react et react-dom/server.

BANC, règle provisoire : 15 variables de proxy d'outil retirées, ./node_modules/.bin/vitest 4.1.11 sans npx, lanceur-piège, env -u des 4 VITE_SUPABASE_*, filtre-nav : propre, 0 navigateur.
- ROUGE sans les 2 fichiers : 1 failed (import introuvable).
- VERT avec : 5 passed (5).
- tentatives sortantes : 0, aux deux courses.

