-- Inverse de 20261223158200, à jouer AVANT celui de 158100. Les copies non lues sont retirées (jamais effacées) ; la table reste, pour la trace.
do $zu$
declare
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if to_regprocedure('cron.unschedule(text)') is not null and to_regclass('cron.job') is not null
     and exists (select 1 from cron.job where jobname = 'zwilling-vertretung') then
    perform cron.unschedule('zwilling-vertretung');
  end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now(), daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', 'vertretung_beendet')
   where (n.quelle_id like 'vertretung:%' or n.quelle_id like 'vertretung-hin:%') and n.gelesen_am is null and n.zurueckgezogen_am is null;
  perform set_config('josan.intern', v_intern, true);
  if to_regclass('public.zwilling_vertretung_lauf') is not null then update public.zwilling_vertretung_lauf set zurueck = now() where zurueck is null; end if;
end
$zu$;
drop function if exists public.zwilling_vertretung_ticken(timestamptz);
drop function if exists public.zwilling_vertretung_offen(text, timestamptz);
drop function if exists public.zwilling_glocke_geschuetzt(text, text);
drop function if exists public.zwilling_profil_text(text);
