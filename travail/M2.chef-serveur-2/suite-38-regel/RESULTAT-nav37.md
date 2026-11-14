# RESULTAT nav-regel 38 — M2.nav37 (lignes 1-264)
- Tête : a/train38-1113 @f5698fe663 (worktree détaché). Liste : nav-regel-nav37.txt, 264 fichiers, md5 59d5e456 (vérifié).
- Cadre : piège v2 @497c453ffc, headless-shell 1248, vitest par node, env -u VITE_SUPABASE_URL/ANON_KEY/KEY, MW=3. Aucun banc touché.
- **tentatives sortantes : 0** (passe, rejeu, colonne prod).

## Passe complète (01:28Z → 01:49Z)
848 fichiers de test, 2486 / 2494 tests verts, 3 tests rouges (2 fichiers), 5 sautés déclarés.

## Rouges, rejoués seuls (MW=1) + colonne prod 9af8019d5b
| fichier | rejeu seul @f569 | prod 9af8 | classement |
|---|---|---|---|
| src/__tests__/allumage-37-rendu/notiz-rendu-browser.test.js (notiz-ma-anfrage, notiz-fuhrpark : « erreurs console neuves sous EIN », 403) | ROUGE 9/11 | absent de la prod (banc du 37) | connu, SOUS EIN SEULEMENT (fuhrpark:fahrzeug_notiz_eng) : bloque l'allumage, pas la pose. Correctif du banc en cours au 39 (A8, M2.a2-droits @332ede1036). |
| src/__tests__/lauf4/m4-rejeu-des-presumes.test.js (chaîne du 2026-11-28 master|passage|ketteVermerken#kontrolle : 558 au lieu de 562) | ROUGE 17/18 | VERT 18/18 | NEUF au 38 (déjà vu au gel 4d2b, …aby8). Un compte, pas un écran. À trancher par chef-serveur-2 / M4. |

Note : banc-spielen (509 > 507 au gel) est VERT sur f5698fe663.
