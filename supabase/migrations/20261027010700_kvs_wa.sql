-- =============================================================================
-- PLAN KV, LOT 4 — state:wa → wochenplan_versand (une ligne par envoi du plan)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:wa = 4,7 Ko, v58,
-- un objet « <semaine>_<nomSchluessel> » → horodatage (texte) de l'envoi du
-- Wochenplan par WhatsApp, 77 entrées. La table wochenplan_versand existe
-- depuis le 12.09 (20260912210000, unique (woche_tag, name_schluessel) =
-- exactement la clé du KV coupée au premier « _ ») et porte 0 ligne ; aucun
-- écrivain de l'application, aucun déclencheur.
-- (L'inventaire du 27.10 citait whatsapp_rueckmeldungen : ce sont les
-- RÉPONSES des hommes, d'autres faits, avec leurs déclencheurs de cloche ;
-- state:wa ne porte que l'ENVOI. Rien n'y est écrit.)
--
-- CE QUI CHANGE.
--  · wochenplan_versand reçoit `daten` (la valeur telle que le KV la porte) et
--    `kv_version` ; gesendet_am = la valeur lue comme date (l'heure du miroir
--    sinon : NOT NULL, `daten` garde l'original) ; kanal reste 'whatsapp' ;
--    mitarbeiter_id reste vide (le KV ne porte que la clé du nom).
--  · une clé sans « _ » ne se place pas : notée dans kv_spiegel_fehler.
--  · le miroir n'efface QUE les lignes qu'il a posées (daten non NULL).
-- Éteint par défaut (app_config.kv_spiegel.wa). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'wa';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_wa_paritaet();
--   drop function if exists public.kvs_wa(text, text, bigint, text);
--   alter table public.wochenplan_versand drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.wochenplan_versand add column if not exists daten jsonb;
alter table public.wochenplan_versand add column if not exists kv_version bigint;

create or replace function public.kvs_wa(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt"}]';
  r        record;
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
      delete from public.wochenplan_versand
       where woche_tag || '_' || name_schluessel = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      if position('_' in r.eintrag_id) = 0 then
        raise exception 'kvs_wa : clé sans « _ », ni semaine ni nom' using errcode = '22023';
      end if;
      insert into public.wochenplan_versand as t (woche_tag, name_schluessel, gesendet_am, daten, kv_version)
      values (split_part(r.eintrag_id, '_', 1), substr(r.eintrag_id, position('_' in r.eintrag_id) + 1),
              coalesce(public.kv_ts(r.daten #>> '{}'), now()), r.daten, p_version)
      on conflict (woche_tag, name_schluessel) do update set
        gesendet_am = excluded.gesendet_am, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('wa', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.wochenplan_versand t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n
                        where n.eintrag_id = t.woche_tag || '_' || t.name_schluessel);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_wa(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_wa_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:wa'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select woche_tag || '_' || name_schluessel as kv_id, daten
             from public.wochenplan_versand where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.wochenplan_versand where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.kv_id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.kv_id)),
    'abweichend', (select count(*) from kv join t on t.kv_id = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'wa' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_wa_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('wa', 'state:wa', false, 'kvs_wa', 'kvs_wa_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
