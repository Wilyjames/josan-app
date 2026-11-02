-- =============================================================================
-- PLAN KV, LOT 4 — state:erinner → bestaetigung_erinnerungen (une ligne par relance)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:erinner = {} (v17)
-- — les relances de confirmation du Wochenplan, « <semaine>_<nom> » →
-- [horodatages] (bestaetigung/repository.js, ERINNER_KEY : « stufe = 1 +
-- longueur »). Vide aujourd'hui : la semaine passée a été vidée.
-- La table bestaetigung_erinnerungen existe depuis le 12.09 (20260912140000,
-- unique (woche_tag, namens_schluessel, erinnert_am)) : UNE ligne = UNE
-- relance ; 0 ligne ; aucun écrivain de l'application, aucun déclencheur.
--
-- POURQUOI PAS erinnerungen (20260717100000) : trg_50_tankbeleg_stufe
-- (20260717200001) y fait monter la Stufe des Tankbelege à chaque mise à jour
-- — une règle métier d'un autre module, et la table des relances de la
-- cloche. Rien n'y est écrit.
--
-- CE QUI CHANGE.
--  · bestaetigung_erinnerungen reçoit source_key (« state:erinner|<clé>|<horodatage> »,
--    unique), `daten` et `kv_version` ; woche_tag, namens_schluessel, name,
--    woche_id, mitarbeiter_id suivent la reprise du 12.09
--    (uebernahme_erinnerungen) ; erinnert_am = l'horodatage lu.
--  · une relance qui ne se place pas (horodatage illisible, une autre clé du
--    même homme à la même seconde) est notée dans kv_spiegel_fehler.
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL).
-- Éteint par défaut (app_config.kv_spiegel.erinner). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'erinner';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_erinner_paritaet();
--   drop function if exists public.kvs_erinner(text, text, bigint, text);
--   drop index if exists public.bestaetigung_erinnerungen_source_key_idx;
--   alter table public.bestaetigung_erinnerungen drop column if exists source_key,
--     drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.bestaetigung_erinnerungen add column if not exists source_key text;
alter table public.bestaetigung_erinnerungen add column if not exists daten jsonb;
alter table public.bestaetigung_erinnerungen add column if not exists kv_version bigint;
create unique index if not exists bestaetigung_erinnerungen_source_key_idx
  on public.bestaetigung_erinnerungen (source_key);

create or replace function public.kvs_erinner(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objektliste"}]';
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
      delete from public.bestaetigung_erinnerungen
       where source_key = 'state:erinner|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.bestaetigung_erinnerungen as t
        (woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id, erinnert_am, source_key, daten, kv_version)
      values
        ((select p.id from public.plan_wochen p where p.tag = split_part(split_part(r.eintrag_id, '|', 1), '_', 1)),
         split_part(split_part(r.eintrag_id, '|', 1), '_', 1), public.namens_schluessel(substr(split_part(r.eintrag_id, '|', 1), length(split_part(split_part(r.eintrag_id, '|', 1), '_', 1)) + 2)), substr(split_part(r.eintrag_id, '|', 1), length(split_part(split_part(r.eintrag_id, '|', 1), '_', 1)) + 2),
         (select m.id from public.mitarbeiter m
           where public.namens_schluessel(m.name) = public.namens_schluessel(substr(split_part(r.eintrag_id, '|', 1), length(split_part(split_part(r.eintrag_id, '|', 1), '_', 1)) + 2)) and m.deleted_at is null limit 1),
         (e #>> '{}')::timestamptz, 'state:erinner|' || r.eintrag_id, e, p_version)
      on conflict (source_key) do update set
        woche_id = excluded.woche_id, woche_tag = excluded.woche_tag, namens_schluessel = excluded.namens_schluessel, name = excluded.name, mitarbeiter_id = excluded.mitarbeiter_id, erinnert_am = excluded.erinnert_am, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('erinner', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.bestaetigung_erinnerungen t
     where left(t.source_key, 14) = 'state:erinner|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:erinner|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_erinner(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_erinner_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objektliste"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:erinner'),
  kv as (
    select 'state:erinner|' || e.eintrag_id as sk, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select source_key as sk, daten from public.bestaetigung_erinnerungen
            where left(source_key, 14) = 'state:erinner|' and daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.bestaetigung_erinnerungen x
                       where x.daten is null or left(coalesce(x.source_key, ''), 14) <> 'state:erinner|'),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'abweichend', (select count(*) from kv join t on t.sk = kv.sk where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'erinner' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_erinner_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('erinner', 'state:erinner', false, 'kvs_erinner', 'kvs_erinner_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
