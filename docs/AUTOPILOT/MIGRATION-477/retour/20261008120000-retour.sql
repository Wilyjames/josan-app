-- ============================================================================
--  RETOUR DE 20261008120000_w477_register_luegt_nicht_mehr.sql.
--  Retire du registre les SEULES lignes que cette migration a ecrites : elles
--  se reconnaissent a leur marque. Une ligne de la chaine n est jamais touchee.
--  La ligne de 20261008120000 elle-meme, ecrite par migration-anwenden.mjs, se
--  retire par la seconde instruction.
-- ============================================================================
delete from supabase_migrations.schema_migrations
 where statements[1] like '-- W477 nachgetragen am 08.10.2026%';
delete from supabase_migrations.schema_migrations
 where version = '20261008120000';
