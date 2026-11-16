-- =============================================================================
-- PLAN KV, LOT 5 — state:ist → ist_zeiten (une ligne par heure réelle saisie)
-- =============================================================================
-- FORME (lue dans le code ; la mesure en Production n'a pas pu être refaite
-- dans cette session — la parité du déploiement la donnera) : state:ist =
-- { "<semaine>_<bloc>_<jour>_<pos>" : { von, bis, st, ts, plan, pause, … } }
-- (zeitbefund/repository.js : spiegelEintrag("state:ist", ortSchluessel, …)).
-- L'inventaire du 27.10 : 277 écritures.
-- La table ist_zeiten existe depuis le 12.09 (20260912150000, unique
-- (woche_tag, block_idx, tag_idx, pos_idx)) ; aucun déclencheur, aucun
-- écrivain de l'application ; la reprise w477 (20261008100000 §3) y écrit
-- déjà en upsert : le miroir suit EXACTEMENT sa correspondance.
--
-- CE QUI CHANGE.
--  · ist_zeiten reçoit source_key (« state:ist|<clé> », unique), `daten` et
--    `kv_version` ; la ligne se retrouve par la clé naturelle de la table
--    (une ligne déjà reprise par w477 est reprise à son compte, pas doublée) ;
--    von, bis, status (st, 'offen' par défaut), motiv, plan_minuten, gemeldet_am,
--    schicht_id (schichten.source_key) et kv_rest suivent la reprise.
--  · une case hors forme (clé sans « _b_t_p », heure hors HH:MM, statut hors
--    enum, refus sans motif) est notée dans kv_spiegel_fehler.
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL).
-- Éteint par défaut (app_config.kv_spiegel.ist). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'ist';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_ist_paritaet();
--   drop function if exists public.kvs_ist(text, text, bigint, text);
--   drop index if exists public.ist_zeiten_source_key_idx;
--   alter table public.ist_zeiten drop column if exists source_key, drop column if exists daten,
--     drop column if exists kv_version;
-- =============================================================================

alter table public.ist_zeiten add column if not exists source_key text;
alter table public.ist_zeiten add column if not exists daten jsonb;
alter table public.ist_zeiten add column if not exists kv_version bigint;
create unique index if not exists ist_zeiten_source_key_idx on public.ist_zeiten (source_key);

create or replace function public.kvs_ist(p_alt text, p_neu text, p_version bigint, p_key text)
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
      delete from public.ist_zeiten
       where source_key = 'state:ist|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.ist_zeiten as t
        (woche_tag, block_idx, tag_idx, pos_idx, von, bis, status, motiv, plan_minuten, gemeldet_am, schicht_id, kv_rest, source_key, daten, kv_version)
      values
        ((regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1], (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int, (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int, (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int,
         nullif(e ->> 'von', ''), nullif(e ->> 'bis', ''),
         coalesce(nullif(e ->> 'st', ''), 'offen')::public.ist_status, nullif(e ->> 'motiv', ''),
         case when (e ->> 'plan') ~ '^-?[0-9]+$' then (e ->> 'plan')::int end,
         coalesce(public.kv_ts(e ->> 'ts'), now()),
         (select s.id from public.schichten s
           where s.source_key = 'plan:' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1] || ':b' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2] || ':t' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]),
         case when jsonb_typeof(e) = 'object' then e - array['von','bis','st','motiv','plan','ts'] else '{}'::jsonb end, 'state:ist|' || r.eintrag_id, e, p_version)
      on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
        von = excluded.von, bis = excluded.bis, status = excluded.status, motiv = excluded.motiv,
        plan_minuten = excluded.plan_minuten, gemeldet_am = excluded.gemeldet_am,
        schicht_id = excluded.schicht_id, kv_rest = excluded.kv_rest, updated_at = now(), source_key = excluded.source_key, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('ist', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.ist_zeiten t
     where left(t.source_key, 10) = 'state:ist|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:ist|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_ist(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_ist_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:ist'),
  kv as (
    select 'state:ist|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.ist_zeiten
            where left(source_key, 10) = 'state:ist|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.ist_zeiten x
                       where x.daten is null or left(coalesce(x.source_key, ''), 10) <> 'state:ist|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'ist' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_ist_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('ist', 'state:ist', false, 'kvs_ist', 'kvs_ist_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
