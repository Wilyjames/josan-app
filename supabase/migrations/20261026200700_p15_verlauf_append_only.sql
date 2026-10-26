-- =============================================================================
-- P15 (Audit Welle 2, 26.10.2026) — le Verlauf devient append-only, une ligne
-- par entrée, dans public.event_log
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, pg_stat depuis le 22.10 16:03) :
--   · app_state « key = $1 » = 53 % du temps DB (573 470 appels, 16,6 ms) ;
--   · state:eventlog (≈200 Ko) réécrit 66 951 fois, state:eventlog_stand
--     55 898 fois, des tranches d'archive de 5 Mo réécrites des centaines de
--     fois. Chaque geste relit et réécrit la ligne ENTIÈRE (+ son WAL temps réel).
--
-- CE QUE CE FICHIER POSE (concept validé par la coordination le 26.10) :
--  ① verlauf_domaenen : la liste des domaines du journal (mesurée en
--     Production + relevée dans src/). Un domaine inconnu n'est PAS perdu : il
--     entre sous « app » et son nom brut reste dans payload.domaene_roh.
--  ② verlauf_anhaengen(p_eintraege jsonb) — authenticated. Une ligne par
--     entrée dans event_log, marquée quelle_key = 'verlauf'. L'AUTEUR est
--     posé par le serveur (auth.uid(), nom tiré de profiles/mitarbeiter) : le
--     nom envoyé par le client n'est gardé que dans payload.akteur_client. Le
--     rôle n'est accepté que s'il est un des rôles actuels (aktuelle_rollen, A03).
--     IDEMPOTENT par public.event_idempotenz (clé primaire 'verlauf:<id client>') :
--     un rejeu de la file hors ligne ne double jamais, et l'horodatage n'entre
--     PAS dans la clé (condition de la coordination : event_log est partitionné
--     par `am`, une clé (idempotenz_key, am) ne tiendrait pas si `am` changeait).
--     `am` = l'heure du geste (ts client) si elle est plausible
--     [now() - 35 jours ; now() + 10 min], sinon now() — le ts brut reste
--     dans payload.ts_client. Bornes : 50 entrées par appel, aktion ≤ 120
--     signes [A-Za-z0-9_.:-], ref ≤ 500, vorher/nachher/grund ≤ 4 000,
--     details ≤ 64 Ko, appel ≤ 512 Ko. Compte inactif ou sans uid : refusé.
--  ③ verlauf_seite(...) — lecture paginée (keyset am desc, id desc, ≤ 500),
--     filtrée domaine / période / ref. MÊME RÈGLE DE LECTURE QU'AUJOURD'HUI :
--     app_state_lesbar('state:eventlog') — le droit de lire le KV du journal.
--  ④ index partiels (quelle_key = 'verlauf') : (am, id), (domaene, am), (ref_text, am).
--  ⑤ verlauf_uebernahme_aus_kv(p_anwenden) — la reprise UNIQUE des entrées du
--     KV (fenêtre vive, tranches, archive) vers event_log, même clé
--     d'idempotence, donc rejouable sans doublon. BÂTIE, PAS EXÉCUTÉE : aucun
--     droit pour authenticated ni service_role ; seul le propriétaire
--     (porte de gestion) peut l'appeler, et p_anwenden = false ne fait que compter.
--
-- Le KV n'est NI vidé NI modifié ici. Le client (src/lib/verlauf.js) ne change
-- de chemin que par app_config.read_from.verlauf : kv (aujourd'hui) → dual
-- (KV + table, lecture unie) → tables (table seule à l'écriture, l'ancien
-- format toujours lu). Rückweg = remettre le drapeau.
--
-- ROLLBACK :
--   drop function if exists public.verlauf_uebernahme_aus_kv(boolean);
--   drop function if exists public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer);
--   drop function if exists public.verlauf_anhaengen(jsonb);
--   drop index if exists public.event_log_verlauf_am_idx, public.event_log_verlauf_domaene_idx,
--     public.event_log_verlauf_ref_idx;
--   delete from public.tabellen_klassen where tabelle = 'verlauf_domaenen';
--   drop table if exists public.verlauf_domaenen;
--   (les lignes quelle_key = 'verlauf' restent : append-only, elles ne gênent rien)
-- =============================================================================

-- ① --------------------------------------------------------------------------
create table if not exists public.verlauf_domaenen (
  domaene text primary key check (domaene ~ '^[a-z][a-z0-9_]{0,39}$'),
  angelegt_am timestamptz not null default now()
);
alter table public.verlauf_domaenen enable row level security;
revoke all on public.verlauf_domaenen from public, anon, authenticated;
insert into public.verlauf_domaenen (domaene)
select unnest(array[
  'abschluss', 'abwesenheit', 'anschlaege', 'antraege', 'app', 'assistent', 'audit',
  'bestaetigung', 'chat', 'datencenter', 'dateien', 'demo', 'dossier', 'durchfuehrung',
  'einsatzsteuerung', 'erfahrung', 'fahrgemeinschaft', 'fuhrpark', 'kette', 'koordination',
  'kraftstoff', 'ln', 'lohn', 'material', 'notation', 'notifications', 'personalakte',
  'plan', 'planung', 'projekte', 'smart', 'stammdaten', 'statistik', 'system', 'test',
  'unterkunft', 'verwaltung', 'zeitbefund', 'zugaenge'])
on conflict do nothing;
insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('verlauf_domaenen', 'referenz',
  'P15 (Audit W2, 26.10.2026) : la liste des domaines que verlauf_anhaengen accepte. Un reglage du schema, pas une saisie : '
  'il survit a la sortie d usine, comme les codes d action du Verlauf.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- ④ --------------------------------------------------------------------------
create index if not exists event_log_verlauf_am_idx
  on public.event_log (am desc, id desc) where quelle_key = 'verlauf';
create index if not exists event_log_verlauf_domaene_idx
  on public.event_log (domaene, am desc, id desc) where quelle_key = 'verlauf';
create index if not exists event_log_verlauf_ref_idx
  on public.event_log (ref_text, am desc) where quelle_key = 'verlauf';

-- ② --------------------------------------------------------------------------
create or replace function public.verlauf_anhaengen(p_eintraege jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := auth.uid();
  v_aktiv   boolean;
  v_name    text;
  v_rollen  text[];
  e         jsonb;
  v_id      text;
  v_ts      timestamptz;
  v_dom     text;
  v_rolle   text;
  v_aktion  text;
  v_neu     int := 0;
  v_bereits int := 0;
begin
  if v_uid is null then
    raise exception 'verlauf_anhaengen : sans compte' using errcode = '42501';
  end if;
  if p_eintraege is null or jsonb_typeof(p_eintraege) <> 'array' then
    raise exception 'verlauf_anhaengen : p_eintraege doit être un tableau' using errcode = '22023';
  end if;
  if jsonb_array_length(p_eintraege) > 50 then
    raise exception 'verlauf_anhaengen : au plus 50 entrées par appel' using errcode = '54000';
  end if;
  if octet_length(p_eintraege::text) > 524288 then
    raise exception 'verlauf_anhaengen : appel trop lourd (> 512 Ko)' using errcode = '54000';
  end if;

  select coalesce(p.aktiv, true), coalesce(nullif(btrim(m.name), ''), nullif(btrim(p.name), ''), p.email)
    into v_aktiv, v_name
    from public.profiles p
    left join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
   where p.id = v_uid;
  if not found or not v_aktiv then
    raise exception 'verlauf_anhaengen : compte inconnu ou désactivé' using errcode = '42501';
  end if;
  v_rollen := public.aktuelle_rollen();

  for e in select * from jsonb_array_elements(p_eintraege) loop
    v_id := e ->> 'id';
    if v_id is null or v_id !~ '^[A-Za-z0-9_-]{4,64}$' then
      raise exception 'verlauf_anhaengen : id d''entrée manquante ou invalide' using errcode = '22023';
    end if;
    v_aktion := e ->> 'aktion';
    if v_aktion is null or v_aktion !~ '^[A-Za-z0-9_.:-]{1,120}$' then
      raise exception 'verlauf_anhaengen : aktion invalide (%)', left(coalesce(v_aktion, ''), 40) using errcode = '22023';
    end if;
    if length(coalesce(e ->> 'ref', '')) > 500
       or length(coalesce(e ->> 'vorher', '')) > 4000 or length(coalesce(e ->> 'nachher', '')) > 4000
       or length(coalesce(e ->> 'grund', '')) > 4000
       or octet_length(coalesce(e -> 'details', 'null'::jsonb)::text) > 65536 then
      raise exception 'verlauf_anhaengen : entrée % trop longue', v_id using errcode = '54000';
    end if;

    insert into public.event_idempotenz (idempotenz_key) values ('verlauf:' || v_id)
    on conflict do nothing;
    if not found then v_bereits := v_bereits + 1; continue; end if;

    begin
      v_ts := (e ->> 'ts')::timestamptz;
    exception when others then v_ts := null;
    end;
    if v_ts is null or v_ts < now() - interval '35 days' or v_ts > now() + interval '10 minutes' then
      v_ts := now();
    end if;
    select d.domaene into v_dom from public.verlauf_domaenen d where d.domaene = e ->> 'domaene';
    v_rolle := case when (e ->> 'rolle') = any (v_rollen) then e ->> 'rolle' else v_rollen[1] end;

    insert into public.event_log
      (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text,
       vorher, nachher, grund, payload, demo, idempotenz_key, quelle_key)
    values
      (v_ts, coalesce(v_dom, 'app') || '.' || v_aktion, coalesce(v_dom, 'app'), v_aktion,
       v_uid, v_name, v_rolle, e ->> 'ref',
       e ->> 'vorher', e ->> 'nachher', e ->> 'grund',
       jsonb_strip_nulls(jsonb_build_object(
         'id', v_id,
         'details', e -> 'details',
         'dateien', e -> 'dateien',
         'akteur_client', e ->> 'akteur',
         'ts_client', e ->> 'ts',
         'domaene_roh', case when v_dom is null then e ->> 'domaene' end)),
       coalesce((e ->> 'demo')::boolean, false), 'verlauf:' || v_id, 'verlauf');
    v_neu := v_neu + 1;
  end loop;

  return jsonb_build_object('neu', v_neu, 'bereits', v_bereits);
end;
$$;
revoke all on function public.verlauf_anhaengen(jsonb) from public, anon;
grant execute on function public.verlauf_anhaengen(jsonb) to authenticated, service_role;

-- ③ --------------------------------------------------------------------------
create or replace function public.verlauf_seite(
  p_domaene text default null,
  p_von     timestamptz default null,
  p_bis     timestamptz default null,
  p_ref     text default null,
  p_vor_am  timestamptz default null,
  p_vor_id  bigint default null,
  p_limit   integer default 200
) returns table (
  server_id bigint, id text, ts timestamptz, domaene text, aktion text, akteur text,
  rolle text, ref text, vorher text, nachher text, grund text, details jsonb,
  dateien jsonb, demo boolean
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  -- La règle de lecture d'aujourd'hui, mot pour mot : qui lit le KV du journal.
  if auth.uid() is null or not public.app_state_lesbar('state:eventlog') then
    raise exception 'verlauf_seite : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  return query
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text, l.vorher, l.nachher, l.grund, l.payload -> 'details',
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and (p_domaene is null or l.domaene = p_domaene or l.payload ->> 'domaene_roh' = p_domaene)
       and (p_von is null or l.am >= p_von)
       and (p_bis is null or l.am < p_bis)
       and (p_ref is null or l.ref_text = p_ref)
       and (p_vor_am is null or (l.am, l.id) < (p_vor_am, coalesce(p_vor_id, 9223372036854775807)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce(p_limit, 200), 1), 500);
end;
$$;
revoke all on function public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) from public, anon;
grant execute on function public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) to authenticated, service_role;

-- ⑤ --------------------------------------------------------------------------
create or replace function public.verlauf_uebernahme_aus_kv(p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  z        record;
  e        jsonb;
  v_id     text;
  v_ts     timestamptz;
  v_dom    text;
  v_gelesen int := 0;
  v_neu    int := 0;
  v_bereits int := 0;
  v_ohne_id int := 0;
  v_unlesbar int := 0;
begin
  for z in
    select a.key, a.value from public.app_state a
     where a.key = 'state:eventlog' or a.key = 'state:eventlog_archiv'
        or a.key like 'state:eventlog\_tag\_%' or a.key like 'state:eventlog\_archiv\_tag\_%'
  loop
    begin
      if jsonb_typeof(z.value::jsonb) <> 'array' then v_unlesbar := v_unlesbar + 1; continue; end if;
    exception when others then v_unlesbar := v_unlesbar + 1; continue;
    end;
    for e in select * from jsonb_array_elements(z.value::jsonb) loop
      v_gelesen := v_gelesen + 1;
      v_id := e ->> 'id';
      if v_id is null or v_id !~ '^[A-Za-z0-9_-]{1,64}$' then v_ohne_id := v_ohne_id + 1; continue; end if;
      if exists (select 1 from public.event_idempotenz i where i.idempotenz_key = 'verlauf:' || v_id) then
        v_bereits := v_bereits + 1; continue;
      end if;
      if not p_anwenden then v_neu := v_neu + 1; continue; end if;
      insert into public.event_idempotenz (idempotenz_key) values ('verlauf:' || v_id) on conflict do nothing;
      if not found then v_bereits := v_bereits + 1; continue; end if;
      begin v_ts := (e ->> 'ts')::timestamptz; exception when others then v_ts := null; end;
      select d.domaene into v_dom from public.verlauf_domaenen d where d.domaene = e ->> 'domaene';
      insert into public.event_log
        (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text,
         vorher, nachher, grund, payload, demo, idempotenz_key, quelle_key)
      values
        (coalesce(v_ts, now()), coalesce(v_dom, 'app') || '.' || coalesce(e ->> 'aktion', 'unbekannt'),
         coalesce(v_dom, 'app'), coalesce(e ->> 'aktion', 'unbekannt'), null, e ->> 'akteur', e ->> 'rolle',
         e ->> 'ref', e ->> 'vorher', e ->> 'nachher', e ->> 'grund',
         jsonb_strip_nulls(jsonb_build_object('id', v_id, 'details', e -> 'details', 'dateien', e -> 'dateien',
           'uebernommen_aus', z.key, 'domaene_roh', case when v_dom is null then e ->> 'domaene' end)),
         coalesce((e ->> 'demo')::boolean, false), 'verlauf:' || v_id, 'verlauf');
      v_neu := v_neu + 1;
    end loop;
  end loop;
  return jsonb_build_object('angewendet', p_anwenden, 'gelesen', v_gelesen, 'neu', v_neu,
    'bereits', v_bereits, 'ohne_id', v_ohne_id, 'unlesbare_zeilen', v_unlesbar);
end;
$$;
revoke all on function public.verlauf_uebernahme_aus_kv(boolean) from public, anon, authenticated, service_role;
