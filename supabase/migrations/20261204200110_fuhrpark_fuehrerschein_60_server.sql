-- =============================================================================
-- 20261204200110 · M10 LOT T4a (04.12.2026) — LE PALIER 60 JOURS DU PERMIS SONNE AUSSI SANS NAVIGATEUR OUVERT.
-- =============================================================================
-- CONSTAT (audit concept, ligne 1f / T4) : les paliers 30, 7 et « abgelaufen » du permis sont posés par le serveur
--  (20261130160100 / 161200, fuhrpark_fristen_ticken, job fuhrpark-fristen) ; le palier 60 (« läuft in weniger als
--  2 Monaten ab ») ne naît QUE dans FuehrerscheinWaechter.jsx (fuhrpark/fuehrerscheinWaechter.js), navigateur ouvert.
--
-- CE QUE POSE CETTE MIGRATION (rien ne change à la pose : clé absente = AUS) :
--  ① public._fz_fs60_soll(p_fp, p_v, p_jetzt) — la RÈGLE du palier 60, pure, traduite de
--    fuehrerscheinWaechter.js#fuehrerscheinMeldungen (31 ≤ jours ≤ 60, jour de BERLIN) sur la carte de _fz_fs_karte
--    (20261130160000) et avec la recherche du nom de _fz_fs_soll (namenAusFuhrpark) : MÊME id
--    (fz-fs:<maId>:<gueltigBis>:60:<an>), même titre (« Führerschein läuft ab »), mêmes textes, même ziel, MÊMES
--    destinataires (dispo:fuhrpark, ma:<maId>) ; « normal » devient « info » (glocke_senden). Seul un gueltigBis
--    « AAAA-MM-JJ » est jugé (comme _fz_fs_soll).
--  ② public.fuhrpark_fs60_ticken(p_jetzt, p_morgens) — le TICK :
--    · read_from["fuhrpark:fuehrerschein_60_server_1204"] ≠ "an" → {lauf:"aus"} AVANT toute autre lecture ;
--    · read_from["fuhrpark:fz02_fristen_glocken"] ≠ "an" → {lauf:"fz02_aus"} (le navigateur ne sonne pas non plus) ;
--    · p_morgens = true : 06:xx Berlin seulement ; waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ;
--    · state:fuhrpark / state:verwaltung illisibles → {lauf:"nicht_gelesen"} ; absents ou d'une autre forme →
--      {lauf:"ohne_fuhrpark"} / {lauf:"ohne_verwaltung"} (n°266 : jamais sur une lecture tombée) ;
--    · insert … on conflict do nothing (idempotent, jamais une résurrection) ; PLAFOND 500 ; dauer_ms.
--  ③ pg_cron « fuhrpark-fs-60 » '27 4,5 * * *' (06:27 Berlin ; M10-A1 intégration 4 : était 29, minute %15 = 14 interdite).
-- LE NAVIGATEUR (FuehrerscheinWaechter.jsx) : sous la MÊME clé ET l'horloge des gardiens en marche, il n'envoie plus
--  le palier 60 et le garde dans son soll (il ne retire pas ce que le serveur pose). Clé AUS : hier, à l'octet.
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; _fz_fs_soll et fuhrpark_fristen_ticken intouchés ;
--  aucune donnée de paie (state:fuhrpark, state:verwaltung.maDokumente : la date du permis seulement, via _fz_fs_karte).
-- DROITS : SECURITY DEFINER, search_path '' ; exécutables par PERSONNE ; seul le job appelle ②.
-- INVERSE : supabase/rollback/20261204200110_fuhrpark_fuehrerschein_60_server_inverse.sql (jamais joué d'office).
-- Fiche : docs/schalter/fuhrpark-fuehrerschein-60-server-1204.md
-- Banc : src/__tests__/m10-t45/t45-fuehrerschein-60-server-pglite.test.js
-- =============================================================================

do $t4fs$
begin
  if to_regprocedure('public._fz_fs_karte(jsonb, jsonb)') is null then
    raise exception '20261204200110 : public._fz_fs_karte does not exist (20261130160000 doit être posée avant)' using errcode = '42883';
  end if;
end
$t4fs$;

-- ① ---------------------------------------------------------------------------
create or replace function public._fz_fs60_soll(p_fp jsonb, p_v jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k        record;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_bis    date;
  v_tage   int;
  v_key    text;
  v_wann   text;
  v_name   text;
begin
  for k in select * from public._fz_fs_karte(p_fp, p_v) loop
    continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    continue when v_tage < 31 or v_tage > 60;   -- le palier 60 SEUL (30, 7, abgelaufen : 20261130160100)
    v_key := 'fz-fs:' || k.ma_id || ':' || k.gueltig_bis || ':60';
    v_wann := 'läuft in weniger als 2 Monaten ab (' || k.gueltig_bis || ')';
    select n.nm into v_name
      from (select z0.l, z.i,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterId') in ('string', 'number') then x ->> 'mitarbeiterId' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maId') in ('string', 'number') then x ->> 'maId' end, '')) id,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterName') = 'string' then x ->> 'mitarbeiterName' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maName') = 'string' then x ->> 'maName' end, '')) nm
              from unnest(array['zuordnungen', 'fahrzeugAnfragen', 'protokolle']) with ordinality z0(teil, l)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(p_fp -> z0.teil) = 'array' then p_fp -> z0.teil else '[]'::jsonb end)
                         with ordinality z(x, i)
             where jsonb_typeof(x) = 'object') n
     where n.id = k.ma_id and n.nm is not null
     order by n.l, n.i
     limit 1;
    o_an := 'dispo:fuhrpark'; o_quelle := left(v_key || ':' || o_an, 160); o_prio := 'info'; o_titel := 'Führerschein läuft ab';
    o_text := coalesce(v_name, 'Mitarbeiter') || ' — Führerschein ' || v_wann || '.';
    o_ziel := '{"view": "fzfuehrerschein"}'::jsonb;
    return next;
    o_an := 'ma:' || k.ma_id; o_quelle := left(v_key || ':' || o_an, 160); o_prio := 'info'; o_titel := 'Führerschein läuft ab';
    o_text := 'Dein Führerschein ' || v_wann || '. Bitte den neuen beim Fuhrpark vorlegen.';
    o_ziel := '{"tab": "profil"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._fz_fs60_soll(jsonb, jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.fuhrpark_fs60_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_rf      jsonb;
  v_roh     text;
  v_vroh    text;
  v_fp      jsonb;
  v_v       jsonb;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_max     constant int := 500;
begin
  if not coalesce((select c.value ->> 'fuhrpark:fuehrerschein_60_server_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  v_rf := (select c.value from public.app_config c where c.key = 'read_from');
  if not coalesce(v_rf ->> 'fuhrpark:fz02_fristen_glocken' = 'an', false) then
    return jsonb_build_object('lauf', 'fz02_aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  select s.value::text into v_vroh from public.app_state s where s.key = 'state:verwaltung';
  begin
    v_fp := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then null else v_vroh::jsonb end;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  if v_v is null or jsonb_typeof(v_v) <> 'object' or coalesce(jsonb_typeof(v_v -> 'maDokumente'), '') <> 'array' then
    return jsonb_build_object('lauf', 'ohne_verwaltung');
  end if;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._fz_fs60_soll(v_fp, v_v, p_jetzt) loop
    v_soll := v_soll + 1;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'fz_fuehrerschein', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne,
    'gekappt', v_kappe, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.fuhrpark_fs60_ticken(timestamptz, boolean) is
  'M10 lot T4a (04.12.2026) : le palier 60 jours du permis posé par le serveur sous fuhrpark:fuehrerschein_60_server_1204 (et fz02). AUS = rien lu, rien écrit. Idempotent, plafond 500, dauer_ms. Job pg_cron fuhrpark-fs-60, 06:27 Berlin.';
revoke execute on function public.fuhrpark_fs60_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('fuhrpark-fs-60', '27 4,5 * * *',   -- M10-A1 intégration 4 : minute 27 (était 29 : 29 mod 15 = 14, interdite)
      $job$ select public.fuhrpark_fs60_ticken(now(), true) $job$);
  else
    raise notice 'pg_cron absent — job "fuhrpark-fs-60" à planifier au staging/prod.';
  end if;
end $$;
