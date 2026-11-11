# Inventaire zéro — shard 14/16 (M2.inv-s14)

Têtes jouées (worktrees propres, node_modules lié, `npx vite build` refait, TZ=Europe/Berlin) :
- tête 32b : a/train-32b-assemblage-1111 @40765e9346
- prod : coord/train-ecrans-5 @ce9a01c266

Commande : `npx vitest run --shard=14/16 --reporter=json`.
- tête : 423 fichiers, 3978 tests ; fichiers rouges : 2 (1 test rouge + 1 erreur de fichier).
- prod : 411 fichiers, 3940 tests ; fichiers rouges : 4 (11 tests rouges + 1 erreur de fichier).
- Rouges seulement sur la tête : 0. Les 2 rouges de la tête sont aussi rouges en prod, et rouges seuls (pas un effet de charge). 2 rouges de la prod sont verts sur la tête (corrigés au 32b).

| shard | fichier | cas (nom du test, mot pour mot) | cause | rouge sur prod | wagon / prod | propriétaire | seul sur la tête |
|---|---|---|---|---|---|---|---|
| 14/16 | `src/__tests__/lauf4/kontrollen.test.js` | LAUF 4 · les essais du Gate Sweep (Wortlaut 541) ⑦ chaque motif cité se lit à sa ligne de source | AssertionError: 2026-11-26\|gf\|veraltet\|lohnRepository.freigeben#kontrolle : « Der Lohn ist bereits freigegeben » absent de src/modules/lohn/repository.js:602 — le Drehbuch (docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-26.kontrolle.json, 5 citations) cite encore :602, le motif est à :609 depuis le +7 lignes de c-lohn1 ; la chaîne n'a pas refait le Drehbuch | oui (même message, seul aussi) | c-lohn1 (7f0eb72214, WIP lohn S1/S3/Z1/N1/N2) / prod | A.chef-train (chaîne gate-sweep / lauf4) | ROUGE 1/10 |
| 14/16 | `src/modules/maHeute/__tests__/rev-1111-fg-doppeltipp.test.jsx` | (erreur de fichier) [vitest] No "QueryClient" export is defined on the "@tanstack/react-query" mock. Did you forget to return it from "vi.mock"? | le banc ne moque de @tanstack/react-query que `useQuery` ; or SchichtFahrgemeinschaft.jsx → maHeute/logic.js → antraege/logic.js → lib/geldSicht.js → data/backendFlag.js:20 → data/queryClient.js:8 fait `new QueryClient` au chargement (chaîne apportée par Lot J 2, 08cf581621, revenu au train 32 en 665db7c5fa) — même cause que audit-1111-fg-problem-text (32b-banc-entier) | oui (même message, seul aussi) | rev-maheute 1 (f3f5fcc0c3) × lot-J (665db7c5fa) / prod | M1 (via M2) — banc du module maHeute | ROUGE 0/0 |
| 14/16 | `src/__tests__/rechte/zurueck-auf-27-10-main-pglite.test.js` | K1-RECHTE-27c · main() : --erwartung sichtbar und in der Prüfsumme, --nachher verdrahtet ① … ⑤ (5 cas) | prod seulement : « Gegenprobe nicht leer — Journal und Migrationen passen nicht zusammen » (scripts/rechte/zurueck-auf-27-10.mjs) — CORRIGÉ AU 32b (66b7d49179, 9d8308326e : blocs A.mig du journal) | oui (5/5, seul aussi) ; vert sur la tête | prod (corrigé par PATCH-a-mig-rechte au 32b) | A.mig + M2.chef-serveur | vert |
| 14/16 | `src/__tests__/rechte/zurueck-auf-27-10-pglite.test.js` | K4-RECHTE-ZURUECK · Zugänge wie am 27.10. ② ③a ③ ④ ⑤ (5 cas) | prod seulement : même Gegenprobe non vide — CORRIGÉ AU 32b (66b7d49179, 9d8308326e) | oui (5/7, seul aussi) ; vert sur la tête | prod (corrigé par PATCH-a-mig-rechte au 32b) | A.mig + M2.chef-serveur | vert |
