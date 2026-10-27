-- =============================================================================
-- PLAN KV, LOT 4 — state:notifstatus → notification_quittungen
--                  (une ligne par destinataire et par notification)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:notifstatus =
-- 3,6 Ko, v56, { "ma:<id>" | "dispo:<rôle>" : { <notifId> : { g, b } } },
-- 9 destinataires, 46 accusés (g = lu à, b = pris connaissance à) ;
-- l'ancien format global { <notifId> : { g, b } } est encore toléré par le
-- lecteur (modules/notifications/repository.js, statusFuer).
-- La table notification_quittungen existe depuis le 12.09 (20260912200000,
-- unique (notif_source_id, leser)) et porte 0 ligne. Aucun écrivain de
-- l'application : le backend `tables` de la cloche date la lecture SUR la
-- ligne notifications (gelesen_am, bestaetigt_am), pas ici. Un seul
-- déclencheur, trg_90_updated_at : aucune règle métier, aucune cloche.
--
-- CE QUI CHANGE.
--  · notification_quittungen reçoit `daten` ({ g, b } tel que le KV le
--    porte) et `kv_version` ; notif_source_id = l'id de la notification,
--    leser = l'espace du destinataire (« ma:<id> », « dispo:<rôle> », ou
--    « global » pour l'ancien format) ; gelesen_am = g, bestaetigt_am = b
--    (lus comme dates ; `daten` garde l'original) ; notification_id reste
--    vide (la cloche KV n'a pas d'uuid).
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL).
--  · la ligne notifications n'est JAMAIS touchée : aucune cloche ne sonne.
-- Éteint par défaut (app_config.kv_spiegel.notifstatus). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'notifstatus';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_notifstatus_paritaet();
--   drop function if exists public.kvs_notifstatus(text, text, bigint, text);
--   drop function if exists public.kvs_notifstatus_eintraege(text);
--   alter table public.notification_quittungen drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.notification_quittungen add column if not exists daten jsonb;
alter table public.notification_quittungen add column if not exists kv_version bigint;

-- Les accusés d'une valeur KV : (destinataire, notification, { g, b }).
create or replace function public.kvs_notifstatus_eintraege(p_text text)
returns table (leser text, notif_id text, daten jsonb)
language plpgsql
immutable
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  j jsonb;
begin
  if p_text is null then return; end if;
  j := p_text::jsonb;
  if jsonb_typeof(j) = 'null' then return; end if;
  if jsonb_typeof(j) <> 'object' then
    raise exception 'kvs_notifstatus : objet attendu, % lu', jsonb_typeof(j) using errcode = '22023';
  end if;
  return query
    select e.key, i.key, i.value
      from jsonb_each(j) e,
           jsonb_each(case when jsonb_typeof(e.value) = 'object' then e.value else '{}'::jsonb end) i
     where e.key ~ '^(ma:|dispo:|global$)' and jsonb_typeof(e.value) = 'object'
    union all
    select 'global', e.key, e.value
      from jsonb_each(j) e
     where e.key !~ '^(ma:|dispo:|global$)';
end;
$$;
revoke all on function public.kvs_notifstatus_eintraege(text) from public, anon, authenticated;

create or replace function public.kvs_notifstatus(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kvs_notifstatus_eintraege(p_alt)),
         n as materialized (select * from public.kvs_notifstatus_eintraege(p_neu))
    select n.leser, n.notif_id, n.daten, false as weg
      from n left join a on a.leser = n.leser and a.notif_id = n.notif_id
     where a.daten is distinct from n.daten
    union all
    select a.leser, a.notif_id, null::jsonb, true
      from a where not exists (select 1 from n where n.leser = a.leser and n.notif_id = a.notif_id)
  loop
    if r.weg then
      delete from public.notification_quittungen
       where notif_source_id = r.notif_id and leser = r.leser
         and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      insert into public.notification_quittungen as t
        (notif_source_id, leser, gelesen_am, bestaetigt_am, daten, kv_version)
      values (r.notif_id, r.leser,
              case when jsonb_typeof(r.daten) = 'object' then public.kv_ts(r.daten ->> 'g') end,
              case when jsonb_typeof(r.daten) = 'object' then public.kv_ts(r.daten ->> 'b') end,
              r.daten, p_version)
      on conflict (notif_source_id, leser) do update set
        gelesen_am = excluded.gelesen_am, bestaetigt_am = excluded.bestaetigt_am,
        daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('notifstatus', p_key, p_version, left(md5(r.leser || '|' || r.notif_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.notification_quittungen t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kvs_notifstatus_eintraege(p_neu) n
                        where n.leser = t.leser and n.notif_id = t.notif_source_id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_notifstatus(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_notifstatus_lesbar(p_text text)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if p_text is null then return false; end if;
  perform count(*) from public.kvs_notifstatus_eintraege(p_text);
  return true;
exception when others then
  return false;
end;
$$;
revoke all on function public.kvs_notifstatus_lesbar(text) from public, anon, authenticated;

create or replace function public.kvs_notifstatus_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with q as (select a.value from public.app_state a where a.key = 'state:notifstatus'),
  kv as (
    select e.leser, e.notif_id, e.daten
      from q, public.kvs_notifstatus_eintraege(q.value) e
     where public.kvs_notifstatus_lesbar(q.value)
  ), t as (select leser, notif_source_id, daten from public.notification_quittungen where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q where not public.kvs_notifstatus_lesbar(q.value)),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.notification_quittungen where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t
               where t.leser = kv.leser and t.notif_source_id = kv.notif_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv
               where kv.leser = t.leser and kv.notif_id = t.notif_source_id)),
    'abweichend', (select count(*) from kv join t on t.leser = kv.leser and t.notif_source_id = kv.notif_id
                    where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'notifstatus' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_notifstatus_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('notifstatus', 'state:notifstatus', false, 'kvs_notifstatus', 'kvs_notifstatus_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
