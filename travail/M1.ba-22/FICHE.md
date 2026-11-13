# FICHE M1.ba-22 (pour reprise) — 13.11 12:28Z

## Fini (RENDU envoyés)
- T10 : m1/ba-22-T10-37-1113 @15b3c7ea53 — RENDU …765s (train 37).
- T42 : m1/ba-22-T42-37-1113 @0010155227 — RENDU …a2ar (train 37).
- T07 : m1/ba-22-T07-37-1113 @c1418bcfd5 — RENDU …d492 (M1.ba-24) et …j3s4 (M2.chef-38), train 38. En attente : le rendu nav des 505 (nav37). Restes pour le chef : drehbuch, gate-sweep.json.

## En cours : perf b1 ⑥ (OUI M1 12:28Z)
- Tête d'origine : m2/b1-eigen-viele-1112 @3200589e9e (M2.t-serveur, rendue le 12.11). Absente de ee18 : migration 20261112431160_m2_ma_zellen_index.sql, banc m2-b1/b1-zellen-index-gleich-pglite, fiche docs/schalter/ma_wochen_index.md (interrupteur ma_wochen_index, AUS par défaut), manifest-abweichungen.json.
- Branche : m1/ba-22-b1-38-1113 @91f59b19fa (poussée) ; conflit manifest-abweichungen.json résolu (deux côtés).
- Étapes : 1) FAIT ; 2) FAIT (…iusu, réponse attendue) ; 3) FAIT : 1815 bancs md5 6e147eb6, blanche 1543 propres, 272 nav → nav37 ; 4) EN COURS (12:31Z) ; 2) DEMANDE à A.mig : 431160 posée ? numéro encore bon ? ; 3) lecteurs-complets ee18..tête, liste blanche (blanche.mjs), vitest list sans p033 ; 4) bancs sous le piège v2 ; 5) RENDU wagon à M1.ba-24 et M2.chef-38, copie M1.
- Outils : scratchpad outils/jouer.sh (piège v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, node node_modules/vitest/vitest.mjs run).
