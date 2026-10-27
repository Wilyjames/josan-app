-- =============================================================================
-- PLAN KV, STUFE C — state:tankbelegzuordnung → tankbeleg_zuordnungen
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:tankbelegzuordnung
-- v3, 0,2 Ko, 1 Beleg (forme simple : baustelle, baustelleKey
-- « <semaine>|<bloc> », note, ts, von). tankbeleg_zuordnungen : 0 ligne,
-- classe `betrieb` (la sortie d'usine vide la clé : la table suit),
-- déclencheurs trg_04_created_by, trg_90_updated_at, trg_99_audit.
--
-- LA CORRESPONDANCE est celle de la reprise uebernahme_tankbelegzuordnung_kv
-- (20260912160000) : les deux formes (multi-cibles `ziele[]`, ou une cible
-- `baustelleKey`), une ligne par chantier touché, source_key
-- « kv:tankbelegzuordnung:<beleg>:<kasten> », le lien au Beleg par `beleg_key`
-- (l'uuid se remplit quand le Beleg passe — même règle que la reprise). Un
-- Beleg changé est réécrit EN ENTIER : ses cibles absentes partent.
-- CONSTAT : la reprise écrit cinq colonnes que la table N'A PAS (mesuré en
-- Production : baustelle_text, akteur_name, zr_von, zr_bis,
-- freigegeben_von_name) — elle tomberait au premier Beleg. Le miroir écrit les
-- colonnes réelles : baustelle, zeitraum_von, zeitraum_bis, freigegeben_von ;
-- « akteur_name » n'a pas de colonne (il valait `von`, qui est écrit).
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'tankbelegzuordnung';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_tankbelegzuordnung_paritaet();
--   drop function if exists public.kvs_tankbelegzuordnung(text, text, bigint, text);
--   drop function if exists public.kvs_tbz_zeilen(text, jsonb);
-- =============================================================================

-- Les lignes qu'un Beleg du KV doit avoir, dans la forme de la reprise.
create or replace function public.kvs_tbz_zeilen(p_beleg text, p_rec jsonb)
returns table (source_key text, kasten_key text, week_tag text, block_index int, baustelle_text text,
               modus public.tankbeleg_zuordnung_modus, anr text, zr_von date, zr_bis date, note text,
               status public.tankbeleg_zuordnung_status, automatisch boolean, akteur_name text, von text,
               freigegeben_von_name text, freigegeben_am timestamptz, ts timestamptz)
language sql
stable
set search_path = public, pg_temp
as $$
  select 'kv:tankbelegzuordnung:' || p_beleg || ':' || (z ->> 'baustelleKey'), z ->> 'baustelleKey',
         (regexp_match(z ->> 'baustelleKey', '^(.*)\|([0-9]+)$'))[1],
         nullif((regexp_match(z ->> 'baustelleKey', '^(.*)\|([0-9]+)$'))[2], '')::int,
         z ->> 'baustelle',
         (case p_rec ->> 'modus' when 'anr' then 'anr' else 'zeitraum' end)::public.tankbeleg_zuordnung_modus,
         nullif(p_rec ->> 'anr', ''), public.kv_datum(p_rec ->> 'zr_von'), public.kv_datum(p_rec ->> 'zr_bis'),
         nullif(p_rec ->> 'note', ''), 'freigegeben'::public.tankbeleg_zuordnung_status, false,
         coalesce(nullif(p_rec ->> 'von', ''), 'SEMIS-213 Reprise'), coalesce(nullif(p_rec ->> 'von', ''), 'SEMIS-213 Reprise'),
         null::text, null::timestamptz, coalesce(public.kv_ts(p_rec ->> 'ts'), now())
    from jsonb_array_elements(public.als_array(p_rec -> 'ziele')) z
   where jsonb_typeof(p_rec -> 'ziele') = 'array' and coalesce(z ->> 'baustelleKey', '') <> ''
  union all
  select 'kv:tankbelegzuordnung:' || p_beleg || ':' || (p_rec ->> 'baustelleKey'), p_rec ->> 'baustelleKey',
         (regexp_match(p_rec ->> 'baustelleKey', '^(.*)\|([0-9]+)$'))[1],
         nullif((regexp_match(p_rec ->> 'baustelleKey', '^(.*)\|([0-9]+)$'))[2], '')::int,
         nullif(p_rec ->> 'baustelle', ''), 'manuell'::public.tankbeleg_zuordnung_modus, null, null, null,
         nullif(p_rec ->> 'note', ''),
         (case when coalesce((p_rec ->> 'automatisch')::boolean, false) and coalesce(p_rec ->> 'status', '') <> 'freigegeben'
               then 'vorschlag' else 'freigegeben' end)::public.tankbeleg_zuordnung_status,
         coalesce((p_rec ->> 'automatisch')::boolean, false),
         nullif(p_rec ->> 'von', ''), coalesce(nullif(p_rec ->> 'von', ''), 'SEMIS-213 Reprise'),
         nullif(p_rec ->> 'freigegebenVon', ''), public.kv_ts(p_rec ->> 'freigegebenAm'),
         coalesce(public.kv_ts(p_rec ->> 'ts'), now())
   where jsonb_typeof(p_rec) = 'object' and jsonb_typeof(p_rec -> 'ziele') is distinct from 'array'
     and coalesce(p_rec ->> 'baustelleKey', '') <> ''
$$;
revoke all on function public.kvs_tbz_zeilen(text, jsonb) from public, anon, authenticated;

create or replace function public.kvs_tankbelegzuordnung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    text := case when p_alt is not null and public.kv_lesbar(p_alt, 'objekt') then p_alt end;
  r        record;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
  v_n      int;
begin
  if p_neu is not null and not public.kv_lesbar(p_neu, 'objekt') then
    raise exception 'kvs_tankbelegzuordnung : objet attendu' using errcode = '22023';
  end if;
  for r in select * from public.kv_aenderungen(v_alt, p_neu, 'objekt') loop
    begin
      delete from public.tankbeleg_zuordnungen t
       where t.beleg_key = r.eintrag_id and t.source_key like 'kv:tankbelegzuordnung:%'
         and (r.weg or t.source_key not in (select z.source_key from public.kvs_tbz_zeilen(r.eintrag_id, r.daten) z));
      get diagnostics v_n = row_count;
      v_weg := v_weg + v_n;
      if r.weg then continue; end if;
      insert into public.tankbeleg_zuordnungen as t
        (beleg_key, kasten_key, baustelle_key, week_tag, block_index, baustelle, modus, anr, zeitraum_von, zeitraum_bis,
         note, status, automatisch, "von", freigegeben_von, freigegeben_am, zugeordnet_am, ts, source_key)
      select r.eintrag_id, z.kasten_key, z.kasten_key, z.week_tag, z.block_index, z.baustelle_text, z.modus, z.anr,
             z.zr_von, z.zr_bis, z.note, z.status, z.automatisch, z.von, z.freigegeben_von_name,
             z.freigegeben_am, z.ts, z.ts, z.source_key
        from public.kvs_tbz_zeilen(r.eintrag_id, r.daten) z
      on conflict (source_key) do update set
        baustelle = excluded.baustelle, modus = excluded.modus, anr = excluded.anr,
        zeitraum_von = excluded.zeitraum_von, zeitraum_bis = excluded.zeitraum_bis, note = excluded.note,
        status = excluded.status, automatisch = excluded.automatisch, "von" = excluded."von",
        freigegeben_von = excluded.freigegeben_von, freigegeben_am = excluded.freigegeben_am,
        zugeordnet_am = excluded.zugeordnet_am, ts = excluded.ts
      where (t.baustelle, t.modus, t.anr, t.zeitraum_von, t.zeitraum_bis, t.note, t.status, t.automatisch,
             t."von", t.freigegeben_von, t.freigegeben_am, t.ts)
            is distinct from
            (excluded.baustelle, excluded.modus, excluded.anr, excluded.zeitraum_von, excluded.zeitraum_bis, excluded.note,
             excluded.status, excluded.automatisch, excluded."von", excluded.freigegeben_von,
             excluded.freigegeben_am, excluded.ts);
      get diagnostics v_n = row_count;
      v_schr := v_schr + v_n;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('tankbelegzuordnung', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate,
              'attribution refusée (message non gardé : donnée personnelle)');
    end;
  end loop;
  if v_alt is null and p_neu is not null then
    delete from public.tankbeleg_zuordnungen t
     where t.source_key like 'kv:tankbelegzuordnung:%'
       and not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n where n.eintrag_id = t.beleg_key);
    get diagnostics v_n = row_count;
    v_weg := v_weg + v_n;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_tankbelegzuordnung(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_tankbelegzuordnung_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select z.*
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e, public.kvs_tbz_zeilen(e.eintrag_id, e.daten) z
     where a.key = 'state:tankbelegzuordnung' and public.kv_lesbar(a.value, 'objekt')
  ), t as (select * from public.tankbeleg_zuordnungen where source_key like 'kv:tankbelegzuordnung:%')
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:tankbelegzuordnung' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.source_key = kv.source_key)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.source_key = t.source_key)),
    'abweichend', (select count(*) from kv join t on t.source_key = kv.source_key
                    where (t.note, t.status, t."von", t.baustelle) is distinct from
                          (kv.note, kv.status, kv.von, kv.baustelle_text)),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'tankbelegzuordnung' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_tankbelegzuordnung_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('tankbelegzuordnung', 'state:tankbelegzuordnung', false, 'kvs_tankbelegzuordnung', 'kvs_tankbelegzuordnung_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
