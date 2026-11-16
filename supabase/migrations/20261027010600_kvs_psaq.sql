-- =============================================================================
-- PLAN KV, LOT 4 — state:psaq → psa_quittungen (une ligne par quittance PSA)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:psaq = un objet
-- indexé par l'Einsatz (« <semaine>_<bloc>_<jour>_<rang> ») → { ts, name },
-- 8 quittances, v18. La table psa_quittungen existe depuis le 12.09
-- (20260912210000, einsatz_ref unique = « la clef de state:psaq ») et porte
-- 0 ligne ; aucun écrivain de l'application, aucun déclencheur.
--
-- CE QUI CHANGE.
--  · psa_quittungen reçoit `daten` (l'entrée telle que le KV la porte) et
--    `kv_version` ; bestaetigt_am = `ts` lu (l'heure du miroir si `ts` n'est
--    pas une date : la colonne est NOT NULL, `daten` garde l'original),
--    bestaetigt_name = `name`. zuweisung_id / mitarbeiter_id restent vides :
--    le KV ne les porte pas, la reprise d'origine ne les devinait pas non plus.
--  · le miroir ne touche QUE les lignes qu'il a posées (daten non NULL) quand
--    il efface : une quittance saisie par une autre voie ne disparaît pas.
-- Éteint par défaut (app_config.kv_spiegel.psaq). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'psaq';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_psaq_paritaet();
--   drop function if exists public.kvs_psaq(text, text, bigint, text);
--   alter table public.psa_quittungen drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.psa_quittungen add column if not exists daten jsonb;
alter table public.psa_quittungen add column if not exists kv_version bigint;

create or replace function public.kvs_psaq(p_alt text, p_neu text, p_version bigint, p_key text)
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
      delete from public.psa_quittungen
       where einsatz_ref = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      insert into public.psa_quittungen as t (einsatz_ref, bestaetigt_am, bestaetigt_name, daten, kv_version)
      values (r.eintrag_id, coalesce(public.kv_ts(r.daten ->> 'ts'), now()),
              case when jsonb_typeof(r.daten) = 'object' then r.daten ->> 'name' end,
              r.daten, p_version)
      on conflict (einsatz_ref) do update set
        bestaetigt_am = excluded.bestaetigt_am, bestaetigt_name = excluded.bestaetigt_name,
        daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('psaq', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.psa_quittungen t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where n.eintrag_id = t.einsatz_ref);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_psaq(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_psaq_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:psaq'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select einsatz_ref, daten from public.psa_quittungen where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.psa_quittungen where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.einsatz_ref = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.einsatz_ref)),
    'abweichend', (select count(*) from kv join t on t.einsatz_ref = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'psaq' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_psaq_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('psaq', 'state:psaq', false, 'kvs_psaq', 'kvs_psaq_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
