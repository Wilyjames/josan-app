-- =============================================================================
-- 20261224021600 · JUMEAU-2 (ZWILLING-AGIT point 4, ordre du Chef du 25.12.2026) — CHAQUE ÉVÉNEMENT SE FERME QUAND SA CAUSE EST RÉGLÉE.
-- Relevé des sortes de zwilling_fakten : kompass, assistent et netz se ferment déjà (témoin, 7 jours, étape finie) ; ausfall, aufnahme, neuer_auftrag, baustellenende,
--   nachweis_ablauf, planaenderung, material_defekt, schicht_offen, les Uploads aussi. QUATRE n'avaient que la main d'une personne, après 14 jours :
--   sperrpause   : le jour de la Schicht est passé, ou la Schicht n'a pas lieu
--   ln_abgelehnt : une autre version est là, la période est acceptée, ou le refus est repris ; un nouveau refus rouvre le fait
--   chat_problem : plus aucun « Problem » non lu dans le chat depuis ce jour
--   panne        : signalée à la main : toutes les pannes de ce véhicule depuis le signalement sont « erledigt » (aucune n'est inscrite : rien ne se ferme)
-- « Sicherheitsrisiko » ne se ferme JAMAIS seul : une personne dit que le danger est écarté.
-- Une source illisible ou vide ne ferme rien. Sous la clé qui range déjà : zwilling:selbst_aufraeumen_1223. Aucun message, aucun DELETE.
-- APRÈS 20261224005600 (plan_schichten_1224) et 20261224007600. INVERSE : supabase/rollback/20261224021600_ereignis_ende_1225_inverse.sql
-- BANC : src/__tests__/fehlalarme-1224/ereignis-ende-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_ereignis_ende_1225(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_ln jsonb; v_msgs jsonb; v_fp jsonb; v_je jsonb := '{}'::jsonb; n_auf int := 0;
  z record; r record; g text; v_neu boolean;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('aus', true); end if;
  if not exists (select 1 from public.zwilling_fakten f where f.quelle = 'ereignis' and f.herkunft in ('sperrpause', 'ln_abgelehnt', 'chat_problem', 'panne') and (f.offen or f.daten ->> 'zu' = 'ln_neu')) then
    return jsonb_build_object('geschlossen', v_je, 'geoeffnet', 0);
  end if;
  v_ln := public.zwilling_q6_json((select nullif(a.value, '') from public.app_state a where a.key = 'state:ln'));
  v_msgs := public.zwilling_q6_json((select nullif(a.value, '') from public.app_state a where a.key = 'state:msgs'));
  v_fp := public.zwilling_q6_json((select nullif(a.value, '') from public.app_state a where a.key = 'state:fuhrpark'));
  for z in select f.id, f.herkunft, f.objekt_ref, f.frist, f.erste_am, f.letzte_am, f.offen, f.daten from public.zwilling_fakten f
            where f.quelle = 'ereignis' and ((f.offen and f.herkunft in ('sperrpause', 'ln_abgelehnt', 'chat_problem', 'panne')) or (not f.offen and f.herkunft = 'ln_abgelehnt' and f.daten ->> 'zu' = 'ln_neu')) loop
    g := null; v_neu := false;
    if z.herkunft = 'sperrpause' then
      select s.datum, s.faellt_aus into r from public.plan_schichten_1224((z.erste_am at time zone 'Europe/Berlin')::date - 60, v_heute + 400) s
        join public.app_state w on w.key = 'plan:week:' || s.tag
       where regexp_replace(public.netz_plan_sid(public.zwilling_q6_json(w.value) -> 'blocks' -> s.bi -> 'd' -> s.d -> 13, s.tag, s.bi, s.d), '[^A-Za-z0-9_:.#|-]', '', 'g') = z.objekt_ref limit 1;
      if found then g := case when r.datum < v_heute then 'Der Tag ist vorbei' when r.faellt_aus then 'Die Schicht findet nicht statt' end; end if;
    elsif z.herkunft = 'ln_abgelehnt' and jsonb_typeof(v_ln) = 'object' and v_ln <> '{}'::jsonb then
      select e.k, e.v, split_part(e.k, '|', 1) tag, split_part(e.k, '|', 2) bi, split_part(e.k, '|', 3) d into r
        from jsonb_each(v_ln) e(k, v) where public.zwilling_q6_kurz_hash(e.k) = z.objekt_ref limit 1;
      if not found or jsonb_typeof(r.v) <> 'object' then
        if z.letzte_am < p_jetzt - interval '1 day' then g := 'Die Ablehnung ist zurückgenommen'; end if;
      elsif coalesce(r.v ->> 'st', '') = '' then g := 'Die Ablehnung ist zurückgenommen';
      elsif r.v ->> 'st' <> 'abgelehnt' then g := 'Eine neue Fassung ist da';
      elsif public.uk_js_wahr(v_ln -> (r.tag || '|' || r.bi || '|box') -> 'bestaetigt') and coalesce(v_ln -> (r.tag || '|' || r.bi || '|box') ->> 'ts', '') > greatest(coalesce(r.v ->> 'ts', ''), coalesce(r.v ->> 'pruefTs', ''))
            and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_ln -> (r.tag || '|' || r.bi || '|box') -> 'abgelehnteTage') = 'array' then v_ln -> (r.tag || '|' || r.bi || '|box') -> 'abgelehnteTage' else '[]'::jsonb end) t(v) where t.v #>> '{}' = r.d)
            then g := 'Der Zeitraum ist angenommen';   -- la box nomme les jours laissés dehors (ln/abgelehnteTage.js)
      elsif r.tag ~ '^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$' and r.d ~ '^[0-6]$' and exists (   -- un LN plus neuf couvre ce jour par sa période
              select 1 from jsonb_each(v_ln) n(k, v) where n.k <> r.k and n.k ~ '\|[0-6]$' and starts_with(n.k, r.tag || '|' || r.bi || '|') and jsonb_typeof(n.v) = 'object' and n.v ->> 'st' in ('hochgeladen', 'geprueft', 'whatsapp', 'excel')
                 and to_char(to_date(split_part(r.tag, '-', 2), 'DD.MM.YY') - 6 + r.d::int, 'YYYY-MM-DD') between n.v #>> '{zeitraum,von}' and n.v #>> '{zeitraum,bis}'
                 and greatest(coalesce(n.v ->> 'ts', ''), coalesce(n.v ->> 'pruefTs', '')) > greatest(coalesce(r.v ->> 'ts', ''), coalesce(r.v ->> 'pruefTs', ''))) then g := 'Eine neue Fassung ist da';
      end if;
      if g is null and z.offen is false and r.v ->> 'st' = 'abgelehnt' then v_neu := true; end if;
    elsif z.herkunft = 'chat_problem' and jsonb_typeof(v_msgs) = 'array' and jsonb_array_length(v_msgs) > 0 then
      if not exists (select 1 from jsonb_array_elements(v_msgs) m(v) where jsonb_typeof(m.v) = 'object' and m.v ->> 'from' = 'ma' and m.v ->> 'topic' = 'problem' and not public.uk_js_wahr(m.v -> 'rd')
                       and coalesce(public.e6_js_berlin_tag(m.v -> 'ts'), 'infinity'::date) >= coalesce(z.frist, (z.erste_am at time zone 'Europe/Berlin')::date)) then g := 'Die Nachricht ist gelesen'; end if;
    elsif z.herkunft = 'panne' and not z.daten ? 'r10' and jsonb_typeof(v_fp -> 'ereignisse') = 'array' and jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then
      select count(*) alle, count(*) filter (where coalesce(e.v ->> 'panneStatus', '') = 'erledigt' or coalesce(e.v ->> 'status', '') = 'erledigt') fertig into r
        from jsonb_array_elements(v_fp -> 'ereignisse') e(v)
        join lateral (select f.v from jsonb_array_elements(v_fp -> 'fahrzeuge') f(v) where f.v ->> 'id' = e.v ->> 'fahrzeugId'
                       and z.objekt_ref in (f.v ->> 'id', public.zwilling_q6_kurz_hash('fahrzeug-id:' || btrim(f.v ->> 'id')), regexp_replace(regexp_replace(btrim(coalesce(f.v ->> 'kennzeichen', '-')), '\s+', '-', 'g'), '[^A-Za-z0-9_:.#|-]', '', 'g')) limit 1) f on true
       where e.v ->> 'typ' = 'panne' and coalesce(e.v ->> 'deletedAt', '') = ''
         and coalesce(public.e6_js_berlin_tag(e.v -> 'createdAt'), public.e6_js_berlin_tag(e.v -> 'datum')) >= (z.erste_am at time zone 'Europe/Berlin')::date - 1;
      if r.alle > 0 and r.alle = r.fertig then g := 'Die Panne ist erledigt'; end if;
    end if;
    if v_neu then
      update public.zwilling_fakten f set offen = true, geschlossen_am = null, ende = null, letzte_am = p_jetzt, daten = f.daten - 'zu' - 'abschluss' where f.id = z.id and not f.offen;
      n_auf := n_auf + 1;
    elsif g is not null and z.offen then
      update public.zwilling_fakten f set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet',
             daten = coalesce(f.daten, '{}'::jsonb) || jsonb_build_object('abschluss', g) || case when z.herkunft = 'ln_abgelehnt' then '{"zu":"ln_neu"}'::jsonb else '{}'::jsonb end where f.id = z.id and f.offen;
      v_je := v_je || jsonb_build_object(z.herkunft, coalesce((v_je ->> z.herkunft)::int, 0) + 1);
    end if;
  end loop;
  return jsonb_build_object('geschlossen', v_je, 'geoeffnet', n_auf);
end;
$$;
revoke all on function public.zwilling_ereignis_ende_1225(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_ende_1225(timestamptz) to service_role;
comment on function public.zwilling_ereignis_ende_1225(timestamptz) is
  'JUMEAU-2 (25.12.2026) : Sperrpause, abgelehnter LN, Problem im Chat und Panne schließen sich, wenn ihre Sache geregelt ist. Sicherheitsrisiko nie allein. Schalter zwilling:selbst_aufraeumen_1223.';

do $do$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-ereignis-ende', '11-59/15 * * * *', $c$ select public.zwilling_ereignis_ende_1225(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-ereignis-ende" à planifier au staging/prod.';
  end if;
end $do$;
