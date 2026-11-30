-- =============================================================================
-- INVERSE de 20261130170200_psa_ausgabe_signatur.sql — M9, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- La migration n'a posé que des objets NEUFS (une table, sa policy, son déclencheur d'audit, trois fonctions) et la
-- ligne de classe de cette table (tabellen_klassen) ; l'inverse les retire, ET RIEN D'AUTRE. C'est la seule exception
-- à « jamais de DROP » : ces objets n'existaient pas.
-- ⚠ M9 (30.11) : l'inverse REFUSE (55000) tant que psa_ausgaben porte une ligne : aucune remise ni signature n'est
--  jetée d'office (hier : DROP TABLE emportait les remises). La coordination décide d'abord quoi en faire (export :
--     copy (select * from public.psa_ausgaben order by ausgegeben_am) to stdout with csv header;)
--  puis rejoue l'inverse sur une table vide.
-- Les cloches psa_ausgabe déjà posées restent (elles disent un fait passé) ; notification_upsert est intouchée.
-- Jouer d'abord l'inverse du job (20261130170210_psa_ausgabe_cron_inverse.sql), puis celui-ci.
-- Rejouable.
-- =============================================================================
do $$
declare
  v_voll boolean := false;
begin
  if to_regclass('public.psa_ausgaben') is not null then
    execute 'select exists (select 1 from public.psa_ausgaben)' into v_voll;   -- dynamique : la table peut déjà être partie (rejeu)
  end if;
  if v_voll then
    raise exception 'psa_ausgaben porte des lignes : inverse refusé, aucune donnée jetée d''office' using errcode = '55000';
  end if;
end;
$$;
delete from public.tabellen_klassen where tabelle = 'psa_ausgaben';   -- la seule ligne de catalogue posée par la migration
drop function if exists public.psa_ausgabe_erinnern_ticken(timestamptz);
drop function if exists public.psa_ausgabe_unterschreiben(uuid, text);
drop function if exists public.psa_ausgabe_anlegen(text, text, numeric, text, timestamptz, text);
drop table if exists public.psa_ausgaben;   -- emporte psa_ausgaben_select, trg_99_audit, ses index et contraintes
