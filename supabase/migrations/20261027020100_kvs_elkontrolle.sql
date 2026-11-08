-- =============================================================================
-- PLAN KV, LOT 5 — state:elkontrolle → einsatz_kontrollen (une ligne par Schicht contrôlée)
-- =============================================================================
-- FORME (lue dans le code ; mesure Production non refaite dans cette session) :
-- state:elkontrolle = { "<semaine>|<bloc>|<jour>" : { status: 'bestaetigt' |
-- 'abgeschlossen', wer, ts, bemerkung, ersetzt? } }
-- (durchfuehrung/kontrolle.js, KONTROLLE_KEY). Inventaire du 27.10 : 94 écritures.
-- La table einsatz_kontrollen existe depuis le 12.09 (20260912150000, unique
-- (woche_tag, block_idx, tag_idx)) ; aucun déclencheur, aucun écrivain de
-- l'application ; la reprise w477 (20261008100000 §2) y écrit en upsert : le
-- miroir suit sa correspondance (le reste de l'entrée dans kv_rest).
--
-- CE QUI CHANGE.
--  · einsatz_kontrollen reçoit source_key (« state:elkontrolle|<clé> »,
--    unique), `daten` et `kv_version` ; la ligne se retrouve par la clé
--    naturelle (une ligne déjà reprise n'est pas doublée).
--  · une entrée hors forme (clé sans « | », statut hors des deux) est notée
--    dans kv_spiegel_fehler ; le miroir n'efface QUE ses lignes.
-- Éteint par défaut (app_config.kv_spiegel.elkontrolle). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'elkontrolle';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_elkontrolle_paritaet();
--   drop function if exists public.kvs_elkontrolle(text, text, bigint, text);
--   drop index if exists public.einsatz_kontrollen_source_key_idx;
--   alter table public.einsatz_kontrollen drop column if exists source_key, drop column if exists daten,
--     drop column if exists kv_version;
-- =============================================================================

alter table public.einsatz_kontrollen add column if not exists source_key text;
alter table public.einsatz_kontrollen add column if not exists daten jsonb;
alter table public.einsatz_kontrollen add column if not exists kv_version bigint;
create unique index if not exists einsatz_kontrollen_source_key_idx on public.einsatz_kontrollen (source_key);

create or replace function public.kvs_elkontrolle(p_alt text, p_neu text, p_version bigint, p_key text)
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
      delete from public.einsatz_kontrollen
       where source_key = 'state:elkontrolle|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.einsatz_kontrollen as t
        (woche_tag, block_idx, tag_idx, status, wer, bemerkung, entschieden_am, schicht_id, kv_rest, source_key, daten, kv_version)
      values
        (nullif(split_part(r.eintrag_id, '|', 1), ''), nullif(split_part(r.eintrag_id, '|', 2), '')::int, nullif(split_part(r.eintrag_id, '|', 3), '')::int,
         (e ->> 'status')::public.kontroll_entscheidung, nullif(e ->> 'wer', ''), nullif(e ->> 'bemerkung', ''),
         coalesce(public.kv_ts(e ->> 'ts'), now()),
         (select s.id from public.schichten s
           where s.source_key = 'plan:' || split_part(r.eintrag_id, '|', 1) || ':b' || split_part(r.eintrag_id, '|', 2) || ':t' || split_part(r.eintrag_id, '|', 3)),
         case when jsonb_typeof(e) = 'object' then e - array['status','wer','bemerkung','ts'] else '{}'::jsonb end, 'state:elkontrolle|' || r.eintrag_id, e, p_version)
      on conflict (woche_tag, block_idx, tag_idx) do update set
        status = excluded.status, wer = excluded.wer, bemerkung = excluded.bemerkung,
        entschieden_am = excluded.entschieden_am, schicht_id = excluded.schicht_id,
        kv_rest = excluded.kv_rest, updated_at = now(), source_key = excluded.source_key, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('elkontrolle', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.einsatz_kontrollen t
     where left(t.source_key, 18) = 'state:elkontrolle|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:elkontrolle|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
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
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:elkontrolle'),
  kv as (
    select 'state:elkontrolle|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.einsatz_kontrollen
            where left(source_key, 18) = 'state:elkontrolle|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.einsatz_kontrollen x
                       where x.daten is null or left(coalesce(x.source_key, ''), 18) <> 'state:elkontrolle|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'elkontrolle' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_elkontrolle_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('elkontrolle', 'state:elkontrolle', false, 'kvs_elkontrolle', 'kvs_elkontrolle_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
