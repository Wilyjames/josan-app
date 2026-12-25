-- =============================================================================
-- 20261224017200_zwilling_ersatz_schreibt_1225 · ZWILLING-SMART-3 (25.12.2026 ; oui de COORD du 24.12. à 23:04 ; suite de 20261224016200)
-- L'ERSATZ SANS BUREAU OUVERT, ÉCRIT : un ordre du niveau 4 échu, que l'app n'a pas pris depuis CINQ MINUTES, est inscrit par le serveur sous « Wily (automatisch) ».
-- L'app reste première, et la réservation est la sienne (reserviert_marke) : jamais deux écritures.
-- CLÉ : zwilling:ersatz_server_schreibt_1225 (éteinte), et zwilling:ersatz_server_1224 allumée. AUS : aucune de ces portes n'écrit.
-- CE QUE LA PORTE PEUT ÉCRIRE, ET RIEN D'AUTRE : dans la case nommée par l'ORDRE, le remplaçant nommé par l'ORDRE (« abgerechnet als » et son identifiant), si la case
-- porte encore la personne absente ; l'heure de la Schicht ; le dossier « Ersatz » (pour Rückgängig) ; trois lignes au plus du Verlauf ; la fin de l'ordre.
-- Une transaction : tout, ou rien. Aucun compte n'est emprunté, aucun droit n'est élargi : seul le service peut appeler. Aucun message ne part.
-- INVERSE : supabase/rollback/20261224017200_zwilling_ersatz_schreibt_1225_inverse.sql · BANC : src/__tests__/zwilling-nacht-1224/ersatz-schreibt-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_ersatz_schreibt (
  auftrag_id uuid primary key references public.zwilling_auftraege (id) on delete cascade,
  versuche   int not null default 0,
  naechster  timestamptz not null,
  ergebnis   text check (ergebnis is null or ergebnis ~ '^[a-z_]{1,40}$'),
  am         timestamptz
);
alter table public.zwilling_ersatz_schreibt enable row level security;
revoke all on public.zwilling_ersatz_schreibt from public, anon, authenticated, service_role;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
    ('zwilling_ersatz_schreibt', 'system', '25.12 (20261224017200) : welchen Ersatz der Server selbst eingesetzt hat (ohne Namen).', null, 0)
  on conflict (tabelle) do nothing;
end $kl$;

create or replace function public.zwilling_ersatz_schreibt_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.zwilling_ersatz_server_an() and public.vernetzung_ausfuehrer_an()
     and coalesce((select c.value ->> 'zwilling:ersatz_server_schreibt_1225' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;

create or replace function public.zwilling_ersatz_reif(p_jetzt timestamptz)
returns setof uuid language sql stable security definer set search_path = '' as $$
  select a.id from public.zwilling_auftraege a left join public.zwilling_ersatz_schreibt s on s.auftrag_id = a.id
   where a.status = 'faellig' and a.geste = 'pl.app.ersatzKette.ersatzSchichtUebernehmen' and a.stufe = 4 and a.gehalten_am is null
     and a.einspruch_bis <= p_jetzt - interval '5 minutes' and coalesce(a.reserviert_bis, '-infinity') <= p_jetzt
     and coalesce(s.naechster, '-infinity') <= p_jetzt and not public.zwilling_stopp_haelt(a)
   order by a.einspruch_bis limit 5;
$$;

create or replace function public.zwilling_ersatz_reifen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_marke uuid := gen_random_uuid(); v_jetzt timestamptz; v_ids uuid[];
begin
  if not public.zwilling_ersatz_schreibt_an() then return jsonb_build_object('grund', 'aus'); end if;
  perform 1 from public.zwilling_ersatz_uhr where id = 1 for update;
  v_jetzt := clock_timestamp();
  v_ids := array(select a.id from public.zwilling_auftraege a where a.id in (select public.zwilling_ersatz_reif(v_jetzt)) and a.status = 'faellig'
                    and coalesce(a.reserviert_bis, '-infinity') <= v_jetzt for update skip locked);
  update public.zwilling_auftraege set reserviert_marke = v_marke, reserviert_von = null, reserviert_bis = v_jetzt + interval '120 seconds', reserviert_mal = coalesce(reserviert_mal, 0) + 1 where id = any (v_ids);
  insert into public.zwilling_ersatz_schreibt as s (auftrag_id, versuche, naechster) select x, 1, v_jetzt + interval '10 minutes' from unnest(v_ids) x
  on conflict (auftrag_id) do update set versuche = s.versuche + 1, naechster = excluded.naechster;
  return jsonb_build_object('marke', v_marke, 'auftraege', coalesce((
    select jsonb_agg(jsonb_build_object('id', a.id, 'entwurf', a.entwurf, 'stopp', false,
             'monat_zu', coalesce((select public.lohnmonat_geschlossen(to_char(w.monday + (a.entwurf ->> 'tag')::int, 'YYYY-MM')) from public.plan_wochen w
                                    where w.tag = a.entwurf ->> 'weekTag' and w.deleted_at is null and (a.entwurf ->> 'tag') ~ '^[0-6]$' limit 1), false)) order by a.einspruch_bis)
      from public.zwilling_auftraege a where a.id = any (v_ids)), '[]'::jsonb));
end;
$$;

-- l'ordre, s'il est encore à nous ; sinon null
create or replace function public.zwilling_ersatz_meiner(p_id uuid, p_marke uuid)
returns public.zwilling_auftraege language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege;
begin
  select * into a from public.zwilling_auftraege where id = p_id for update;
  if p_marke is null or a.reserviert_marke is distinct from p_marke or a.status is distinct from 'faellig' or a.geste is distinct from 'pl.app.ersatzKette.ersatzSchichtUebernehmen'
     or a.reserviert_bis < clock_timestamp() then return null; end if;
  return a;
end;
$$;

create or replace function public.zwilling_ersatz_schreiben(p_id uuid, p_marke uuid, p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege; w public.plan_wochen; s public.schichten; z public.schicht_zeilen; e jsonb;
  c_wily constant text := 'Wily (automatisch)';
  v_sd jsonb; v_ab text; v_er text; v_tag int; v_block uuid; v_roh jsonb; v_tagroh jsonb; v_woche jsonb; v_kid text := p ->> 'kette_id'; v_kette jsonb := p -> 'kette'; v_liste jsonb; v_alt jsonb; v_n int; v_kv text; x jsonb;
begin
  if not public.zwilling_ersatz_schreibt_an() then return jsonb_build_object('ok', false, 'grund', 'abbruch'); end if;
  a := public.zwilling_ersatz_meiner(p_id, p_marke);
  if a.id is null then return jsonb_build_object('ok', false, 'grund', 'abbruch'); end if;
  if public.zwilling_stopp_haelt(a) then return jsonb_build_object('ok', false, 'grund', 'stopp'); end if;
  e := a.entwurf;
  if coalesce(e ->> 'tag', '') !~ '^[0-6]$' or coalesce(e ->> 'block', '') !~ '^[0-9]{1,4}$' or coalesce(e ->> 'pi', '') !~ '^[0-9]{1,4}$' then return jsonb_build_object('ok', false, 'grund', 'angabe_fehlt'); end if;
  v_tag := (e ->> 'tag')::int;
  -- le dossier doit parler de cet ordre-là
  if v_kid is null or v_kette ->> 'id' is distinct from v_kid or v_kette #>> '{kontext,weekTag}' is distinct from e ->> 'weekTag' or v_kette #>> '{kontext,block}' is distinct from e ->> 'block'
     or v_kette #>> '{kontext,tag}' is distinct from e ->> 'tag' or v_kette #>> '{kontext,pi}' is distinct from e ->> 'pi' or v_kette #>> '{kontext,ersatzMaId}' is distinct from e ->> 'ersatzMaId' then
    return jsonb_build_object('ok', false, 'grund', 'abbruch');
  end if;
  -- les noms viennent des Stammdaten de cette minute, jamais de l'appel
  select case when b.value ~ '^\s*\{' then b.value::jsonb end into v_sd from public.app_state b where b.key = 'app:stammdaten';
  select max(m ->> 'name') filter (where m ->> 'id' = e ->> 'abwesenderMaId'), max(m ->> 'name') filter (where m ->> 'id' = e ->> 'ersatzMaId') into v_ab, v_er
    from jsonb_array_elements(case when jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then v_sd -> 'mitarbeiter' else '[]'::jsonb end) m;
  v_ab := nullif(btrim(v_ab), ''); v_er := nullif(btrim(v_er), '');
  if v_ab is null or v_er is null then return jsonb_build_object('ok', false, 'grund', 'person'); end if;

  select * into w from public.plan_wochen where tag = e ->> 'weekTag' and deleted_at is null and kopf is not null for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'angabe_fehlt'); end if;
  if public.lohnmonat_geschlossen(to_char(w.monday + v_tag, 'YYYY-MM')) then return jsonb_build_object('ok', false, 'grund', 'monat_zu'); end if;
  select b.id into v_block from public.plan_bloecke b where b.woche_id = w.id and b.block_index = (e ->> 'block')::int;
  select * into s from public.schichten t where t.block_id = v_block and t.wochentag = v_tag;
  select * into z from public.schicht_zeilen t where t.schicht_id = s.id and t.zeilen_index = (e ->> 'pi')::int;
  if z.schicht_id is null then return jsonb_build_object('ok', false, 'grund', 'angabe_fehlt'); end if;
  if lower(coalesce(nullif(btrim(z.abgerechnet_name), ''), btrim(z.gemeldet_name), '')) is distinct from lower(v_ab) then return jsonb_build_object('ok', false, 'grund', 'veraltet'); end if;

  -- la Plansperre du serveur, comme plan_woche_schreiben : une personne gesperrt n'entre pas dans la case
  if public.plan_sperre_serveur_ein() and public.plan_sperre_ma_gesperrt(public.plan_zeile_ma_aufloesen(e ->> 'ersatzMaId', v_er), z.roh ->> 0, z.roh ->> 6) then return jsonb_build_object('ok', false, 'grund', 'nicht_planbar'); end if;

  -- le dossier « Ersatz » : comme lu, sinon rien
  select b.value into v_kv from public.app_state b where b.key = 'state:ketten' for update;
  v_liste := case when v_kv is null then '[]'::jsonb when v_kv ~ '^\s*\[' then v_kv::jsonb end;
  if v_liste is null then return jsonb_build_object('ok', false, 'grund', 'abbruch'); end if;
  v_alt := nullif(p -> 'kette_alt', 'null'::jsonb);
  if v_alt is null then
    if exists (select 1 from jsonb_array_elements(v_liste) k where k ->> 'id' = v_kid) then return jsonb_build_object('ok', false, 'grund', 'abbruch'); end if;
    v_liste := v_liste || jsonb_build_array(v_kette);
  else
    select count(*) into v_n from jsonb_array_elements(v_liste) k where k = v_alt;
    if v_n <> 1 then return jsonb_build_object('ok', false, 'grund', 'abbruch'); end if;
    v_liste := (select jsonb_agg(case when k.v = v_alt then v_kette else k.v end order by k.o) from jsonb_array_elements(v_liste) with ordinality k (v, o));
  end if;

  perform set_config('josan.intern', 'on', true);
  v_roh := z.roh; while jsonb_array_length(v_roh) < 6 loop v_roh := v_roh || '[""]'::jsonb; end loop;
  v_roh := jsonb_set(jsonb_set(v_roh, '{2}', to_jsonb(v_er)), '{5}', to_jsonb(e ->> 'ersatzMaId'));
  update public.schicht_zeilen set abgerechnet_name = v_er, abgerechnet_kv_id = e ->> 'ersatzMaId', abgerechnet_mitarbeiter_id = public.plan_zeile_ma_aufloesen(e ->> 'ersatzMaId', v_er), roh = v_roh, updated_at = now()
   where schicht_id = z.schicht_id and zeilen_index = z.zeilen_index;
  -- la date de la Schicht (planStand.js) : qui et quand ; la copie envoyée (index 17) reste
  v_tagroh := s.roh; while jsonb_array_length(v_tagroh) < 16 loop v_tagroh := v_tagroh || '[""]'::jsonb; end loop;
  if jsonb_array_length(v_tagroh) < 17 then v_tagroh := v_tagroh || '[null]'::jsonb; end if;
  update public.schichten set roh = jsonb_set(v_tagroh, '{16}', jsonb_build_object('am', p ->> 'am', 'von', c_wily)), updated_at = now() where id = s.id;
  update public.plan_wochen set version = version + 1, updated_at = now() where id = w.id;
  v_woche := (select t -> 'woche' from jsonb_array_elements(public.netz_plan_wochen_lesen(array[w.monday])) t where t #>> '{woche,tag}' = w.tag limit 1);
  update public.plan_bloecke set inhalt_hash = public.plan_kasten_hash(v_woche -> 'blocks' -> (e ->> 'block')::int), updated_at = now() where id = v_block;
  -- la copie que d'autres écrans lisent encore, seulement si elle existe
  update public.app_state set value = v_woche::text, version = coalesce(version, 0) + 1, updated_at = now() where key = 'plan:week:' || w.tag;
  insert into public.app_state as b (key, value, version, updated_at) values ('state:ketten', v_liste::text, 1, now())
  on conflict (key) do update set value = excluded.value, version = coalesce(b.version, 0) + 1, updated_at = now();
  perform set_config('josan.intern', '', true);

  for x in select t from jsonb_array_elements(case when jsonb_typeof(p -> 'verlauf') = 'array' then p -> 'verlauf' else '[]'::jsonb end) t
            where t ->> 'aktion' in ('kette_eroeffnet', 'kette_kontext_geaendert', 'kette_schritt_freigegeben', 'kette_schritt_erledigt') limit 4 loop
    insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, ref_text, vorher, nachher, grund, payload, demo, idempotenz_key, quelle_key)
    values (clock_timestamp(), 'kette.' || (x ->> 'aktion'), 'kette', x ->> 'aktion', null, c_wily, left(x ->> 'ref', 500), left(x ->> 'vorher', 4000), left(x ->> 'nachher', 4000), left(x ->> 'grund', 4000),
            jsonb_build_object('id', 'wily-' || left(replace(p_id::text, '-', ''), 20) || '-' || (x ->> 'aktion'), 'details', coalesce(x -> 'details', '{}'::jsonb) || jsonb_build_object('auftrag', p_id, 'ohne_buero', true), 'akteur_client', c_wily),
            false, 'verlauf:wily-' || p_id || '-' || (x ->> 'aktion') || '-' || p_marke, 'verlauf');
  end loop;
  update public.zwilling_auftraege set status = 'ausgefuehrt', ausgefuehrt_am = now(), ergebnis = jsonb_build_object('ketteId', v_kid, 'ohne_buero', true) where id = p_id;
  update public.zwilling_ersatz_schreibt set ergebnis = 'eingesetzt', am = now() where auftrag_id = p_id;
  return jsonb_build_object('ok', true);
end;
$$;

-- un refus de l'app est la fin de l'ordre, avec sa phrase fixe (sans nom) ; le plan ne bouge pas
create or replace function public.zwilling_ersatz_ablehnen(p_id uuid, p_marke uuid, p_grund text, p_text text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege;
begin
  if not public.zwilling_ersatz_schreibt_an() or coalesce(p_grund, '') !~ '^[a-z_]{1,40}$' or coalesce(p_text, '') !~ '^Nichts geschrieben: ' or length(p_text) > 200 then return false; end if;
  a := public.zwilling_ersatz_meiner(p_id, p_marke); if a.id is null then return false; end if;
  update public.zwilling_auftraege set status = 'fehler', ausgefuehrt_am = now(), ergebnis = jsonb_build_object('fehler', 'ausfuehren', 'text', p_text, 'ohne_buero', true) where id = p_id;
  update public.zwilling_ersatz_schreibt set ergebnis = p_grund, am = now() where auftrag_id = p_id;
  return true;
end;
$$;

-- pas de réponse sur cet ordre : il est rendu tout de suite, un bureau peut le prendre ; le serveur réessaie dans dix minutes
create or replace function public.zwilling_ersatz_loslassen(p_id uuid, p_marke uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.zwilling_auftraege set reserviert_bis = null, reserviert_marke = null where id = p_id and reserviert_marke = p_marke and p_marke is not null and status = 'faellig';
  return found;
end;
$$;

revoke all on function public.zwilling_ersatz_schreibt_an(), public.zwilling_ersatz_reif(timestamptz), public.zwilling_ersatz_meiner(uuid, uuid) from public, anon, authenticated, service_role;
revoke all on function public.zwilling_ersatz_reifen(), public.zwilling_ersatz_schreiben(uuid, uuid, jsonb), public.zwilling_ersatz_ablehnen(uuid, uuid, text, text), public.zwilling_ersatz_loslassen(uuid, uuid) from public, anon, authenticated;
grant execute on function public.zwilling_ersatz_reifen(), public.zwilling_ersatz_schreiben(uuid, uuid, jsonb), public.zwilling_ersatz_ablehnen(uuid, uuid, text, text), public.zwilling_ersatz_loslassen(uuid, uuid) to service_role;

-- l'horloge de 016200 appelle aussi quand un ordre est mûr
create or replace function public.zwilling_ersatz_ticken()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  u public.zwilling_ersatz_uhr; v_geheim text; v_zeit text; v_grund text;
begin
  if not public.zwilling_ersatz_server_an() then return 'aus'; end if;
  if not exists (select 1 from public.zwilling_ersatz_offen(now())) and not (public.zwilling_ersatz_schreibt_an() and exists (select 1 from public.zwilling_ersatz_reif(now()))) then return 'nichts_zu_tun'; end if;
  select * into u from public.zwilling_ersatz_uhr where id = 1;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_geheim using 'zwilling_ersatz_secret';
  end if;
  v_grund := case when u.edge_url is null then 'url_fehlt' when to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then 'pg_net_fehlt' when v_geheim is null then 'geheimnis_fehlt' end;
  if v_grund is null then
    v_zeit := floor(extract(epoch from now()))::bigint::text;
    execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
      using u.edge_url, '{}'::jsonb, jsonb_build_object('Content-Type', 'application/json', 'x-uhr-zeit', v_zeit, 'x-uhr-sig', encode(extensions.hmac(v_zeit, v_geheim, 'sha256'), 'hex')), 50000;
    v_grund := 'aufgerufen';
  end if;
  update public.zwilling_ersatz_uhr set letzter_aufruf = case when v_grund = 'aufgerufen' then now() else letzter_aufruf end, letzter_grund = v_grund where id = 1;
  return v_grund;
end;
$$;
revoke all on function public.zwilling_ersatz_ticken() from public, anon, authenticated, service_role;
