-- Inverse de 20261217120400_vernetzung_auftraege.sql (VERNETZUNG V5) : retire le job pg_cron « vernetzung-tick » (s'il existe) et
-- les fonctions de V5. La table public.zwilling_auftraege RESTE (ordres, Ja, Einspruch, Rückgängig : nie löschen).
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') and exists (select 1 from cron.job where jobname = 'vernetzung-tick') then
    perform cron.unschedule('vernetzung-tick');
  end if;
end;
$$;
drop function if exists public.vernetzung_tick();
drop function if exists public.zwilling_auftrag_rueckgaengig(uuid, text);
drop function if exists public.zwilling_auftrag_erledigt(uuid, boolean, jsonb);
drop function if exists public.zwilling_auftrag_nein(uuid, text);
drop function if exists public.zwilling_auftrag_ja(uuid);
drop function if exists public.vernetzung_auftrag_schritt(uuid, text[], text, text, jsonb);
drop function if exists public.zwilling_auftraege_lesen(text[]);
drop function if exists public.zwilling_auftrag_anlegen(text, text, text, jsonb, int, text, int);
drop function if exists public.vernetzung_auftrag_zeile(public.zwilling_auftraege);
drop function if exists public.vernetzung_ausfuehrer_an();
