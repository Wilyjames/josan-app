# Base locale « prod après le 36 » (A.mig, 13.11 05:05Z) — recette rapide, sans p34d
1. git archive ee18deeb2c scripts/lib supabase/migrations supabase/seed.sql | tar -x -C <ee18>
2. node docs/a-mig-34/outils/emit-pg16.mjs <ee18> <em>   (a/mig-1111)
3. Dans <em>/000_decor.sql, ligne 1 : « create schema if not exists extensions; create extension if not exists pgcrypto schema extensions; »
4. PG16 n'a pas « alter column … set expression » (PG17) : dans <em>/0578_20261105090100_*.sql, remplacer
   « alter column status set expression as (daten ->> 'st'); » par « drop column status, add column status text generated always as (daten ->> 'st') stored; » (copie locale seulement).
5. Poser 000_decor puis toutes les 2026… jusqu'à 431340 (psql -1 -v ON_ERROR_STOP=1), puis les 6 blocs DO CRLF de travail/a-mig/releve-0445/build-a36.sql, puis 431350 → 432110.
6. Contrôles : ln_* avec CR = 5 ; event_log_partition_anlegen 7e4fffc1 ; app_state_lesbar 72ecdaf9 sans CR ; 94 déclencheurs app_state ; teilrecht state:dokumente 8 parts.
7. Pour les ACL des objets NEUFS : copie de la base + « alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated, service_role; … grant all on tables to anon, authenticated, service_role; » avant de poser le 37.
8. Sondes : docs/a-mig-34/outils/gen-sondes-37.py (lit /tmp/pgm1/o_a36 et o_t37s, produits par obj37.sql).
