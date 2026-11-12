# Preuves navigateur du train 36 — M2.preuves-36

Lanceur : piège m2/piege-proxys-1112 @fe84f2af50 (scripts/profils-1111/lanceur-sur.sh), `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY`, `./node_modules/.bin/vitest run`. Jamais npx. App locale seulement.
N = connexions sortantes ACCEPTÉES hors local (doit valoir 0). R = sondes refusées par le piège (Chromium → Google), comptées à part.

## Référence — base du 35, a/train35-1112 @75ab3cf2d4 (garde @6dfaaf9adb présente)
| banc | tête | résultat | N | R |
|---|---|---|---|---|
| design.scroll-ueberall | 35 @75ab3cf2d4 | VERT | 0 | 70 (lot de 4) |
| agenten-11-09-rezepte-dokumentation | 35 @75ab3cf2d4 | VERT | 0 | (lot) |
| p030-5 lupe-doppeltipp-telefon + suche-name-zuerst | 35 @75ab3cf2d4 | VERT | 0 | (lot) |
| rechte-rt-sitzung + 7 voisins (44 tests) | a/rechte-rt-session-lib-1112 @f43b9a23ed | VERT | 0 | 0 |
| v10.oeil-sol-propre-port-libre | 35 @75ab3cf2d4 | ROUGE 3/3 | 0 | 0 |

Cause du rouge oeil-sol-propre : le banc lance `npm run build` ; vite.config refuse le build sans VITE_SUPABASE_*_STAGING, que le piège retire (R3). Environnement, pas l'app. Question à M1 (…cptl).
