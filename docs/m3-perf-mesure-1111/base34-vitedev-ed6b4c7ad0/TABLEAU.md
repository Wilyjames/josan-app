# Ligne de base du 34 — RELATIVE (vite dev), prod express 33b @ed6b4c7ad0

12.11.2026, 08:23–09:46Z, M3.chef-perf.
Méthode : bank.mjs --vite-dev (@f07727d6df). Aucun build et aucun dist servi : un vite de développement sur 127.0.0.1, clés bidon, monde PGlite, CPU×4, RTT 250 ms. Lancé par vitest (lanceur sondes-garde), garde @6dfaaf9adb dans l'arbre, env -u des VITE_SUPABASE_*, lanceur-piège M2 : tentatives sortantes 0 sur les 45 courses, chrome restant 0.
Chiffres RELATIFS : le vite de développement ne groupe pas les modules, et les Ko gz statiques valent 0 dans ce mode. Ils se comparent SEULEMENT à une mesure faite de la même façon (même machine, même outil, --vite-dev). Bruit : une course varie de ±600 ms (voir les 3 valeurs). Juger un gain sur un COMPTE (requêtes, nœuds, tâches longues) avant un temps.
Profils : Dispo = einsatzleiter, Büro = verwaltung, GF = chefin. Rejouer : docs/m3-perf-mesure-1111/outils/base34dev.sh, puis node outils/medianes.mjs <dossier>.

| écran | profil | menu ms (méd. 3) | clic→dernier octet ms (méd. 3) [3 valeurs] | req écran | doubles | nœuds | tâches longues n / max / Σ ms (méd.) | fremd |
|---|---|---|---|---|---|---|---|---|
| Team | Dispo | 2601 | 2856 [1688, 2856, 2951] | 0 | 0 | 863 | 17 / 376 / 2042 | 0 |
| Team | Büro | 2117 | 2322 [2541, 2322, 2252] | 22 | 0 | 781 | 17 / 319 / 1963 | 0 |
| Team | GF | 1865 | 2317 [1605, 2317, 3025] | 0 | 0 | 1088 | 18 / 383 / 2035 | 0 |
| Stammdaten | Dispo | 2542 | 1196 [1196, 1150, 1250] | 1 | 0 | 1390 | 7 / 542 / 1421 | 0 |
| Stammdaten | Büro | 2591 | 2828 [1207, 2828, 2845] | 2 | 0 | 1407 | 10 / 469 / 1632 | 0 |
| Stammdaten | GF | 2229 | 1957 [2311, 1906, 1957] | 3 | 0 | 2201 | 7 / 1129 / 2226 | 0 |
| Material | Dispo | 2450 | 1067 [1067, 1100, 964] | 2 | 0 | 657 | 3 / 358 / 482 | 0 |
| Material | Büro | 2288 | pas dans le menu du profil | — | — | — | — | 0 |
| Material | GF | 2481 | 1175 [1175, 1187, 982] | 2 | 0 | 882 | 2 / 399 / 551 | 0 |
| Wochenplan | Dispo | 2494 | 3082 [3236, 2912, 3082] | 12 | POST rpc/verlauf_seite ×2 | 1083 | 12 / 752 / 1944 | 0 |
| Wochenplan | Büro | 2516 | 1587 [1820, 1513, 1587] | 3 | 0 | 838 | 7 / 336 / 1126 | 0 |
| Wochenplan | GF | 1797 | 1693 [1693, 1586, 1697] | 3 | 0 | 1208 | 6 / 317 / 991 | 0 |
| Lohn | Dispo | 2703 | pas dans le menu du profil | — | — | — | — | 0 |
| Lohn | Büro | 2374 | pas dans le menu du profil | — | — | — | — | 0 |
| Lohn | GF | 2306 | 1985 [1965, 1996, 1985] | 9 | 0 | 1031 | 6 / 648 / 1220 | 0 |
