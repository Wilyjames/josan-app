-- INVERSE de 20261223303000 : le tour de garde s'arrête, josan_dauer_lage redevient celle de 20261223300000. AVANT l'inverse de 300000.
-- La table reste si elle porte des demandes (rien d'une personne ne s'efface ici) ; vide, elle part.
do $$ begin
  if to_regnamespace('cron') is not null and exists (select 1 from cron.job where jobname = 'josan-wachen') then perform cron.unschedule('josan-wachen'); end if;
end $$;
drop function if exists public.josan_wachen_pruefen(timestamptz);
drop function if exists public.josan_wache_setzen(text, text, text, timestamptz, text, integer);
drop function if exists public.josan_wache_weg(text);
drop function if exists public.josan_wache_ln(text, integer);
drop function if exists public.josan_wachen_garde();
create or replace function public.josan_dauer_lage()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.smart_dauer_garde();
begin
  if not public.josan_handeln_voll_an() then
    raise exception 'josan:zwilling_eins_1223 ist aus' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'auftraege', public.smart_dauerauftraege_lesen(),
    'vorbereitungen', coalesce((
      select jsonb_agg(x.j order by x.wartet desc, x.faellig_am desc)
        from (select (v.stand = 'wartet_auf_ja') wartet, v.faellig_am,
                     jsonb_build_object('dauerauftragId', v.dauerauftrag_id, 'faelligAm', v.faellig_am, 'satz', v.satz,
                       'stand', v.stand, 'beantwortetAm', v.beantwortet_am, 'ausgang', v.ausgang, 'ausgangText', v.ausgang_text,
                       'verpasst', case when v.stand = 'wartet_auf_ja' then (
                          select count(*)::int from public.smart_vorbereitungen u
                           where u.profil = ich and u.dauerauftrag_id = v.dauerauftrag_id and u.stand = 'ueberholt' and u.faellig_am < v.faellig_am
                             and u.faellig_am > coalesce((select max(b.faellig_am) from public.smart_vorbereitungen b
                                   where b.profil = ich and b.dauerauftrag_id = v.dauerauftrag_id and b.stand in ('ja', 'nein')), '-infinity'::timestamptz)) else 0 end) j
                from public.smart_vorbereitungen v
               where v.profil = ich and v.stand <> 'ueberholt'
               order by (v.stand = 'wartet_auf_ja') desc, v.faellig_am desc limit 30) x), '[]'::jsonb));
end $$;
revoke all on function public.josan_dauer_lage() from public, anon;
grant execute on function public.josan_dauer_lage() to authenticated;
do $$ begin
  if to_regclass('public.josan_wachen') is not null then
    if not exists (select 1 from public.josan_wachen) then drop table public.josan_wachen; end if;
  end if;
end $$;
