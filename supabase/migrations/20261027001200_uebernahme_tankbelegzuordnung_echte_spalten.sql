-- =============================================================================
-- CORRECTIF (27.10.2026, audit W2) — uebernahme_tankbelegzuordnung_kv écrit les
-- colonnes que tankbeleg_zuordnungen A
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : la reprise de
-- 20260912160000 insère dans cinq colonnes qui n'existent pas
-- (baustelle_text, akteur_name, zr_von, zr_bis, freigegeben_von_name) ; elle
-- tombait au premier Beleg (42703). Les colonnes réelles :
--   baustelle_text       → baustelle
--   zr_von / zr_bis      → zeitraum_von / zeitraum_bis (le Leistungszeitraum, §131)
--   freigegeben_von_name → freigegeben_von
--   akteur_name          → aucune colonne : il valait `von` (le même texte), qui est écrit.
-- Rien d'autre ne change (même règle, même source_key, `on conflict do nothing`).
-- Aucune donnée n'est écrite par cette migration : la reprise reste un geste
-- service_role appelé à part.
--
-- ROLLBACK : rejouer la définition de 20260912160000 (lignes 1546 à 1612).
-- =============================================================================

create or replace function public.uebernahme_tankbelegzuordnung_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; beleg text; rec jsonb; z jsonb; m text[]; kk text; n int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:tankbelegzuordnung';
  if v is null or jsonb_typeof(v) <> 'object' then
    return jsonb_build_object('quelle', 'state:tankbelegzuordnung', 'uebersprungen', true);
  end if;

  for beleg, rec in select key, value from jsonb_each(v) loop
    if rec is null or jsonb_typeof(rec) <> 'object' then continue; end if;

    if jsonb_typeof(rec->'ziele') = 'array' then
      -- le rec multi-cibles : autant de lignes que de chantiers touchés
      for z in select value from jsonb_array_elements(public.als_array(rec->'ziele')) loop
        kk := z->>'baustelleKey';
        if coalesce(kk, '') = '' then continue; end if;
        m := regexp_match(kk, '^(.*)\|([0-9]+)$');
        insert into public.tankbeleg_zuordnungen
          (beleg_key, kasten_key, baustelle_key, week_tag, block_index, baustelle, modus,
           anr, zeitraum_von, zeitraum_bis, note, status, automatisch, "von", zugeordnet_am, ts, source_key)
        values (beleg, kk, kk, m[1], nullif(m[2], '')::int, z->>'baustelle',
                -- 12.09.2026 : la table appartient a la migration du Kraftstoff,
                --  dont l'enum nomme « manuell » ce que le LN appelle « direkt ».
                --  On ecrit le mot du proprietaire au lieu d'ajouter un synonyme.
                (case rec->>'modus' when 'anr' then 'anr' else 'zeitraum' end)::public.tankbeleg_zuordnung_modus,
                nullif(rec->>'anr', ''), public.kv_datum(rec->>'zr_von'), public.kv_datum(rec->>'zr_bis'),
                nullif(rec->>'note', ''), 'freigegeben', false,
                coalesce(nullif(rec->>'von', ''), 'SEMIS-213 Reprise'),
                coalesce(public.kv_ts(rec->>'ts'), now()),
                coalesce(public.kv_ts(rec->>'ts'), now()),
                'kv:tankbelegzuordnung:' || beleg || ':' || kk)
        on conflict (source_key) do nothing;
        n := n + 1;
      end loop;
    elsif coalesce(rec->>'baustelleKey', '') <> '' then
      kk := rec->>'baustelleKey';
      m := regexp_match(kk, '^(.*)\|([0-9]+)$');
      insert into public.tankbeleg_zuordnungen
        (beleg_key, kasten_key, baustelle_key, week_tag, block_index, baustelle, modus, note,
         status, automatisch, "von", freigegeben_von, freigegeben_am,
         zugeordnet_am, ts, source_key)
      values (beleg, kk, kk, m[1], nullif(m[2], '')::int, nullif(rec->>'baustelle', ''),
              'manuell', nullif(rec->>'note', ''),
              (case when coalesce((rec->>'automatisch')::boolean, false)
                         and coalesce(rec->>'status', '') <> 'freigegeben'
                    then 'vorschlag' else 'freigegeben' end)::public.tankbeleg_zuordnung_status,
              coalesce((rec->>'automatisch')::boolean, false),
              coalesce(nullif(rec->>'von', ''), 'SEMIS-213 Reprise'),
              nullif(rec->>'freigegebenVon', ''),
              public.kv_ts(rec->>'freigegebenAm'),
              coalesce(public.kv_ts(rec->>'ts'), now()),
              coalesce(public.kv_ts(rec->>'ts'), now()),
              'kv:tankbelegzuordnung:' || beleg || ':' || kk)
      on conflict (source_key) do nothing;
      n := n + 1;
    end if;
  end loop;

  return jsonb_build_object('quelle', 'state:tankbelegzuordnung', 'zuordnungen', n);
end $$;
