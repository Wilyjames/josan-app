-- =============================================================================
-- 24.12.2026 (Z2, ordre du Chef par COORD) — LE LOHN DANS LA STATISTIK, QUATRE COMPLÉMENTS À 009200. Aucune table, aucune clé.
--  ① Un écran pouvait encore déposer sa propre somme par-dessus celle du serveur (une page ouverte depuis hier, par exemple). Une somme
--    plus jeune que le dernier calcul du serveur, pour le mois, son trimestre ou son année, fait recalculer le mois.
--  ② app:stammdaten.arbeitgeberProzent : le taux des Arbeitgeberanteile, posé par le Lohn. Sans règle de champ, le serveur répondait « ok »
--    et n'écrivait rien (même faute que L21, 20261111429600).
--  ③ fuhrpark_abzuege_bestaetigt() : ce que le Lohn a retenu pour un Bußgeld ou une Selbstbeteiligung, pour compter le coût NET. La décision vit
--    dans une clé de paie ; la porte rend l'Ereignis, le montant et le jour, jamais la personne, à qui lit déjà les coûts de Lohn.
--  ④ lohnkosten_server_monate.ohne_satz : combien de personnes ont des heures et aucun Lohnsatz (jamais leurs noms). Qui a les taux voyait l'avis,
--    le Statistiker non. lohnkosten_stand() la rend, avec la date du calcul.
-- REJOUABLE. RETOUR : supabase/rollback/20261224009300_statistik_kosten_ergaenzt_1224_inverse.sql
-- =============================================================================

create or replace function public.lohnkosten_server_fremd(p_monat text, p_gerechnet timestamptz)
returns boolean language sql stable security definer set search_path = '' as $$
  with a as (select nullif(x.value, '')::jsonb as v from public.app_state x where x.key = 'state:lohnkosten'),
  k(z, seit) as (values (p_monat, p_gerechnet),
    (left(p_monat, 4) || '-Q' || ((right(p_monat, 2)::int + 2) / 3),
      (select max(m.gerechnet_am) from public.lohnkosten_server_monate m where left(m.monat, 4) = left(p_monat, 4) and (right(m.monat, 2)::int + 2) / 3 = (right(p_monat, 2)::int + 2) / 3)),
    (left(p_monat, 4), (select max(m.gerechnet_am) from public.lohnkosten_server_monate m where left(m.monat, 4) = left(p_monat, 4))))
  select coalesce(bool_or(a.v #>> array[k.z, '_ts'] > to_char((k.seit + interval '2 seconds') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')), false) from a, k
$$;

create or replace function public.lohnkosten_server_faellig(p_jetzt timestamptz default now())
returns setof text language sql stable security definer set search_path = '' as $$
  with h as (select (p_jetzt at time zone 'Europe/Berlin')::date as heute, public.lohnkosten_server_stand_quellen() as q),
  s as (select x as monat, x >= to_char(h.heute - interval '1 month', 'YYYY-MM') and x <= to_char(h.heute, 'YYYY-MM') as nah,
               abs(extract(epoch from ((x || '-15')::date - h.heute) * interval '1 day')) as fern, h.heute, h.q
          from h, public.lohnkosten_server_monate_soll((p_jetzt at time zone 'Europe/Berlin')::date) x)
  select s.monat from s left join public.lohnkosten_server_monate m on m.monat = s.monat
   where (m.aufgerufen_am is null or m.aufgerufen_am <= p_jetzt - interval '10 minutes')
     and (m.gerechnet_am is null
       or (m.gerechnet_am at time zone 'Europe/Berlin')::date < s.heute
       or (m.gerechnet_am <= p_jetzt - interval '10 minutes' and (m.stand_plan is distinct from public.lohnkosten_server_stand_plan(s.monat) or public.lohnkosten_server_fremd(s.monat, m.gerechnet_am)))
       or (m.gerechnet_am <= p_jetzt - (case when s.nah then interval '10 minutes' else interval '6 hours' end) and m.stand_quellen is distinct from s.q))
   order by s.nah desc, s.fern, s.monat
$$;
revoke all on function public.lohnkosten_server_fremd(text, timestamptz), public.lohnkosten_server_faellig(timestamptz) from public, anon, authenticated;

do $feld$
declare v_form jsonb; v_g jsonb; v_gs jsonb;
begin
  if to_regclass('public.app_state_feldprojektion') is null then return; end if;
  select f.form into v_form from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
  if v_form is null or jsonb_typeof(v_form -> 'teile') <> 'object' or v_form #> '{teile,arbeitgeberProzent}' is not null then return; end if;
  v_g := coalesce(v_form #> '{rest,g}', '"-"'::jsonb);
  v_gs := case when jsonb_typeof(v_g) = 'array' then v_g else jsonb_build_array(v_g) end;
  if not v_gs ? 'lohn' then v_gs := v_gs || '["lohn"]'::jsonb; end if;
  update public.app_state_feldprojektion set form = jsonb_set(v_form, '{teile,arbeitgeberProzent}', jsonb_build_object('g', v_gs), true) where grundschluessel = 'app:stammdaten';
end
$feld$;

create or replace function public.fuhrpark_abzuege_bestaetigt()
returns table (ereignis_id text, art text, betrag numeric, tag text) language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  if not (public.authorize('personalkosten.select') or public.authorize('lohn.select')) then
    raise exception 'fuhrpark_abzuege_bestaetigt : ce compte ne lit pas les coûts de Lohn' using errcode = '42501';
  end if;
  select nullif(a.value, '')::jsonb into v from public.app_state a where a.key = 'state:lohnabzug_fuhrpark';
  if v is null or jsonb_typeof(v -> 'entscheidungen') is distinct from 'array' then return; end if;
  return query select d ->> 'ereignisId', d ->> 'art', (d ->> 'betrag')::numeric, to_char((d ->> 'entschiedenAm')::timestamptz at time zone 'Europe/Berlin', 'YYYY-MM-DD')
    from jsonb_array_elements(v -> 'entscheidungen') d
   where d ->> 'status' = 'bestaetigt' and d ->> 'art' in ('bussgeld', 'unfall_selbstbeteiligung') and d ->> 'ereignisId' is not null and d ->> 'betrag' ~ '^[0-9]+([.][0-9]+)?$';
end $$;
revoke all on function public.fuhrpark_abzuege_bestaetigt() from public, anon;
grant execute on function public.fuhrpark_abzuege_bestaetigt() to authenticated, service_role;

alter table public.lohnkosten_server_monate add column if not exists ohne_satz int;
create or replace function public.lohnkosten_server_ohne_satz(p_monat text, p_anzahl int)
returns void language sql volatile security definer set search_path = '' as $$
  update public.lohnkosten_server_monate set ohne_satz = greatest(p_anzahl, 0) where monat = p_monat
$$;
revoke all on function public.lohnkosten_server_ohne_satz(text, int) from public, anon, authenticated;
grant execute on function public.lohnkosten_server_ohne_satz(text, int) to service_role;

create or replace function public.lohnkosten_stand()
returns table (monat text, gerechnet_am timestamptz, ohne_satz int) language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.authorize('personalkosten.select') or public.authorize('lohn.select')) then
    raise exception 'lohnkosten_stand : ce compte ne lit pas les coûts de Lohn' using errcode = '42501';
  end if;
  return query select m.monat, m.gerechnet_am, m.ohne_satz from public.lohnkosten_server_monate m where m.gerechnet_am is not null order by 1;
end $$;
revoke all on function public.lohnkosten_stand() from public, anon;
grant execute on function public.lohnkosten_stand() to authenticated, service_role;
