-- =============================================================================
-- 20261223131000 · C2-VITESSE-SERVEUR (23.12.2026) — app_config.value gardée SANS compression (storage external).
-- CAUSE : la ligne read_from porte toutes les clés (environ 2 300, 87 Ko). Elle est compressée hors ligne : chaque lecture d'UNE clé
--   (value ->> 'clé') décompresse les 87 Ko. 518 fonctions la lisent, souvent plusieurs fois par ligne traitée ; chaque clé ajoutée
--   ralentit donc toute la base. Banc PGlite, liste de clés de la production : 318 µs par lecture, 21 µs sans compression.
-- ICI : le mode de rangement de la colonne, rien d'autre. Aucune valeur, aucune fonction, aucun droit, aucune tâche modifiés.
--   La valeur déjà rangée reste compressée jusqu'à la PROCHAINE écriture de clé : c'est elle qui apporte le gain. Contrôle :
--     select pg_column_compression(value) from public.app_config where key = 'read_from';   -- vide = fait
--   Coût : 56 Ko de plus par écriture de clé.
-- VERROU : exclusif sur app_config, un instant. Au-delà de 2 s d'attente la migration échoue sans rien faire : la relancer.
-- INVERSE : supabase/rollback/20261223131000_read_from_unkomprimiert_1223_inverse.sql
-- BANC : src/__tests__/c2-vitesse-1223/read-from-unkomprimiert-pglite.test.js
-- =============================================================================
do $$
begin
  perform set_config('lock_timeout', '2s', true);
  alter table public.app_config alter column value set storage external;
end $$;
