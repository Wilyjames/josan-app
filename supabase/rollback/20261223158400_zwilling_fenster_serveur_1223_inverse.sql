-- Inverse de 20261223158400. Les questions encore ouvertes du serveur se ferment avec leur raison ; ce qui a été archivé reste archivé (retour possible à la main).
do $zu$
begin
  if to_regprocedure('cron.unschedule(text)') is not null and to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'zwilling-fenster-lauf') then
    perform cron.unschedule('zwilling-fenster-lauf');
  end if;
  if to_regprocedure('public.zwilling_fenster_akten(timestamptz,boolean)') is not null then perform public.zwilling_fenster_akten(now(), false); end if;
  update public.zwilling_auftraege x set status = 'verworfen', stufe = least(x.stufe, 3), entschieden_am = now(), ergebnis = jsonb_build_object('selbst_zu', 'server_aus'), grund = 'Automatisch zurückgezogen: Der Server führt diesen Schritt nicht mehr.'
   where x.schluessel like 'server:%' and x.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler');
end $zu$;
drop function if exists public.zwilling_fenster_zurueck(uuid);
drop function if exists public.zwilling_fenster_schritt(text, jsonb);
drop function if exists public.zwilling_fenster_lauf(timestamptz);
drop function if exists public.zwilling_fenster_akten(timestamptz, boolean);
drop function if exists public.zwilling_fenster_schreiben(public.zwilling_auftraege, timestamptz);
drop function if exists public.zwilling_fenster_glocken_weg(text[], text);
drop function if exists public.zwilling_fenster_faelle(text, timestamptz);
drop function if exists public.zwilling_fenster_faden_reif(text, timestamptz);
drop function if exists public.zwilling_fenster_alte_baustellen(timestamptz);
drop function if exists public.zwilling_fenster_plan(date);
drop function if exists public.zwilling_fenster_werkstunden(timestamptz, timestamptz);
drop function if exists public.zwilling_fenster_liste(jsonb);
drop function if exists public.zwilling_fenster_name(text);
