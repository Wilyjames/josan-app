-- INVERSE de 20261224007100_glocken_rest_geregelt_1224 : la tâche, les deux déclencheurs et les quatre fonctions s'en vont, la liste des Schichten passées redevient celle de 147400, les deux fonctions de 20261224006300 aussi. Les cloches déjà retirées le restent.
do $job$ begin if to_regprocedure('cron.unschedule(text)') is not null then begin perform cron.unschedule('glocken-rest-geregelt'); exception when others then null; end; end if; end $job$;
drop trigger if exists trg_96_glocken_antrag on public.app_state;
drop trigger if exists trg_96_glocken_antrag_neu on public.app_state;
drop function if exists public.glocken_nach_antrag_1224();
drop function if exists public.glocken_rest_geregelt_1224(timestamptz, boolean);
drop function if exists public.glocken_rest_urteil_1224(timestamptz, boolean);
drop function if exists public.glocke_letzter_tag_1224(text, boolean);
do $alt$ begin if to_regprocedure('public.dok_glocken_urteil_1224(uuid,date)') is not null then
execute $f1$create or replace function public.dok_glocken_urteil_1224(p_ma uuid default null, p_heute date default null)
returns table (id uuid, grund text)
language sql stable security definer set search_path = '' as $$
  with t as (select coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date) as heute),
  d as (
    select x.id, x.mitarbeiter_id, x.typ_id, x.ablauf_am, x.deleted_at, coalesce(nullif(x.source_key, ''), x.id::text) as kv
      from public.ma_dokumente x where p_ma is null or x.mitarbeiter_id = p_ma
  ), n as (
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id as dok, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then left(split_part(g.quelle_id, ':', 3), 10) end as sagt,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then split_part(g.quelle_id, ':', 1) else 'ohne' end as art,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:abgelaufen$' then -1
                when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:\d{1,4}$' then split_part(g.quelle_id, ':', 4)::int
                when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end as stufe
      from public.notifications g
      join d on d.kv = split_part(g.quelle_id, ':', 2) and g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
     where g.typ = 'dokument_ablauf' and g.zurueckgezogen_am is null
    union all
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at, null, 'ohne',
           case when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end
      from public.notifications g join d on d.id = g.ref_id and g.ref_tabelle = 'ma_dokumente'
     where g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null and coalesce(g.quelle_id, '') !~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
  ), u as (
    select n.id, case
        when n.deleted_at is not null then 'Dokument gelöscht'
        when n.sagt is not null and n.sagt is distinct from coalesce(n.ablauf_am::text, '') then 'anderes Datum'
        when exists (select 1 from public.mitarbeiter m, t where m.id = n.mitarbeiter_id and (m.deleted_at is not null or not m.aktiv or m.austritt < t.heute)) then 'Person ausgetreten'
        when exists (select 1 from public.ma_dokumente y, t where y.mitarbeiter_id = n.mitarbeiter_id and y.typ_id = n.typ_id and y.id <> n.dok and y.deleted_at is null
                        and (y.ablauf_am is null or (y.ablauf_am > n.ablauf_am and y.ablauf_am >= t.heute))
                        and coalesce(y.daten -> 'pruefung' ->> 'status', case when y.created_at < '2026-08-04' then 'geprueft' end) = 'geprueft') then 'Dokument erneuert'
        when exists (select 1 from n z where z.dok = n.dok and z.empfaenger_id = n.empfaenger_id and z.typ = n.typ and z.art = n.art and z.id <> n.id and z.stufe < n.stufe) then 'nächste Stufe hat geklingelt'
        when n.stufe >= 0 and n.text ~ 'läuft in \d{1,4} Tagen ab' and n.ablauf_am < (select t.heute from t) then 'der Tag ist vorbei' end as grund
      from n)
  select u.id, u.grund from u where u.grund is not null
$$$f1$;
execute $f2$create or replace function public.dok_glocken_nach_glocke_1224()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_ma uuid;
begin
  select d.mitarbeiter_id into v_ma from public.ma_dokumente d
   where (new.ref_tabelle = 'ma_dokumente' and d.id = new.ref_id) or coalesce(nullif(d.source_key, ''), d.id::text) = split_part(new.quelle_id, ':', 2) limit 1;
  if v_ma is not null then perform public.dok_glocken_geregelt_1224(v_ma); end if;
  return null;
exception when others then return null;
end;
$$$f2$;
end if; end $alt$;
create or replace function public.signal_schicht_vorbei_typen()
returns text[] language sql immutable set search_path = '' as $$
  select array['bestaetigung_erinnerung', 'bestaetigung_offen', 'bestaetigung_zurueckgenommen', 'schicht_zuweisung', 'schicht_kritisch', 'schicht_abgelehnt_ohne_ersatz', 
      'schicht_ohne_ersatz', 'schicht_ohne_ersatz_eskalation', 'team_posten_ohne_loesung', 'planungsfall_offen', 'verfuegbarkeit_anfrage', 'verfuegbarkeit_beantwortet', 
      'tausch_umsetzen', 'fahrt_nach_planaenderung', 'fahrgemeinschaft_abgelehnt', 'fahrgemeinschaft_adresse_pruefen', 'fahrgemeinschaft_bestaetigung_aufgehoben', 'fahrgemeinschaft_fahrer_ausgefallen', 
      'fahrgemeinschaft_fahrer_fehlt', 'fahrgemeinschaft_fahrzeug_problem', 'fahrgemeinschaft_passagier_offen', 'fahrgemeinschaft_vorschlag', 'material_geplant', 'material_nicht_bereit', 
      'unterkunft_bedarf_offen', 'unterkunft_suche_offen', 'v2_freigabe_neu_pruefen']::text[]
$$;
