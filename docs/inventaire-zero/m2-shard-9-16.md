# Inventaire zéro — shard 9/16 (M2.inv-s9)

Têtes jouées (worktrees propres, node_modules = celui du dépôt, lockfile identique, `vite build` refait, TZ=Europe/Berlin) :
- tête 32b : a/train-32b-assemblage-1111 @40765e9346 — `vitest run --shard=9/16` : 424 fichiers, 3776 tests, **1 fichier rouge** ;
- prod : coord/train-ecrans-5 @ce9a01c266 — `vitest run --shard=9/16` : 411 fichiers, 3761 tests, **2 fichiers rouges** (le découpage du shard diffère d'un arbre à l'autre ; chaque rouge est rejoué seul sur les deux têtes).

Rouges : 1 sur la tête (0 seulement sur la tête) ; 1 seulement sur la prod, déjà corrigé dans la tête.

| shard | fichier | cas | cause | rouge sur prod | wagon / prod | propriétaire | seul sur la tête |
|---|---|---|---|---|---|---|---|
| 9/16 | `src/modules/maHeute/__tests__/audit-1111-fg-problem-text.test.jsx` | (erreur de fichier) [vitest] No "QueryClient" export is defined on the "@tanstack/react-query" mock. Did you forget to return it from "vi.mock"? | le banc mocke `@tanstack/react-query` en entier (`{ useQuery }` seul) alors que la chaîne d'import SchichtFahrgemeinschaft → maHeute/logic → antraege/logic → src/lib/geldSicht.js → src/data/backendFlag.js → src/data/queryClient.js (lien geldSicht arrivé avec lot-J, 665db7c5fa) exige `QueryClient` — correction prête hors tête : origin/m1/zero-maheute-qc-1111 @40d6f55015 (mock partiel `importOriginal`), pas encore dans la 32b | oui | mod-maheute 4 (33da13bb30) + chaîne lot-J train 32 (665db7c5fa) / prod | M1 (via M2) — reprendre 40d6f55015 | ROUGE 0/0 (erreur de fichier ; aussi rouge seul sur la prod) |
| 9/16 (prod seule) | `src/__tests__/ext-f1/f1-monatsabschluss-16-pglite.test.js` | F1 · ④ ⑤ ⑥ Spiegel, Füllen, Register (20261031091000) ⑥ Client = Server ; Lesen nach KV-Regel, kein Schreiben ; role_permissions unverändert | AssertionError: expected [ { cmd: 'SELECT', …(1) }, …(1) ] to deeply equal [ { cmd: 'SELECT', …(1) } ] — 20261111424000 pose la policy RESTRICTIVE `konto_gueltig_sperre` (ALL, `konto_gueltig()`) sur toutes les tables, porte AUS ; le catalogue de monatsabschluss_kv_eintraege a deux policies — CORRIGÉ AU 32b (424010, 50c185782c) | oui (seul : 1/4) | s-droits (5256fa1881) / prod | A.mig + M2.chef-serveur | vert (4/4) |
