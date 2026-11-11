# Inventaire zéro — shard 11/16 (M2.inv-s11)

Têtes jouées (worktrees propres, node_modules = celui du dépôt (lockfile identique), `npx vite build` refait, TZ=Europe/Berlin) :
- tête 32b : a/train-32b-assemblage-1111 @40765e9346 — `vitest run --shard=11/16` : 424 fichiers, 4097 tests ; **2 fichiers rouges (3 tests)**.
- prod : coord/train-ecrans-5 @ce9a01c266 — même shard : 411 fichiers, 4032 tests ; 4 fichiers rouges (5 tests).

Rouges de la tête : 2, dont **0 seulement sur la tête** (les deux sont aussi rouges sur prod, seuls comme en suite).

| shard | fichier | cas (nom du test, mot pour mot) | cause | rouge sur prod | wagon / prod | propriétaire | seul sur la tête |
|---|---|---|---|---|---|---|---|
| 11 | `src/lib/__tests__/verwaltung-persistenz-die-lesung-die-nie-antwortete.test.js` | ABW-PERSISTANCE SOURCE — une file bornee, une file sans borne ③ et la LECTURE qui ouvre chaque methode porte desormais LA SIENNE | le banc découpe storage.js à `export async function sGet(rohKey,fb){` ; la signature est devenue `sGet(rohKey,fb,aus,intern)` → indexOf = -1, tranche vide (`expected '' to match /await \(lesenGebuendelt&&…/`) | oui (seul : 1/10) | l-storage 14 (a2b861544b) — en prod | A.chef-lib (src/lib) | ROUGE 1/10 |
| 11 | `src/__tests__/r3638/pult-antwort-empfaenger.test.js` | R3638 Pult-Antwort · (f) la source relie le fil ouvert à MsgsView MsgsView : `send` sort par le fil AVANT toute écriture dans state:msgs ‖ R3638 Pult-Antwort · (f) la source relie le fil ouvert à MsgsView N1 · MsgsView ne pré-sélectionne plus le premier homme ; sans choix, `send` s'arrête et le dit | le banc cherche `const send=()=>` dans MsgsView (App.jsx) ; PR-gf-c-11 l'a rendu `const send=async()=>` → tranche vide, -1 partout | oui (seul : 2/22) | u-app2 (7d0b5d6f4d PR-gf-c-11, fonte train 31) — en prod | A.chef-uniques (App.jsx) | ROUGE 2/22 |

Rouges de prod seulement (verts sur la tête, pour mémoire) :

| shard | fichier | cas | cause | rouge sur prod | wagon / prod | propriétaire | seul sur la tête |
|---|---|---|---|---|---|---|---|
| 11 | `src/__tests__/ext-domaenen/f2-lohn-16-pglite.test.js` | K3-F2-STATISTIK · Lohn ② ③ ④ Register und Tabellen-RLS ④ Tabellen-RLS : sichtbar ⇔ KV sichtbar, je Rolle und Schlüssel ; kein Schreiben über die API | une policy de plus que SELECT sur la table (droits) — corrigé au 32b | oui | prod | A.mig + M2.chef-serveur | vert (16/16 en suite) |
| 11 | `src/__tests__/ext-domaenen/f2-statistik-qm-16-pglite.test.js` | K3-F2-STATISTIK · ② ③ ④ Register und Tabellen ④ Tabellen : Lesen nach KV-Regel, kein Schreiben über die API ; projekte für MA unsichtbar | statistik_kv_eintraege porte une policy de plus que SELECT — corrigé au 32b | oui | prod | A.mig + M2.chef-serveur | vert (16/16 en suite) |
