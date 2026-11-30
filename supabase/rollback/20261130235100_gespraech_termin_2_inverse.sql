-- =============================================================================
-- INVERSE de 20261130235100_gespraech_termin_2.sql — M9, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- La migration n'a posé que des objets NEUFS : sept fonctions (trois internes, quatre portes et une lecture) et
--  deux colonnes de public.gespraech_termine (bestaetigt_am, version). L'inverse retire les fonctions, puis les
--  deux colonnes.
-- ⚠ L'inverse REFUSE (55000) tant qu'une ligne porte bestaetigt_am : l'accusé d'un MA est une donnée, il n'est
--  jamais jeté d'office. La coordination décide d'abord quoi en faire (l'exporter, ou l'assumer), puis rejoue.
--  Rien n'est retiré avant ce contrôle.
-- Ce qui RESTE : les lignes (un Termin annulé garde abgesagt_am, colonne de 20261130170300) et les cloches déjà
--  posées (typ gespraech_termin). Un Termin déplacé garde son heure nouvelle (beginn) ; seule sa version part.
-- À jouer AVANT l'inverse de 20261130170300, jamais après (celui-ci retire la table). Rejouable.
-- =============================================================================
do $$
declare
  v_voll boolean := false;
begin
  if to_regclass('public.gespraech_termine') is not null
     and exists (select 1 from information_schema.columns c
                  where c.table_schema = 'public' and c.table_name = 'gespraech_termine' and c.column_name = 'bestaetigt_am') then
    execute 'select exists (select 1 from public.gespraech_termine where bestaetigt_am is not null)' into v_voll;   -- dynamique : la colonne peut déjà être partie (rejeu)
  end if;
  if v_voll then
    raise exception 'gespraech_termine porte des Bestätigungen (bestaetigt_am) : inverse refusé, aucune donnée jetée d''office' using errcode = '55000';
  end if;
end;
$$;
drop function if exists public.gespraech_termine_lesen_2();
drop function if exists public.gespraech_termin_ma_konten();
drop function if exists public.gespraech_termin_ma_anlegen_gewaehlt(text, uuid, timestamptz, timestamptz, text);
drop function if exists public.gespraech_termin_bestaetigen(text, int);
drop function if exists public.gespraech_termin_absagen(text);
drop function if exists public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text);
drop function if exists public.gespraech_termin_2_glocken_zurueck(uuid, text, text);
drop function if exists public.gespraech_termin_2_antrag(text);
drop function if exists public.gespraech_termin_2_garde(boolean);
do $$
begin
  if to_regclass('public.gespraech_termine') is not null then
    execute 'alter table public.gespraech_termine drop column if exists bestaetigt_am';
    execute 'alter table public.gespraech_termine drop column if exists version';
  end if;
end;
$$;
