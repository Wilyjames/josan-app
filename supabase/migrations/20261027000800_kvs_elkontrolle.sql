-- =============================================================================
-- PLAN KV, STUFE C — state:elkontrolle → einsatz_kontrollen (une ligne par jour de Kasten)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:elkontrolle v94,
-- 5,5 Ko, 42 entrées, toutes à la clé `<semaine>|<bloc>|<jour>` ; champs
-- status, wer, bemerkung, ts ; status ∈ {bestaetigt, abgeschlossen} — l'enum
-- kontroll_entscheidung exactement. einsatz_kontrollen : 0 ligne, classe
-- `betrieb` (la sortie d'usine vide state:elkontrolle), déclencheurs
-- trg_90_updated_at, trg_99_audit.
--
-- LA CORRESPONDANCE est celle de la reprise (reprise_durchfuehrung_aus_kv,
-- 20261008100000 §2). Comme elle, seuls « bestaetigt » et « abgeschlossen »
-- font une ligne (les autres états sont DÉRIVÉS des faits, commentaire de la
-- table) : une entrée qui repasse à un état dérivé, ou qui part, quitte la table.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'elkontrolle';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_elkontrolle_paritaet();
--   drop function if exists public.kvs_elkontrolle(text, text, bigint, text);
--   alter table public.einsatz_kontrollen drop column if exists kv_version;
-- =============================================================================

alter table public.einsatz_kontrollen add column if not exists kv_version bigint;

create or replace function public.kvs_elkontrolle(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    text := case when p_alt is not null and public.kv_lesbar(p_alt, 'objekt') then p_alt end;
  r        record;
  m        text[];
  v_schr   int := 0;
  v_weg    int := 0;
  v_ohne   int := 0;
  v_fehler int := 0;
begin
  if p_neu is not null and not public.kv_lesbar(p_neu, 'objekt') then
    raise exception 'kvs_elkontrolle : objet attendu' using errcode = '22023';
  end if;
  for r in select * from public.kv_aenderungen(v_alt, p_neu, 'objekt') loop
    m := regexp_match(r.eintrag_id, '^([^|]+)\|(\d+)\|(\d+)$');
    if m is null then v_ohne := v_ohne + 1; continue; end if;
    if r.weg or jsonb_typeof(r.daten) <> 'object'
       or coalesce(r.daten ->> 'status', '') not in ('bestaetigt', 'abgeschlossen') then
      delete from public.einsatz_kontrollen
       where woche_tag = m[1] and block_idx = m[2]::int and tag_idx = m[3]::int
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      insert into public.einsatz_kontrollen as e
        (woche_tag, block_idx, tag_idx, status, wer, bemerkung, entschieden_am, schicht_id, kv_rest, kv_version)
      values (m[1], m[2]::int, m[3]::int, (r.daten ->> 'status')::public.kontroll_entscheidung,
              nullif(r.daten ->> 'wer', ''), nullif(r.daten ->> 'bemerkung', ''),
              coalesce(nullif(r.daten ->> 'ts', '')::timestamptz, now()),
              (select s.id from public.schichten s
                where s.source_key = 'plan:' || m[1] || ':b' || m[2] || ':t' || m[3] limit 1),
              r.daten - array['status', 'wer', 'bemerkung', 'ts'], p_version)
      on conflict (woche_tag, block_idx, tag_idx) do update set
        status = excluded.status, wer = excluded.wer, bemerkung = excluded.bemerkung,
        entschieden_am = excluded.entschieden_am, schicht_id = excluded.schicht_id,
        kv_rest = excluded.kv_rest, kv_version = excluded.kv_version
      where coalesce(e.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and (e.status, e.wer, e.bemerkung, e.entschieden_am, e.kv_rest)
            is distinct from (excluded.status, excluded.wer, excluded.bemerkung, excluded.entschieden_am, excluded.kv_rest);
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('elkontrolle', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate,
              'contrôle refusé (message non gardé : donnée personnelle)');
    end;
  end loop;
  if v_alt is null and p_neu is not null then
    delete from public.einsatz_kontrollen t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n
                        where n.eintrag_id = t.woche_tag || '|' || t.block_idx || '|' || t.tag_idx
                          and n.daten ->> 'status' in ('bestaetigt', 'abgeschlossen'));
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'ohne_schluessel', v_ohne, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_elkontrolle(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_elkontrolle_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where a.key = 'state:elkontrolle' and public.kv_lesbar(a.value, 'objekt')
       and e.eintrag_id ~ '^[^|]+\|\d+\|\d+$' and e.daten ->> 'status' in ('bestaetigt', 'abgeschlossen')
  ), t as (
    select woche_tag || '|' || block_idx || '|' || tag_idx as id, status::text status, wer, bemerkung
      from public.einsatz_kontrollen
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:elkontrolle' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.id)),
    'abweichend', (select count(*) from kv join t on t.id = kv.eintrag_id
                    where (t.status, t.wer, t.bemerkung) is distinct from
                          (kv.daten ->> 'status', nullif(kv.daten ->> 'wer', ''), nullif(kv.daten ->> 'bemerkung', ''))),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'elkontrolle' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_elkontrolle_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('elkontrolle', 'state:elkontrolle', false, 'kvs_elkontrolle', 'kvs_elkontrolle_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
