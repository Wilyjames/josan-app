-- =============================================================================
-- INVERSE de 20261218525000_v2_befund_l2.sql — n'efface aucune donnée.
-- Retire le job « v2-befund-l2 », les deux fonctions nées ici, et rend la contrainte d'objet de 20261213730000 (sans « funktion »).
-- Garde : s'il reste un fait d'objet « funktion », la contrainte d'avant le refuserait → 55000, rien n'est changé (on ne
-- supprime jamais un fait ; la Leitung décide).
-- =============================================================================
do $g$
begin
  if exists (select 1 from public.zwilling_fakten where objekt_art = 'funktion') then
    raise exception '20261218525000⁻¹ : des faits « funktion » existent — la contrainte d''avant les refuserait (rien n''est effacé)' using errcode = '55000';
  end if;
end
$g$;
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'v2-befund-l2') then
    perform cron.unschedule('v2-befund-l2');
  elsif to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'v2-befund-l2') then
    raise notice 'cron.unschedule absent — job "v2-befund-l2" à retirer à la main au staging/prod.';
  end if;
end
$job$;
drop function if exists public.v2_befund_l2_ticken(timestamptz);
drop function if exists public.v2_befund_l2_an();
alter table public.zwilling_fakten drop constraint if exists zwilling_fakten_objekt_art_check;
alter table public.zwilling_fakten add constraint zwilling_fakten_objekt_art_check
  check (objekt_art is null or objekt_art in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt', 'ablauf', 'material'));
