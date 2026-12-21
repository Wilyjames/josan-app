# ROUGES-WACHE1-1221 — deux tables du 19.12 sans classe (C2-ROUGES-SUITE, 21.12.2026)

- **Rouge** : `src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js` (garde ①) — `v2_lektion` (créée par
  20261219680000_v2_lektion.sql, posée, décision D6) et `zwilling_ueberwachung_luecke` (20261219691900_v2_ueberwachung_server.sql)
  n'ont pas de ligne dans `public.tabellen_klassen`. Conséquence en base : `werksreset()` refuse (23514) pour tout profil.
- **Migration** : `20261221090000_klassen_nachtrag_1219.sql` (deux lignes de catalogue, classe `betrieb`, `on conflict do nothing`,
  aucune table, aucun droit, aucune donnée de paie). Même modèle que 20261213114400 et 20261218531000.
- **Inverse** : `20261221090000_klassen_nachtrag_1219_inverse.sql` (`select 1` : retirer les lignes referait refuser werksreset).
- **Branche** : `c2/rouges-suite-p3-1221` (le banc y reçoit les deux tables dans SPAETER_KLASSIERT). À poser par COORD2 : staging puis prod.
