-- =============================================================================
-- PLAN KV, LOT 5 — state:fuelwk → kraftstoff_wochen (une ligne par semaine calculée)
-- =============================================================================
-- FORME (lue dans le code ; mesure Production non refaite dans cette session) :
-- state:fuelwk = { "<semaine>" : { km, l, eur, n, fails, proTag{…},
-- proTagVollstaendig, undatiert, ts } } (lib/geld.js calcFuelWeek, écrit par
-- legacy/App.jsx setFuelwk). Le calcul du carburant d'UNE semaine.
-- La table kraftstoff_wochen existe depuis le 12.09 (20260912180000 §A9,
-- woche_tag en clé primaire) et porte 0 ligne ; trg_90_updated_at seul ;
-- aucun écrivain de l'application.
--
-- CE QUI CHANGE.
--  · kraftstoff_wochen reçoit `daten` (l'entrée, le détail par jour proTag
--    compris) et `kv_version` ; km, liter (l), eur, anzahl (n), ohne_route
--    (fails), undatiert, pro_tag_vollstaendig, berechnet_am (ts) lus.
--  · kraftstoff_tageskosten (le détail par jour) n'est PAS rempli : il reste
--    dans `daten` ; le remplir est le travail de la bascule (un détail que la
--    table enfant reçoit d'un seul écrivain).
--  · le miroir n'efface QUE ses lignes (et, par la cascade de la table, leurs
--    enfants — aucun aujourd'hui).
-- Éteint par défaut (app_config.kv_spiegel.fuelwk). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'fuelwk';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_fuelwk_paritaet();
--   drop function if exists public.kvs_fuelwk(text, text, bigint, text);
--   alter table public.kraftstoff_wochen drop column if exists daten, drop column if exists kv_version;
-- =============================================================================

alter table public.kraftstoff_wochen add column if not exists daten jsonb;
alter table public.kraftstoff_wochen add column if not exists kv_version bigint;

create or replace function public.kvs_fuelwk(p_alt text, p_neu text, p_version bigint, p_key text)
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
      delete from public.kraftstoff_wochen
       where woche_tag = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.kraftstoff_wochen as t
        (woche_tag, km, liter, eur, anzahl, ohne_route, undatiert, pro_tag_vollstaendig, berechnet_am, daten, kv_version)
      values
        (r.eintrag_id, coalesce(case when jsonb_typeof(e -> 'km') = 'number' then (e ->> 'km')::numeric end, 0), coalesce(case when jsonb_typeof(e -> 'l') = 'number' then (e ->> 'l')::numeric end, 0), round(coalesce(case when jsonb_typeof(e -> 'eur') = 'number' then (e ->> 'eur')::numeric end, 0), 2), coalesce(case when jsonb_typeof(e -> 'n') = 'number' then (e ->> 'n')::numeric end, 0)::int, coalesce(case when jsonb_typeof(e -> 'fails') = 'number' then (e ->> 'fails')::numeric end, 0)::int, coalesce(case when jsonb_typeof(e -> 'undatiert') = 'number' then (e ->> 'undatiert')::numeric end, 0)::int,
         coalesce(case when jsonb_typeof(e -> 'proTagVollstaendig') = 'boolean' then (e ->> 'proTagVollstaendig')::boolean end, true),
         coalesce(public.kv_ts(e ->> 'ts'), now()), e, p_version)
      on conflict (woche_tag) do update set
        km = excluded.km, liter = excluded.liter, eur = excluded.eur, anzahl = excluded.anzahl,
        ohne_route = excluded.ohne_route, undatiert = excluded.undatiert,
        pro_tag_vollstaendig = excluded.pro_tag_vollstaendig, berechnet_am = excluded.berechnet_am,
        updated_at = now(), daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('fuelwk', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.kraftstoff_wochen t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where n.eintrag_id = t.woche_tag);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_fuelwk(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fuelwk_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with s as (select '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb as spec),
  q as (select a.value from public.app_state a where a.key = 'state:fuelwk'),
  kv as (
    select e.eintrag_id, e.daten
      from q, s, public.kv4_teile(q.value, s.spec) e
     where public.kv4_lesbar(q.value, s.spec)
  ), t as (select woche_tag as i, daten from public.kraftstoff_wochen where daten is not null)
  select jsonb_build_object(
    'unlesbar', (select count(*) from q, s where not public.kv4_lesbar(q.value, s.spec)),
    'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, s.spec)), 0) from q, s),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'andere_quelle', (select count(*) from public.kraftstoff_wochen where daten is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.i = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.i)),
    'abweichend', (select count(*) from kv join t on t.i = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'fuelwk' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_fuelwk_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fuelwk', 'state:fuelwk', false, 'kvs_fuelwk', 'kvs_fuelwk_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();
