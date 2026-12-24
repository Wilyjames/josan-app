-- INVERSE de 20261224006700_zwilling_nachpruefung_genauer_1224 : les corps de 20261224006100, mot pour mot ; rien n'est rouvert.
create or replace function public.zwilling_abwesenheit_wahr()
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  begin
    select a.value::jsonb into v from public.app_state a where a.key = 'state:antraege';
  exception when others then return null;
  end;
  if jsonb_typeof(v) is distinct from 'array' then return null; end if;
  return exists (select 1 from jsonb_array_elements(v) e where jsonb_typeof(e) = 'object' and e ->> 'typ' in ('urlaub', 'krank') and coalesce(e ->> 'deletedAt', '') = ''
                    and btrim(coalesce(e ->> 'status', '')) in ('eingereicht', 'in_pruefung', 'beantragt', 'pruefung', 'rueckfrage', 'kollege'));
end;
$$;
revoke all on function public.zwilling_abwesenheit_wahr() from public, anon, authenticated;

create or replace function public.zwilling_nachpruefung_faelle(p_jetzt timestamptz default now())
returns table (id text, regel text, urteil text) language plpgsql stable security definer set search_path = '' as $$
declare v_wahr text[] := public.zwilling_traeger_wahr(); v_abw boolean := public.zwilling_abwesenheit_wahr();
begin
  return query
  select z.id, z.regel, 'server'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel = 'traeger_ohne_recht' and v_wahr is not null and z.id like 'kompass:traeger\_ohne\_recht:tor:%' and z.id <> all (v_wahr)
  union all
  select z.id, z.regel, 'server'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel = 'abwesenheit_offen' and v_abw is false
  union all
  select z.id, z.regel, 'gemessen'::text from public.zwilling_fakten z
   where z.offen and z.quelle = 'kompass' and z.regel in ('rechnung_fehlt', 'lohn_ist_abweichung', 'nachweis_laeuft_ab') and z.herkunft = z.regel
     and not exists (select 1 from public.zwilling_zeuge w where w.profil_id = any (z.melder) and w.zuletzt >= p_jetzt - interval '45 minutes')
     and case when z.regel = 'nachweis_laeuft_ab' then
           cardinality(z.melder) > 0 and not exists (
             select 1 from unnest(z.melder) m cross join lateral (select public.zwilling_verteil_profile(m) as seine offset 0) a
              where coalesce(cardinality(a.seine), 0) = 0 or not exists (
                select 1 from public.zwilling_regel_zeuge t where t.regel = z.regel and t.zuletzt >= z.letzte_am + interval '45 minutes' and t.zuletzt - t.seit >= interval '10 minutes'
                   and public.zwilling_verteil_profile(t.profil_id) @> a.seine))
         else exists (select 1 from public.zwilling_regel_zeuge t where t.regel = z.regel and t.zuletzt >= z.letzte_am + interval '45 minutes' and t.zuletzt - t.seit >= interval '10 minutes'
                         and public.zwilling_verteil_profile(t.profil_id) && z.inhaber) end;
end;
$$;

create or replace function public.zwilling_nachpruefung(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v jsonb;
begin
  if not public.zwilling_nachpruefung_an() then return '{"aus": true}'::jsonb; end if;
  with zu as (
    update public.zwilling_fakten z
       set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet', melder = '{}', daten = coalesce(z.daten, '{}'::jsonb) || jsonb_build_object('abschluss', 'Vom Server nachgeprüft')
     where z.id in (select f.id from public.zwilling_fakten f join public.zwilling_nachpruefung_faelle(p_jetzt) n on n.id = f.id where f.offen order by f.id for no key update of f skip locked)
    returning z.regel)
  select coalesce(jsonb_object_agg(x.regel, x.n), '{}'::jsonb) into v from (select zu.regel, count(*)::int n from zu group by zu.regel) x;
  delete from public.zwilling_regel_zeuge where zuletzt < p_jetzt - interval '7 days';
  return jsonb_build_object('geschlossen', v);
end;
$$;

drop function if exists public.zwilling_abwesenheit_zahl();
drop function if exists public.zwilling_rechnung_grundlos();
