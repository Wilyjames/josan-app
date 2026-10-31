-- =============================================================================
-- K4-MA-BESTAETIGUNG-SCHLEIFE (30.10.2026) — LA REPRISE DES CONFIRMATIONS
-- N'ÉCRIT PLUS QUE CE QUI CHANGE.
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 30.10.2026) : un seul Mitarbeiter,
-- 03:00:39–03:01:58Z, 2 inserts + 1149 updates sur schicht_bestaetigungen
-- (et leurs événements d'audit). Aucune boucle côté client : chaque réponse
-- (bestaetigungRepository.antwort → sSet('state:conf2')) déclenche
-- trg_95_kv_spiegel → kvs_bestaetigungen(_voll) → uebernahme_bestaetigungen(),
-- qui reprend TOUTES les entrées de state:conf + state:conf2 (toutes les
-- semaines, tous les hommes) avec un « on conflict do update » SANS condition :
-- chaque ligne reçoit un nouvel updated_at et une ligne event_log {alt, neu}
-- dont seules les dates diffèrent. Coût par clic = O(toutes les réponses
-- jamais données), et il grandit chaque semaine.
--
-- CE QUI CHANGE. La même fonction, la même règle de correspondance, les mêmes
-- valeurs écrites ; chaque « do update » porte une clause WHERE … IS DISTINCT
-- FROM : une ligne identique n'est plus réécrite (ni updated_at, ni audit, ni
-- verrou). Même méthode que 20261022130000 (plan_woche_schreiben). La reprise
-- complète (uebernahme_planung_schichten, backfill) reste idempotente et
-- complète. `create or replace` garde les droits posés en 20260912140000.
--
-- ROLLBACK : rejouer la définition 16.3 de 20260912140000.
-- =============================================================================

create or replace function public.uebernahme_bestaetigungen()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_conf  jsonb;
  v_conf2 jsonb;
  v_k     text;
  v_v     jsonb;
  v_tag   text;
  v_nk    text;
  v_sk    text;
  v_e     jsonb;
  v_n     int := 0;
begin
  perform set_config('josan.intern', 'on', true);
  v_conf  := coalesce(public.kv_json('state:conf'),  '{}'::jsonb);
  v_conf2 := coalesce(public.kv_json('state:conf2'), '{}'::jsonb);

  -- La confirmation de SEMAINE v1 : « iso » ou « iso|whatsapp ».
  for v_k, v_v in select key, value from jsonb_each(v_conf) loop
    if jsonb_typeof(v_v) <> 'string' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      bestaetigt_am, quelle, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(split_part(v_v #>> '{}', '|', 1), '')::timestamptz,
      (case when split_part(v_v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      bestaetigt_am = coalesce(excluded.bestaetigt_am, w.bestaetigt_am),
      quelle = excluded.quelle, updated_at = now()
    where (coalesce(excluded.bestaetigt_am, w.bestaetigt_am), excluded.quelle)
          is distinct from (w.bestaetigt_am, w.quelle);
    v_n := v_n + 1;
  end loop;

  -- L'extension tri-état : la couverture du clic, puis chaque réponse.
  for v_k, v_v in select key, value from jsonb_each(v_conf2) loop
    if jsonb_typeof(v_v) <> 'object' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;

    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      gedeckt_am, gedeckte_schluessel, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(v_v #>> '{gedeckt,am}', '')::timestamptz,
      coalesce((select array_agg(s.value::jsonb #>> '{}')
                from jsonb_array_elements(public.als_array(v_v #> '{gedeckt,schluessel}')) as s), '{}'),
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      gedeckt_am = coalesce(excluded.gedeckt_am, w.gedeckt_am),
      gedeckte_schluessel = case
        when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
        else excluded.gedeckte_schluessel end,
      updated_at = now()
    where (coalesce(excluded.gedeckt_am, w.gedeckt_am),
           case when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
                else excluded.gedeckte_schluessel end)
          is distinct from (w.gedeckt_am, w.gedeckte_schluessel);

    for v_sk, v_e in select key, value from jsonb_each(public.als_objekt(v_v -> 'schichten')) loop
      if jsonb_typeof(v_e) <> 'object' then continue; end if;
      insert into public.schicht_bestaetigungen as b (
        schicht_id, schicht_zeile_id, woche_id, woche_tag, namens_schluessel, name,
        mitarbeiter_id, schicht_key, status, entschieden_am, quelle, grund,
        fingerprint, schnappschuss, stellvertretend, erfasst_von, source_key)
      values (
        (select s.id from public.schichten s
          where s.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':' || split_part(v_sk, ':', 2)),
        (select z.id from public.schicht_zeilen z
          where z.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':'
                               || split_part(v_sk, ':', 2) || ':' || split_part(v_sk, ':', 3)),
        (select p.id from public.plan_wochen p where p.tag = v_tag),
        v_tag, v_nk, substring(v_k from length(v_tag) + 2),
        (select m.id from public.mitarbeiter m
          where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
        v_sk,
        (case when coalesce(v_e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
              then v_e ->> 'st' else 'offen' end)::public.zuweisung_status,
        coalesce(nullif(v_e ->> 'ts', '')::timestamptz, now()),
        (case when coalesce(v_e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
        nullif(btrim(coalesce(v_e ->> 'grund', '')), ''),
        nullif(v_e ->> 'v', ''),
        v_e -> 'snap',
        coalesce((v_e ->> 'stellvertretend')::boolean, false),
        nullif(btrim(coalesce(v_e ->> 'erfasst_von', '')), ''),
        'conf2:' || v_k || '|' || v_sk)
      on conflict (woche_tag, namens_schluessel, schicht_key) do update set
        schicht_id = coalesce(excluded.schicht_id, b.schicht_id),
        schicht_zeile_id = coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
        woche_id = coalesce(excluded.woche_id, b.woche_id),
        mitarbeiter_id = coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
        status = excluded.status, entschieden_am = excluded.entschieden_am,
        quelle = excluded.quelle, grund = excluded.grund,
        fingerprint = excluded.fingerprint, schnappschuss = excluded.schnappschuss,
        stellvertretend = excluded.stellvertretend, erfasst_von = excluded.erfasst_von,
        updated_at = now()
      where (coalesce(excluded.schicht_id, b.schicht_id), coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
             coalesce(excluded.woche_id, b.woche_id), coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
             -- une entrée sans `ts` prend now() à l'insertion : relue, elle ne change pas.
             excluded.status, coalesce(nullif(v_e ->> 'ts', '')::timestamptz, b.entschieden_am),
             excluded.quelle, excluded.grund, excluded.fingerprint, excluded.schnappschuss, excluded.stellvertretend, excluded.erfasst_von)
            is distinct from
            (b.schicht_id, b.schicht_zeile_id, b.woche_id, b.mitarbeiter_id,
             b.status, b.entschieden_am,
             b.quelle, b.grund, b.fingerprint, b.schnappschuss, b.stellvertretend, b.erfasst_von);
      v_n := v_n + 1;
    end loop;
  end loop;

  perform set_config('josan.intern', '', true);
  return v_n;
end $$;
