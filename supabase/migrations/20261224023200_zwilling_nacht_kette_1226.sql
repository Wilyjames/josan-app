-- =============================================================================
-- 20261224023200_zwilling_nacht_kette_1226 · Z1 (26.12.2026 ; demande de COORD, 03:16 : « si la nuit tient encore dans sa fenêtre quand le plan grossit ; propose ou répare »)
-- CONSTAT : un appel par minute, 90 minutes (02:10–03:40 à Berlin), sept jours. Une panne coûte plus cher quand le plan grandit, et il y a plus de pannes : au banc,
--   48 pannes par jour = 3 tranches, 96 = 11, 143 = 29, 191 = 69. À partir d'environ 105 pannes par jour, sept jours ne tiennent plus ; les derniers restaient « offen ».
-- ICI : une tranche gardée appelle la suivante tout de suite. Le tic de chaque minute reste : il commence la nuit et la reprend si un appel est tombé.
--  ① zwilling_nacht_weiter : le même tic, dans la même fenêtre, seulement si l'horloge vient d'appeler (5 minutes). Une erreur ici ne défait jamais la tranche gardée.
--  ② zwilling_nacht_speichern : corps de 20261224017700, plus l'appel de ① et le verrou de l'horloge en premier.
--  ③ zwilling_nacht_ticken : corps de 20261224017700, plus une signature neuve par appel (la même seconde donnait deux fois la même, donc un refus).
--  Toujours une tranche à la fois, 0,7 s de calcul par appel, la même fenêtre, la même fonction de bord : rien à redéployer.
-- CLÉS : zwilling:nacht_server_1224 et zwilling:nacht_woche_1224, inchangées. N'ÉCRIT JAMAIS DANS LE PLAN, n'envoie rien.
-- INVERSE : supabase/rollback/20261224023200_zwilling_nacht_kette_1226_inverse.sql · BANC : src/__tests__/zwilling-nacht-1224/nacht-kette-pglite.test.js
-- =============================================================================
alter table public.zwilling_nacht_uhr add column if not exists versatz interval;   -- l'heure jugée moins l'heure réelle : nul la nuit ; sert à la preuve en plein jour

create or replace function public.zwilling_nacht_weiter()
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_versatz interval;
begin
  select coalesce(u.versatz, interval '0') into v_versatz from public.zwilling_nacht_uhr u where u.id = 1 and u.letzter_aufruf > now() - interval '5 minutes';
  if found then perform public.zwilling_nacht_ticken(now() + v_versatz); end if;
exception when others then
  raise warning 'zwilling_nacht_weiter: %', sqlerrm;   -- le tic de la minute reprendra
end;
$$;
revoke all on function public.zwilling_nacht_weiter() from public, anon, authenticated, service_role;

create or replace function public.zwilling_nacht_speichern(p_marke uuid, p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  l public.zwilling_nacht_lauf;
  v_ab int; v_n int; v_teile jsonb; v_ms int := greatest(0, least(600000, coalesce((p ->> 'ms')::int, 0)));
begin
  if not public.zwilling_nacht_server_an() then return jsonb_build_object('gespeichert', false, 'grund', 'aus'); end if;
  perform 1 from public.zwilling_nacht_uhr where id = 1 for update;   -- même ordre que _nehmen (l'horloge, puis la ligne) : jamais deux attentes croisées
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
  if jsonb_array_length(l.teile) < jsonb_array_length(l.proben) then perform public.zwilling_nacht_weiter(); return jsonb_build_object('gespeichert', true, 'fertig', false); end if;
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
  perform public.zwilling_nacht_weiter();
  return jsonb_build_object('gespeichert', true, 'fertig', true);
end;
$$;

create or replace function public.zwilling_nacht_ticken(p_jetzt timestamptz default now())
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  v_uhr time := (p_jetzt at time zone 'Europe/Berlin')::time;
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  u public.zwilling_nacht_uhr; v_offen int; v_laeuft boolean; v_fehler boolean;
  v_geheim text; v_zeit text; v_grund text; v_sek bigint;
begin
  if not public.zwilling_nacht_server_an() then return 'aus'; end if;
  if v_uhr < time '02:10' or v_uhr >= time '03:40' then return 'nicht_jetzt'; end if;
  select count(*) filter (where coalesce(z.stand, 'offen') = 'offen'), coalesce(bool_or(z.stand = 'offen' and z.genommen_bis > now()), false), coalesce(bool_or(z.stand = 'fehler'), false) into v_offen, v_laeuft, v_fehler
    from public.zwilling_nacht_tage(v_heute) t left join public.zwilling_nacht_lauf z on z.tag = t and (z.begonnen_am at time zone 'Europe/Berlin')::date >= v_heute;
  if v_offen = 0 then return case when v_fehler then 'fehler' else 'fertig' end; end if;
  if v_laeuft then return 'laeuft'; end if;
  select * into u from public.zwilling_nacht_uhr where id = 1 for update;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_geheim using 'zwilling_nacht_secret';
  end if;
  v_grund := case when u.edge_url is null then 'url_fehlt' when to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then 'pg_net_fehlt' when v_geheim is null then 'geheimnis_fehlt' end;
  if v_grund is null then
    v_sek := greatest(floor(extract(epoch from now()))::bigint, coalesce(floor(extract(epoch from u.letzter_aufruf))::bigint + 1, 0));   -- une signature par seconde : deux appels dans la même seconde ont deux signatures
    v_zeit := v_sek::text;
    execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
      using u.edge_url, '{}'::jsonb, jsonb_build_object('Content-Type', 'application/json', 'x-uhr-zeit', v_zeit, 'x-uhr-sig', encode(extensions.hmac(v_zeit, v_geheim, 'sha256'), 'hex')), 50000;
    v_grund := 'aufgerufen';
  end if;
  update public.zwilling_nacht_uhr set letzter_aufruf = case when v_grund = 'aufgerufen' then to_timestamp(v_sek) else letzter_aufruf end, letzter_grund = v_grund, versatz = p_jetzt - now() where id = 1;
  return v_grund;
end;
$$;

revoke all on function public.zwilling_nacht_ticken(timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.zwilling_nacht_speichern(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.zwilling_nacht_speichern(uuid, jsonb) to service_role;
