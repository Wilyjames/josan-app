-- =============================================================================
-- 20261224017700_zwilling_nacht_woche_1225 · ZWILLING-SMART-3 (25.12.2026 ; ordre du Chef : « la nuit il simule demain et la semaine » ; CONCEPTS-100-1225.md, Concept 1 n° 2)
-- CONSTAT : la nuit au serveur (20261224015900) ne jouait que demain. La semaine n'était calculée que dans l'appareil ouvert.
-- ICI : la même nuit joue demain, puis les six jours suivants, un jour après l'autre, avec la même fonction de bord (elle reçoit le jour de la base : rien à redéployer).
--  ① zwilling_nacht_nehmen / _ticken : le premier jour encore ouvert. Une ligne d'une nuit d'avant est refaite. Un jour tombé (« fehler ») n'arrête pas les suivants.
--  ② zwilling_nacht_speichern : corps repris de 015900, sauf `heute` : le jour du calcul, plus « la veille du jour joué ».
--  ③ zwilling_nacht_woche_lesen : les six jours, pour qui voit le Wochenplan (le même droit que zwilling_nacht_probe_lesen).
-- CLÉS : zwilling:nacht_server_1224 (la nuit) ET zwilling:nacht_woche_1224 (la semaine). La deuxième éteinte : demain seul, comme avant.
-- N'ÉCRIT JAMAIS DANS LE PLAN, n'envoie rien. INVERSE : supabase/rollback/20261224017700_zwilling_nacht_woche_1225_inverse.sql · BANC : src/__tests__/zwilling-nacht-1224/nacht-woche-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_nacht_tage(p_heute date)
returns setof date language sql stable security definer set search_path = '' as $$
  select p_heute + n from generate_series(1, case when (select c.value ->> 'zwilling:nacht_woche_1224' from public.app_config c where c.key = 'read_from') = 'an' then 7 else 1 end) n;
$$;
revoke all on function public.zwilling_nacht_tage(date) from public, anon, authenticated, service_role;

create or replace function public.zwilling_nacht_nehmen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_tag date;
  l public.zwilling_nacht_lauf;
begin
  if not public.zwilling_nacht_server_an() then return jsonb_build_object('grund', 'aus'); end if;
  perform 1 from public.zwilling_nacht_uhr where id = 1 for update;   -- deux appels en même temps : l'un après l'autre
  delete from public.zwilling_nacht_lauf z where z.tag <= v_heute or (z.begonnen_am at time zone 'Europe/Berlin')::date < v_heute;   -- hier joué pour après-demain : aujourd'hui, c'est à refaire
  for v_tag in select t from public.zwilling_nacht_tage(v_heute) t order by t loop
    insert into public.zwilling_nacht_lauf (tag) values (v_tag) on conflict (tag) do nothing;
    select * into l from public.zwilling_nacht_lauf z where z.tag = v_tag for update;
    if l.stand <> 'offen' then continue; end if;
    if l.genommen_bis > clock_timestamp() then return jsonb_build_object('grund', 'laeuft'); end if;
    if l.versuche >= 2 then   -- deux essais de la même tranche sans résultat ; le jour suivant est joué quand même
      update public.zwilling_nacht_lauf set stand = 'fehler', grund = coalesce(grund, 'ohne_antwort'), eingang = null, proben = null, marke = null, genommen_bis = null, fertig_am = now() where tag = v_tag;
      continue;
    end if;
    update public.zwilling_nacht_lauf set marke = gen_random_uuid(), genommen_bis = clock_timestamp() + interval '55 seconds', versuche = versuche + 1 where tag = v_tag returning * into l;
    return jsonb_build_object('marke', l.marke, 'heute', v_heute, 'tag', l.tag, 'eingang', l.eingang, 'proben', l.proben, 'ab', jsonb_array_length(l.teile));
  end loop;
  return jsonb_build_object('grund', case when exists (select 1 from public.zwilling_nacht_lauf z where z.stand = 'fehler') then 'fehler' else 'fertig' end);
end;
$$;

create or replace function public.zwilling_nacht_speichern(p_marke uuid, p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  l public.zwilling_nacht_lauf;
  v_ab int; v_n int; v_teile jsonb; v_ms int := greatest(0, least(600000, coalesce((p ->> 'ms')::int, 0)));
begin
  if not public.zwilling_nacht_server_an() then return jsonb_build_object('gespeichert', false, 'grund', 'aus'); end if;
  select * into l from public.zwilling_nacht_lauf z where z.marke = p_marke for update;
  if not found or l.stand <> 'offen' then return jsonb_build_object('gespeichert', false, 'grund', 'marke'); end if;   -- une tranche arrivée trop tard n'écrit rien
  if l.eingang is null then
    if jsonb_typeof(p -> 'proben') is distinct from 'array' or coalesce(p ->> 'eingang', '') = '' then raise exception 'Der Eingang hat nicht die erwartete Form.' using errcode = '22023'; end if;
    update public.zwilling_nacht_lauf set eingang = p ->> 'eingang', eingang_am = now(), proben = p -> 'proben' where tag = l.tag returning * into l;
  else
    v_ab := jsonb_array_length(l.teile);
    -- seulement les champs connus : l'espèce, l'empreinte de l'id, l'état, l'empreinte du plan, les minutes. Rien de libre n'entre.
    select coalesce(jsonb_agg(jsonb_build_object('i', (t ->> 'i')::int, 'art', t ->> 'art', 'id', t ->> 'id', 'zustand', t ->> 'zustand', 'plan', t ->> 'plan', 'verlust', coalesce((t ->> 'verlust')::numeric, 0)) order by (t ->> 'i')::int), '[]'::jsonb)
      into v_teile from jsonb_array_elements(case when jsonb_typeof(p -> 'teile') = 'array' then p -> 'teile' else '[]'::jsonb end) t
     where (t ->> 'art') in ('person', 'fahrzeug', 'haus') and (t ->> 'id') ~ '^[0-9a-z]{1,16}$' and coalesce(t ->> 'zustand', 'ruhig') in ('bereit', 'hand', 'teil', 'ohne', 'ruhig') and coalesce(t ->> 'plan', '') ~ '^[0-9a-z]{0,16}$';
    v_n := jsonb_array_length(v_teile);
    if v_n = 0 or v_ab + v_n > jsonb_array_length(l.proben) or exists (select 1 from jsonb_array_elements(v_teile) with ordinality x(t, o) where (x.t ->> 'i')::int <> v_ab + x.o - 1) then
      raise exception 'Die Scheibe passt nicht an ihre Stelle.' using errcode = '22023';
    end if;
    update public.zwilling_nacht_lauf set teile = teile || v_teile where tag = l.tag returning * into l;
  end if;
  update public.zwilling_nacht_lauf set marke = null, genommen_bis = null, versuche = 0, scheiben = scheiben + 1, ms_summe = ms_summe + v_ms, ms_max = greatest(ms_max, v_ms), grund = null where tag = l.tag returning * into l;
  if jsonb_array_length(l.teile) < jsonb_array_length(l.proben) then return jsonb_build_object('gespeichert', true, 'fertig', false); end if;
  -- fini : le même souvenir que celui d'un bureau (merken.js, merkAus) ; un calcul plus frais d'un bureau n'est pas remplacé
  if public.zwilling_nacht_teilen_an() then
    insert into public.zwilling_nacht_probe as z (tag, merk, gerechnet_am, gerechnet_von)
    select l.tag, jsonb_build_object('v', 1, 'heute', ((l.begonnen_am at time zone 'Europe/Berlin')::date)::text, 'tag', l.tag::text,
        'zahl', (select jsonb_object_agg(k, (select count(*) from jsonb_array_elements(l.teile) t where t ->> 'zustand' = k)) from unnest(array['bereit', 'hand', 'teil', 'ohne', 'ruhig']) k),
        'geprueft', (select jsonb_object_agg(k, (select count(*) from jsonb_array_elements(l.teile) t where t ->> 'art' = k)) from unnest(array['person', 'fahrzeug', 'haus']) k),
        'plaene', (select coalesce(jsonb_agg(jsonb_build_object('art', t ->> 'art', 'id', t ->> 'id', 'zustand', t ->> 'zustand', 'plan', t ->> 'plan')
                     order by array_position(array['ohne', 'teil', 'hand', 'bereit', 'ruhig'], t ->> 'zustand'), (t ->> 'verlust')::numeric desc, (t ->> 'i')::int), '[]'::jsonb)
                     from jsonb_array_elements(l.teile) t where t ->> 'zustand' is not null)), l.eingang_am, null
    on conflict (tag) do update set merk = excluded.merk, gerechnet_am = excluded.gerechnet_am, gerechnet_von = null where z.gerechnet_am < excluded.gerechnet_am;
  end if;
  update public.zwilling_nacht_lauf set stand = 'fertig', eingang = null, proben = null, fertig_am = now() where tag = l.tag;
  return jsonb_build_object('gespeichert', true, 'fertig', true);
end;
$$;

create or replace function public.zwilling_nacht_ticken(p_jetzt timestamptz default now())
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  v_uhr time := (p_jetzt at time zone 'Europe/Berlin')::time;
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  u public.zwilling_nacht_uhr; v_offen int; v_laeuft boolean; v_fehler boolean;
  v_geheim text; v_zeit text; v_grund text;
begin
  if not public.zwilling_nacht_server_an() then return 'aus'; end if;
  if v_uhr < time '02:10' or v_uhr >= time '03:40' then return 'nicht_jetzt'; end if;
  select count(*) filter (where coalesce(z.stand, 'offen') = 'offen'), coalesce(bool_or(z.stand = 'offen' and z.genommen_bis > p_jetzt), false), coalesce(bool_or(z.stand = 'fehler'), false) into v_offen, v_laeuft, v_fehler
    from public.zwilling_nacht_tage(v_heute) t left join public.zwilling_nacht_lauf z on z.tag = t and (z.begonnen_am at time zone 'Europe/Berlin')::date >= v_heute;
  if v_offen = 0 then return case when v_fehler then 'fehler' else 'fertig' end; end if;
  if v_laeuft then return 'laeuft'; end if;
  select * into u from public.zwilling_nacht_uhr where id = 1 for update;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_geheim using 'zwilling_nacht_secret';
  end if;
  v_grund := case when u.edge_url is null then 'url_fehlt' when to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then 'pg_net_fehlt' when v_geheim is null then 'geheimnis_fehlt' end;
  if v_grund is null then
    v_zeit := floor(extract(epoch from now()))::bigint::text;
    execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
      using u.edge_url, '{}'::jsonb, jsonb_build_object('Content-Type', 'application/json', 'x-uhr-zeit', v_zeit, 'x-uhr-sig', encode(extensions.hmac(v_zeit, v_geheim, 'sha256'), 'hex')), 50000;
    v_grund := 'aufgerufen';
  end if;
  update public.zwilling_nacht_uhr set letzter_aufruf = case when v_grund = 'aufgerufen' then now() else letzter_aufruf end, letzter_grund = v_grund where id = 1;
  return v_grund;
end;
$$;

create or replace function public.zwilling_nacht_woche_lesen(p_heute date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.zwilling_nacht_teilen_an() then return jsonb_build_object('an', false); end if;
  if (select auth.uid()) is null or not public.hat_recht('ansicht.plan') then
    raise exception 'Keine Berechtigung für den Wochenplan.' using errcode = '42501';
  end if;
  -- seulement ce qui a été calculé ce jour-là : un résultat d'une nuit d'avant n'est pas celui d'aujourd'hui ; des nombres, sans les empreintes
  return jsonb_build_object('an', true, 'tage', coalesce((
    select jsonb_agg(jsonb_build_object('tag', z.tag, 'zahl', z.merk -> 'zahl', 'geprueft', z.merk -> 'geprueft', 'gerechnet_am', z.gerechnet_am) order by z.tag)
      from public.zwilling_nacht_probe z where z.tag between p_heute + 2 and p_heute + 7 and z.merk ->> 'heute' = p_heute::text), '[]'::jsonb));
end
$$;
revoke all on function public.zwilling_nacht_woche_lesen(date) from public, anon;
grant execute on function public.zwilling_nacht_woche_lesen(date) to authenticated;

revoke all on function public.zwilling_nacht_ticken(timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.zwilling_nacht_nehmen(), public.zwilling_nacht_speichern(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.zwilling_nacht_nehmen(), public.zwilling_nacht_speichern(uuid, jsonb) to service_role;
