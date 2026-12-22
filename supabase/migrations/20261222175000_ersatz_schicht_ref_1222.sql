-- =============================================================================
-- 20261222175000 · C2-SIM-KERN (22.12.2026, compte 2, ordre COORD2) — un Ausfall né d'une absence trouve enfin ses remplaçants.
-- Clé NEUVE read_from["fix:ersatz_schicht_ref_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/fix-ersatz-schicht-ref-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en prod.
--
-- CONSTAT (vu par C2-PLAN-ABNAHME sur h90) : le même fait « ausfall » a deux auteurs, et deux empreintes.
--   · le Wochenplan (zwilling_ausfall_melden, zwillingZustand/ausfall.js) hache la CASE : « <semaine>|<jour>|b<bloc>:t<jour>:p<ligne> » ;
--   · le déclencheur d'absence (n3_abwesenheit_ausfall, 20261213731400) hache la SCHICHT : « schicht:<semaine>|<bloc>|<jour> ».
--   zwilling_ersatz_fuer_fakt ne cherche que la première : toute Krankmeldung rendait « zelle_unbekannt », zéro option.
-- CORRECTIF (clé AN) : la seconde empreinte est cherchée aussi. Dans la Schicht trouvée, la première case à remplacer (personne
--   absente ce jour-là, puis Funktion sans personne) passe par zwilling_ersatz_optionen, inchangé. `luecken` : combien de cases.
--   Plus aucune case à remplacer : grund « wieder_besetzt ».
-- AUS : même sortie qu'avant. Lecture seule. Droits et gardes inchangés ; deux aides neuves, fermées au client.
-- ROLLBACK : supabase/rollback/20261222175000_ersatz_schicht_ref_1222_inverse.sql.
-- BANC : src/__tests__/c2-ersatz-schicht-1222/ersatz-schicht-1222-pglite.test.js
-- =============================================================================

-- La clé (AUS par défaut) ; fermée au client.
create or replace function public.ersatz_schicht_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'fix:ersatz_schicht_ref_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.ersatz_schicht_1222_an() from public, anon, authenticated;
grant execute on function public.ersatz_schicht_1222_an() to service_role;

-- Les cases à remplacer d'une Schicht : d'abord celles dont la personne EN VIGUEUR (abgerechnet, sinon gemeldet : la règle de
-- zwilling_ersatz_optionen) est absente ce jour-là (mêmes états d'Antrag que n3_abwesenheit_ausfall), puis les cases qui ont une
-- Funktion mais personne. → les numéros de ligne, jamais un nom ni un motif. Fermée au client.
create or replace function public.ersatz_schicht_1222_luecken(p_zeilen jsonb, p_d int, p_tag date)
returns int[] language plpgsql stable security definer set search_path = '' as $$
declare
  v_antr jsonb;
begin
  v_antr := public.zwilling_q6_json((select s.value from public.app_state s where s.key = 'state:antraege'));
  if coalesce(jsonb_typeof(v_antr), '') <> 'array' then v_antr := '[]'::jsonb; end if;
  return coalesce((
    with z as (
      select (r.n - 1)::int as pi, public._uk_js_clean(public._uk_js_text(r.y -> p_d -> 0)) as funk,
             case when public._uk_js_clean(public._uk_js_text(r.y -> p_d -> 2)) <> '' then public._uk_js_clean(public._uk_js_text(r.y -> p_d -> 2))
                  else public._uk_js_clean(public._uk_js_text(r.y -> p_d -> 1)) end as nm,
             case when public._uk_js_clean(public._uk_js_text(r.y -> p_d -> 2)) <> '' then public._uk_js_clean(public._uk_js_text(r.y -> p_d -> 5))
                  else public._uk_js_clean(public._uk_js_text(r.y -> p_d -> 4)) end as mid
        from jsonb_array_elements(case when jsonb_typeof(p_zeilen) = 'array' then p_zeilen else '[]'::jsonb end) with ordinality r(y, n)
       where jsonb_typeof(r.y) = 'array' and jsonb_typeof(r.y -> p_d) = 'array'
    ), a as (
      select public._uk_js_clean(coalesce(nullif(public._uk_js_clean(e.v ->> 'maId'), ''), e.v ->> 'mitarbeiterId', '')) as mk,
             lower(regexp_replace(public._uk_js_clean(coalesce(e.v ->> 'name', '')), '\s+', ' ', 'g')) as nk
        from jsonb_array_elements(v_antr) e(v)
       where jsonb_typeof(e.v) = 'object' and coalesce(e.v ->> 'deletedAt', '') = ''
         and ((e.v ->> 'typ' = 'krank' and e.v ->> 'status' in ('eingereicht', 'beantragt', 'in_pruefung', 'pruefung', 'rueckfrage', 'genehmigt'))
              or (e.v ->> 'typ' in ('urlaub', 'abwesend') and e.v ->> 'status' = 'genehmigt'))
         and public.zwilling_datum_sicher(left(e.v ->> 'von', 10)) <= p_tag
         and public.zwilling_datum_sicher(left(coalesce(nullif(e.v ->> 'bis', ''), e.v ->> 'von'), 10)) >= p_tag
         -- deux identifiants différents : personne de sûr, écarté (comme le déclencheur)
         and not (coalesce(btrim(e.v ->> 'maId'), '') <> '' and coalesce(btrim(e.v ->> 'mitarbeiterId'), '') <> '' and btrim(e.v ->> 'maId') <> btrim(e.v ->> 'mitarbeiterId'))
    ), l as (
      select z.pi, case when z.nm = '' then 2 else 1 end as rang from z
       where (z.nm = '' and z.funk <> '')
          or (z.nm <> '' and exists (select 1 from a where case when a.mk <> '' and z.mid <> '' then a.mk = z.mid
                                                               else a.nk <> '' and a.nk = lower(regexp_replace(z.nm, '\s+', ' ', 'g')) end))
    )
    select array_agg(l.pi order by l.rang, l.pi) from l), '{}'::int[]);
end;
$$;
revoke all on function public.ersatz_schicht_1222_luecken(jsonb, int, date) from public, anon, authenticated;
grant execute on function public.ersatz_schicht_1222_luecken(jsonb, int, date) to service_role;

-- zwilling_ersatz_fuer_fakt : le corps EN VIGUEUR (20261213640300) à l'octet + les lignes « ERSATZ-SCHICHT 1222 ».
create or replace function public.zwilling_ersatz_fuer_fakt(p_fakt text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_f    public.zwilling_fakten%rowtype;
  v_tag  date;
  v_wt   text;
  v_roh  text;
  v_w    jsonb;
  v_mon  date;
  v_d    int;
  v_b    record;
  v_r    record;
  v_l    int[];    -- ERSATZ-SCHICHT 1222
  v_erg  jsonb;    -- ERSATZ-SCHICHT 1222
begin
  perform public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if coalesce(p_fakt, '') = '' or char_length(p_fakt) > 200 then raise exception 'Ungültige Angabe' using errcode = '22023'; end if;
  select * into v_f from public.zwilling_fakten where id = p_fakt;
  if not found or v_f.regel is distinct from 'ausfall' or v_f.objekt_art is distinct from 'schicht' then
    return jsonb_build_object('grund', 'kein_ausfall', 'optionen', '[]'::jsonb);
  end if;
  v_tag := coalesce(v_f.frist, case when coalesce(v_f.daten ->> 'tag', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then (v_f.daten ->> 'tag')::date end);
  if v_tag is null then return jsonb_build_object('grund', 'zelle_unbekannt', 'optionen', '[]'::jsonb); end if;
  -- les semaines candidates : plan:index ∪ plan_wochen (lundi dans les 7 jours) ; chacune par sa copie plan:week:<tag>
  for v_wt in
    select distinct x from (
      select x #>> '{}' as x from jsonb_array_elements(
        case when (select jsonb_typeof(public.zwilling_q6_json(s.value)) from public.app_state s where s.key = 'plan:index') = 'array'
             then (select public.zwilling_q6_json(s.value) from public.app_state s where s.key = 'plan:index') else '[]'::jsonb end) x
       where jsonb_typeof(x) in ('string', 'number')
      union all
      select pw.tag from public.plan_wochen pw where pw.deleted_at is null and pw.monday between v_tag - 6 and v_tag) q
    where x is not null
  loop
    select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_wt;
    continue when v_roh is null;
    v_mon := public._uk_js_berlin_tag(substring(v_roh from '"monday"\s*:\s*"([^"]*)"'));
    continue when v_mon is null or v_tag < v_mon or v_tag > v_mon + 6;
    v_w := public.zwilling_q6_json(v_roh);
    continue when coalesce(jsonb_typeof(v_w), '') <> 'object' or coalesce(jsonb_typeof(v_w -> 'blocks'), '') <> 'array';
    v_d := v_tag - v_mon;
    for v_b in select (n - 1)::int as bi, x from jsonb_array_elements(v_w -> 'blocks') with ordinality b(x, n) loop
      continue when coalesce(jsonb_typeof(v_b.x), '') <> 'object' or coalesce(jsonb_typeof(v_b.x -> 'p'), '') <> 'array';
      for v_r in select (n - 1)::int as pi from jsonb_array_elements(v_b.x -> 'p') with ordinality r(y, n) loop
        if public.zwilling_q6_kurz_hash(v_wt || '|' || v_d || '|b' || v_b.bi || ':t' || v_d || ':p' || v_r.pi) = v_f.objekt_ref then
          return public.zwilling_ersatz_optionen(v_wt, v_b.bi, v_d, v_r.pi) || jsonb_build_object('fakt', v_f.id);
        end if;
      end loop;
      -- ERSATZ-SCHICHT 1222 : le fait nomme la Schicht entière (« schicht:<semaine>|<bloc>|<jour> », n3_abwesenheit_ausfall)
      if public.ersatz_schicht_1222_an() and public.zwilling_q6_kurz_hash('schicht:' || v_wt || '|' || v_b.bi || '|' || v_d) = v_f.objekt_ref then
        v_l := public.ersatz_schicht_1222_luecken(v_b.x -> 'p', v_d, v_tag);
        if cardinality(v_l) = 0 then
          return jsonb_build_object('grund', 'wieder_besetzt', 'optionen', '[]'::jsonb, 'fakt', v_f.id);
        end if;
        v_erg := public.zwilling_ersatz_optionen(v_wt, v_b.bi, v_d, v_l[1]);
        return v_erg || jsonb_build_object('fakt', v_f.id, 'luecken', cardinality(v_l));
      end if;
    end loop;
  end loop;
  return jsonb_build_object('grund', 'zelle_unbekannt', 'optionen', '[]'::jsonb, 'fakt', v_f.id);
end;
$$;
revoke all on function public.zwilling_ersatz_fuer_fakt(text) from public, anon;
grant execute on function public.zwilling_ersatz_fuer_fakt(text) to authenticated, service_role;
