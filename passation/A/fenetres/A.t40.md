# A.t40 — T40 « Alerte carburant par le serveur » — passation (12.11 ~08:20Z)
- Branche a/t40-1112 @530c6dd62c (base 33a @bcf6e6d236) ; vs @ed6b4c7ad0 : 1 devant / 3 derrière, merge-tree propre.
- Livré : migration 20261112402140 (RPC ks_schaetz_glocken_fuehren, service_role, AUS par read_from kraftstoff:alarm_server) + banc src/__tests__/t40 (7 verts ; sans migration 6 rouges ; mutants « une fois » et « AUS » tués).
- Tranché : règle JS non recopiée (Wortlaut l.6093). Edge+cron → A (réponse yufm). FAUTE VerbrauchWoche.jsx:236 routée par A.chef-lib.
- Reste : voisins PGlite en cours, puis RENDU.
