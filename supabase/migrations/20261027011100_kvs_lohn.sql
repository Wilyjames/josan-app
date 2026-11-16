-- =============================================================================
-- PLAN KV, LOT 4 — LA PAIE : state:lohnkonfig → lohn_konfig,
--                  state:lohnabschluss → lohn_abrechnungsstand,
--                  state:lohnklaerung → lohn_klaerungsfaelle
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) :
--  · state:lohnkonfig = { rundung, nurBestaetigt, zielStundenWoche,
--    ausfallBezahltZuschlaege }, v32 — quatre réglages (lohn/repository.js) ;
--  · state:lohnabschluss = {} (v1) — « <mois> » → « <maId|nom> » → horodatage
--    | null (la case « abgerechnet », legacy/App.jsx setLohnAb) ;
--  · state:lohnklaerung = un tableau de 1 cas à `id` (lohn/klaerung.js).
-- Les trois tables existent depuis le 12.09 (20260912170000), chacune avec
-- source_key unique au format que la reprise du 12.09 (uebernahme, §11)
-- pose : « <clé KV>|<id> » ; 0 ligne chacune ; aucun écrivain de
-- l'application (le backend `tables` de la paie copie lohn_konfig dans
-- app_config, pas ici) ; aucun déclencheur métier.
--
-- CE QUI CHANGE.
--  · chacune reçoit `daten` (l'entrée telle que le KV la porte) et
--    `kv_version` ; l'identité est source_key, au format de la reprise : une
--    ligne déjà reprise est RECONNUE (le miroir la reprend à son compte au lieu
--    d'en poser une seconde) ;
--  · les colonnes suivent la reprise du 12.09 (mêmes conversions) ;
--    lohn_abrechnungsstand : abgerechnet = la valeur est un horodatage
--    (null = décoché) ; mitarbeiter_id = lohn_ma_uuid(ref) ;
--  · une entrée que la table refuse (réglage inconnu de lohn_konfig_bekannt,
--    cas sans nom ni motif, statut hors de l'enum, numéro en double dans le
--    mois) est notée dans kv_spiegel_fehler et n'arrête pas les autres ;
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL).
-- Éteint par défaut (app_config.kv_spiegel.lohnkonfig|lohnabschluss|lohnklaerung).
-- Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene in ('lohnkonfig', 'lohnabschluss', 'lohnklaerung');
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_lohnkonfig_paritaet();
--   drop function if exists public.kvs_lohnkonfig(text, text, bigint, text);
--   drop function if exists public.kvs_lohnabschluss_paritaet();
--   drop function if exists public.kvs_lohnabschluss(text, text, bigint, text);
--   drop function if exists public.kvs_lohnklaerung_paritaet();
--   drop function if exists public.kvs_lohnklaerung(text, text, bigint, text);
--   alter table public.lohn_konfig drop column if exists daten, drop column if exists kv_version;
--   alter table public.lohn_abrechnungsstand drop column if exists daten, drop column if exists kv_version;
--   alter table public.lohn_klaerungsfaelle drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.lohn_konfig add column if not exists daten jsonb;
alter table public.lohn_konfig add column if not exists kv_version bigint;
alter table public.lohn_abrechnungsstand add column if not exists daten jsonb;
alter table public.lohn_abrechnungsstand add column if not exists kv_version bigint;
alter table public.lohn_klaerungsfaelle add column if not exists daten jsonb;
alter table public.lohn_klaerungsfaelle add column if not exists kv_version bigint;

create or replace function public.kvs_lohnkonfig(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt"}]';
  r        record;
  e        jsonb;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, c_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, c_spec))
    select n.eintrag_id, n.daten, false as weg
      from n left join a on a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.eintrag_id, null::jsonb, true
      from a where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
  loop
    if r.weg then
      delete from public.lohn_konfig
       where source_key = 'state:lohnkonfig|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.lohn_konfig as t
        (schluessel, wert, geaendert_am, source_key, daten, kv_version)
      values
        (r.eintrag_id, e, now(), 'state:lohnkonfig|' || r.eintrag_id, e, p_version)
      on conflict (source_key) do update set
        schluessel = excluded.schluessel, wert = excluded.wert, geaendert_am = now(), daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('lohnkonfig', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.lohn_konfig t
     where left(t.source_key, 17) = 'state:lohnkonfig|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:lohnkonfig|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_lohnkonfig(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohnkonfig_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:lohnkonfig'),
  kv as (
    select 'state:lohnkonfig|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.lohn_konfig
            where left(source_key, 17) = 'state:lohnkonfig|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.lohn_konfig x
                       where x.daten is null or left(coalesce(x.source_key, ''), 17) <> 'state:lohnkonfig|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'lohnkonfig' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_lohnkonfig_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnkonfig', 'state:lohnkonfig', false, 'kvs_lohnkonfig', 'kvs_lohnkonfig_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

create or replace function public.kvs_lohnabschluss(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt2"}]';
  r        record;
  e        jsonb;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, c_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, c_spec))
    select n.eintrag_id, n.daten, false as weg
      from n left join a on a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.eintrag_id, null::jsonb, true
      from a where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
  loop
    if r.weg then
      delete from public.lohn_abrechnungsstand
       where source_key = 'state:lohnabschluss|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.lohn_abrechnungsstand as t
        (monat, mitarbeiter_ref, mitarbeiter_id, abgerechnet, abgerechnet_am, source_key, daten, kv_version)
      values
        (split_part(r.eintrag_id, '|', 1), substr(r.eintrag_id, position('|' in r.eintrag_id) + 1),
         public.lohn_ma_uuid(substr(r.eintrag_id, position('|' in r.eintrag_id) + 1)),
         jsonb_typeof(e) = 'string', case when jsonb_typeof(e) = 'string' then public.kv_ts(e #>> '{}') end, 'state:lohnabschluss|' || r.eintrag_id, e, p_version)
      on conflict (source_key) do update set
        monat = excluded.monat, mitarbeiter_ref = excluded.mitarbeiter_ref, mitarbeiter_id = excluded.mitarbeiter_id,
        abgerechnet = excluded.abgerechnet, abgerechnet_am = excluded.abgerechnet_am,
        zurueckgenommen_am = case when t.abgerechnet and not excluded.abgerechnet then now() else t.zurueckgenommen_am end,
        updated_at = now(), daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('lohnabschluss', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.lohn_abrechnungsstand t
     where left(t.source_key, 20) = 'state:lohnabschluss|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:lohnabschluss|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_lohnabschluss(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohnabschluss_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt2"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:lohnabschluss'),
  kv as (
    select 'state:lohnabschluss|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.lohn_abrechnungsstand
            where left(source_key, 20) = 'state:lohnabschluss|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.lohn_abrechnungsstand x
                       where x.daten is null or left(coalesce(x.source_key, ''), 20) <> 'state:lohnabschluss|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'lohnabschluss' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_lohnabschluss_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnabschluss', 'state:lohnabschluss', false, 'kvs_lohnabschluss', 'kvs_lohnabschluss_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

create or replace function public.kvs_lohnklaerung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "liste"}]';
  r        record;
  e        jsonb;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, c_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, c_spec))
    select n.eintrag_id, n.daten, false as weg
      from n left join a on a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.eintrag_id, null::jsonb, true
      from a where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
  loop
    if r.weg then
      delete from public.lohn_klaerungsfaelle
       where source_key = 'state:lohnklaerung|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.lohn_klaerungsfaelle as t
        (nummer, monat, name, schicht_ref, grund, frist, status, frage, frage_ts,
         antwort, antwort_von, antwort_ts, entscheidung, geklaert_von, geklaert_ts,
         freigegeben_von, freigabe_ts, verworfen, verworfen_von, verworfen_ts,
         verworfen_grund, angelegt_von, created_at, source_key, daten, kv_version)
      values
        (case when (e ->> 'nummer') ~ '^[0-9]{1,9}$' then (e ->> 'nummer')::int end,
         nullif(e ->> 'monat', ''), e ->> 'name', nullif(e ->> 'schicht', ''), e ->> 'grund',
         case when (e ->> 'frist') ~ '^\d{4}-\d{2}-\d{2}$' then (e ->> 'frist')::date end,
         coalesce(nullif(e ->> 'status', ''), 'Klärung erforderlich')::public.lohn_klaerung_status,
         e ->> 'frage', public.kv_ts(e ->> 'frageTs'),
         e ->> 'antwort', e ->> 'antwortVon', public.kv_ts(e ->> 'antwortTs'),
         e ->> 'entscheidung', e ->> 'geklaertVon', public.kv_ts(e ->> 'geklaertTs'),
         e ->> 'freigegebenVon', public.kv_ts(e ->> 'freigabeTs'),
         coalesce(case when jsonb_typeof(e -> 'verworfen') = 'boolean' then (e ->> 'verworfen')::boolean end, false),
         e ->> 'verworfenVon', public.kv_ts(e ->> 'verworfenTs'),
         case when coalesce(case when jsonb_typeof(e -> 'verworfen') = 'boolean' then (e ->> 'verworfen')::boolean end, false)
              then coalesce(nullif(btrim(e ->> 'verworfenGrund'), ''),
                            'Grund nicht erfasst (Spiegel aus state:lohnklaerung)') end,
         e ->> 'von', coalesce(public.kv_ts(e ->> 'createdAt'), now()), 'state:lohnklaerung|' || r.eintrag_id, e, p_version)
      on conflict (source_key) do update set
        nummer = excluded.nummer, monat = excluded.monat, name = excluded.name, schicht_ref = excluded.schicht_ref,
        grund = excluded.grund, frist = excluded.frist, status = excluded.status, frage = excluded.frage,
        frage_ts = excluded.frage_ts, antwort = excluded.antwort, antwort_von = excluded.antwort_von,
        antwort_ts = excluded.antwort_ts, entscheidung = excluded.entscheidung,
        geklaert_von = excluded.geklaert_von, geklaert_ts = excluded.geklaert_ts,
        freigegeben_von = excluded.freigegeben_von, freigabe_ts = excluded.freigabe_ts,
        verworfen = excluded.verworfen, verworfen_von = excluded.verworfen_von,
        verworfen_ts = excluded.verworfen_ts, verworfen_grund = excluded.verworfen_grund,
        angelegt_von = excluded.angelegt_von, updated_at = now(), daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('lohnklaerung', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.lohn_klaerungsfaelle t
     where left(t.source_key, 19) = 'state:lohnklaerung|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:lohnklaerung|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_lohnklaerung(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohnklaerung_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:lohnklaerung'),
  kv as (
    select 'state:lohnklaerung|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.lohn_klaerungsfaelle
            where left(source_key, 19) = 'state:lohnklaerung|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.lohn_klaerungsfaelle x
                       where x.daten is null or left(coalesce(x.source_key, ''), 19) <> 'state:lohnklaerung|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'lohnklaerung' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_lohnklaerung_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnklaerung', 'state:lohnklaerung', false, 'kvs_lohnklaerung', 'kvs_lohnklaerung_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
