-- =============================================================================
-- 20261222100000 · C2-VITESSE (22.12.2026, compte 2) — LA SELBSTSTÄNDIGKEIT ET L'AUTONOMIE UNIFIÉE LISENT LE CATALOGUE EN UNE REQUÊTE.
-- Clé NEUVE read_from["perf:zwilling_satz_1221"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-zwilling-satz-1221.md.
-- ÉCRITE SEULEMENT : COORD2 l'applique (staging puis prod) et mesure.
--
-- CONSTAT (prod 21.12 au soir, appel direct) : zwilling_selbststaendigkeit_lesen ≈ 1 390 ms ; zwilling_autonomie_einheitlich ≈ 556 ms.
-- CAUSE (banc PGlite, monde inventé grossi, 1 535 lignes de catalogue dont 765 « aktion », clés de prod AN) :
--   · zwilling_selbststaendigkeit_lesen appelle zwilling_selbst_bereich(id) 765 fois (comptes par Bereich), puis
--     zwilling_selbst_vorschau() l'appelle encore 765 fois avec zwilling_autonomie_grenze(id) : 3 × 765 appels de fonctions
--     SECURITY DEFINER + search_path (jamais « inlinées », replanifiées à chaque appel) ; ≈ 200 + 300 ms au banc.
--   · zwilling_autonomie_einheitlich (branche einheitlich_ensemble_1217, AN en prod) appelle encore zwilling_netz_stufe(id)
--     (plpgsql : to_regclass + lecture de clé + requête) sur les 1 535 lignes : ≈ 230 ms des ≈ 300 ms au banc.
-- CORRECTION (clé AN seulement) : une fonction ensembliste zwilling_katalog_satz_1221() rend, pour TOUT le catalogue en une
--   requête, la même valeur que zwilling_selbst_bereich(id), zwilling_autonomie_grenze(id) et zwilling_netz_stufe(id) (mêmes
--   expressions, clés et réglages lus UNE fois — ces fonctions sont STABLE ou à cache par instruction, donc la même valeur
--   dans l'instruction). zwilling_selbst_vorschau_satz_1221() = zwilling_selbst_vorschau() avec ces trois colonnes jointes.
--   Pas de table d'état, rien à tenir à jour, aucune donnée périmée possible.
-- AUS : les corps d'hier, recopiés à l'octet après la ligne de clé (20261219650000 et 20261217100000).
-- ADDITIF : 3 fonctions neuves (service_role seulement), 2 fonctions redéfinies (même signature, SECURITY DEFINER,
-- search_path '', mêmes droits). Aucune table, aucune donnée, aucune table de paie lue.
-- ROLLBACK : supabase/rollback/20261222100000_perf_zwilling_satz_1221_inverse.sql.
-- BANC : src/__tests__/c2-vitesse-1221/zwilling-satz-1221-pglite.test.js (même sortie à l'octet AN/AUS, temps, inverse).
-- =============================================================================

create or replace function public.perf_zwilling_satz_1221_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:zwilling_satz_1221' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_zwilling_satz_1221_an() from public, anon, authenticated;
grant execute on function public.perf_zwilling_satz_1221_an() to service_role;

-- Pour chaque ligne du catalogue : bereich = zwilling_selbst_bereich(id), grenze = zwilling_autonomie_grenze(id),
-- netz = zwilling_netz_stufe(id). Mêmes expressions ; les CASE gardent l'ordre d'évaluation (stufe5_schwelle seulement
-- quand la branche est atteinte).
create or replace function public.zwilling_katalog_satz_1221()
returns table (id text, bereich text, grenze int, netz int)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_tx boolean := public.zwilling_autopilot_tx();
  v_s5 boolean := public.zwilling_stufe5_tx();
  v_lohn int := public.vernetzung_schutz_wert('V3.zeile.lohn', 1);
  v_anker int := public.vernetzung_schutz_wert('V3.zeile.lohn_anker', 2);
  v_geld int := public.vernetzung_schutz_wert('V3.zeile.geld', 3);
  v_netz boolean := to_regclass('public.netz_motor_stufen') is not null;
  v_od boolean := false;   -- COORD2 h84 : fix:autonomie_ohne_deckel_1221 (posée le 21.12, zwilling_autonomie_grenze sans plafond quand AN)
begin
  if to_regprocedure('public.autonomie_ohne_deckel_tx()') is not null then execute 'select public.autonomie_ohne_deckel_tx()' into v_od; end if;
  if v_netz then
    return query
    with n as (select a.katalog_id, max(s.stufe) st from public.netz_motor_stufen s
                 join public.zwilling_anker a on a.art = 'modell' and a.element = s.element
                where s.art = 'ablauf' group by a.katalog_id)
    select k.id,
           case when coalesce(k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch')
                              or k.id = any (array['6d7add5cc7'])
                              or exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id
                                           and a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)'), false)
                then 'projekte' else k.domaene end,
           case
             when v_od and v_s5 and public.zwilling_stufe5_schwelle(k.id) is not null then 5
             when v_od then 4
             when k.modul = 'lohn' then v_lohn
             when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                           and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then v_anker
             when not v_tx and k.domaene = 'geld' then v_geld
             when v_s5 and public.zwilling_stufe5_schwelle(k.id) is not null then 5
             else 4 end,
           n.st
      from public.zwilling_katalog k left join n on n.katalog_id = k.id;
  else
    return query
    select k.id,
           case when coalesce(k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch')
                              or k.id = any (array['6d7add5cc7'])
                              or exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id
                                           and a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)'), false)
                then 'projekte' else k.domaene end,
           case
             when v_od and v_s5 and public.zwilling_stufe5_schwelle(k.id) is not null then 5
             when v_od then 4
             when k.modul = 'lohn' then v_lohn
             when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                           and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then v_anker
             when not v_tx and k.domaene = 'geld' then v_geld
             when v_s5 and public.zwilling_stufe5_schwelle(k.id) is not null then 5
             else 4 end,
           null::int
      from public.zwilling_katalog k;
  end if;
end;
$$;
revoke all on function public.zwilling_katalog_satz_1221() from public, anon, authenticated;
grant execute on function public.zwilling_katalog_satz_1221() to service_role;

-- zwilling_selbst_vorschau() (20261219670000), bereich et grenze lus dans zwilling_katalog_satz_1221().
create or replace function public.zwilling_selbst_vorschau_satz_1221()
returns jsonb language sql stable security definer set search_path = '' as $$
  with e as materialized (select public.zwilling_selbst_eigene_an() an, public.zwilling_selbst_stopp_deckel_an() deckel),
  z as materialized (
    select k.id, k.modul, k.herkunft, sz.bereich b,
           exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                   and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) paie,
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) zeile,
           sz.grenze grenze
      from public.zwilling_katalog k
      join public.zwilling_katalog_satz_1221() sz on sz.id = k.id
     where k.art = 'aktion'
  ), bw as materialized (
    select x.b, public.zwilling_selbst_wert(x.b) bw from (select distinct z.b from z) x
  ), w as materialized (
    select z.*, bw.bw from z left join bw on bw.b = z.b
  ), g as (
    select n.n, w.*, e.an,
           least(coalesce(w.zeile, case when w.herkunft = 'inhaberin' and not e.an then 2 end, w.bw, n.n), w.grenze, case when e.deckel and w.bw = 1 then 1 else 5 end) s
      from w cross join generate_series(1, 5) n(n) cross join e
  ), r as (
    select g.*, case when s >= 4 then null
                     when modul = 'lohn' or paie then 'lohn'
                     when herkunft = 'inhaberin' and not an then 'eigene'
                     when zeile is not null then 'zeilen'
                     when b = 'projekte' then 'projekte'
                     when bw is not null then 'bereich'
                     else 'stufe' end grund
      from g
  )
  select jsonb_agg(x.j order by x.n) from (
    select n, jsonb_build_object('stufe', n, 'aktionen', count(*),
      'allein', count(*) filter (where s >= 4), 'nach_ja', count(*) filter (where s = 3), 'vorschlag', count(*) filter (where s <= 2),
      'bleiben', count(*) filter (where s < 4),
      'warum', jsonb_build_object('lohn', count(*) filter (where grund = 'lohn'), 'projekte', count(*) filter (where grund = 'projekte'),
                                  'eigene', count(*) filter (where grund = 'eigene'), 'zeilen', count(*) filter (where grund = 'zeilen'),
                                  'bereich', count(*) filter (where grund = 'bereich'), 'stufe', count(*) filter (where grund = 'stufe'))) j
      from r group by n) x;
$$;
revoke all on function public.zwilling_selbst_vorschau_satz_1221() from public, anon, authenticated;
grant execute on function public.zwilling_selbst_vorschau_satz_1221() to service_role;

create or replace function public.zwilling_selbststaendigkeit_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_global int;
  v_vorschau jsonb;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_autopilot_an() then
    raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000';
  end if;
  if public.perf_zwilling_satz_1221_an() then   -- C2-VITESSE 1221 : la même sortie, le catalogue lu en une requête
    v_global := coalesce(public.zwilling_selbst_wert('global'), 2);
    v_vorschau := public.zwilling_selbst_vorschau_satz_1221();
    return jsonb_build_object(
      'global', v_global,
      'version', (select max(s.version) from public.zwilling_selbststaendigkeit s where s.bereich = 'global'),
      'bereiche', (select jsonb_agg(jsonb_build_object('bereich', b.b, 'stufe', public.zwilling_selbst_wert(b.b),
                                                       'wirksam', coalesce(public.zwilling_selbst_wert(b.b), v_global),
                                                       'aktionen', coalesce(n.n, 0))
                                    order by b.o)
                     from unnest(array['planung', 'terrain', 'leistung', 'projekte', 'geld', 'ressourcen', 'konformitaet', 'kommunikation', 'ablaeufe', 'zentral'])
                          with ordinality b(b, o)
                     left join (select sz.bereich b, count(*)::int n from public.zwilling_katalog k
                                  join public.zwilling_katalog_satz_1221() sz on sz.id = k.id
                                 where k.art = 'aktion' group by 1) n on n.b = b.b),
      'lohn', 1,
      'vorschau', v_vorschau,
      'jetzt', v_vorschau -> (v_global - 1),
      'darf', public.zwilling_selbst_darf(ich));
  end if;
  v_global := coalesce(public.zwilling_selbst_wert('global'), 2);
  v_vorschau := public.zwilling_selbst_vorschau();
  return jsonb_build_object(
    'global', v_global,
    'version', (select max(s.version) from public.zwilling_selbststaendigkeit s where s.bereich = 'global'),
    'bereiche', (select jsonb_agg(jsonb_build_object('bereich', b.b, 'stufe', public.zwilling_selbst_wert(b.b),
                                                     'wirksam', coalesce(public.zwilling_selbst_wert(b.b), v_global),
                                                     'aktionen', coalesce(n.n, 0))
                                  order by b.o)
                   from unnest(array['planung', 'terrain', 'leistung', 'projekte', 'geld', 'ressourcen', 'konformitaet', 'kommunikation', 'ablaeufe', 'zentral'])
                        with ordinality b(b, o)
                   left join (select public.zwilling_selbst_bereich(k.id) b, count(*)::int n from public.zwilling_katalog k
                               where k.art = 'aktion' group by 1) n on n.b = b.b),
    'lohn', 1,
    'vorschau', v_vorschau,
    'jetzt', v_vorschau -> (v_global - 1),
    'darf', public.zwilling_selbst_darf(ich));   -- 650000 D1
end;
$$;

create or replace function public.zwilling_autonomie_einheitlich()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  if public.zwilling_einheitlich_ensemble_an() and public.perf_zwilling_satz_1221_an() then   -- C2-VITESSE 1221 : la Stufe du Netz de tout le catalogue en une requête
    return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', x.id,
             'netz', x.ns,
             'stufe', least(coalesce(x.gesetzt_stufe, public.zwilling_netz_als_stufe(x.ns), x.stufe), x.grenze),
             'quelle', case when x.gesetzt then 'leitung' when x.ns is not null then 'netz' else 'start' end) order by x.id)
             from (select k.id, sz.netz ns, a.stufe gesetzt_stufe, (a.katalog_id is not null) gesetzt,
                          s.stufe, s.grenze
                     from public.zwilling_katalog k
                     left join public.zwilling_autonomie a on a.katalog_id = k.id
                     left join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id
                     left join public.zwilling_katalog_satz_1221() sz on sz.id = k.id
                   offset 0) x), '[]'::jsonb));
  end if;
  if public.zwilling_einheitlich_ensemble_an() then   -- C6 1217 : Stufe et plafond de TOUT le catalogue en une requête (zwilling_autonomie_stufen, 120800)
    return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', x.id,
             'netz', x.ns,
             'stufe', least(coalesce(x.gesetzt_stufe, public.zwilling_netz_als_stufe(x.ns), x.stufe), x.grenze),
             'quelle', case when x.gesetzt then 'leitung' when x.ns is not null then 'netz' else 'start' end) order by x.id)
             from (select k.id, public.zwilling_netz_stufe(k.id) ns, a.stufe gesetzt_stufe, (a.katalog_id is not null) gesetzt,
                          s.stufe, s.grenze
                     from public.zwilling_katalog k
                     left join public.zwilling_autonomie a on a.katalog_id = k.id
                     left join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id
                   offset 0) x), '[]'::jsonb));
  end if;
  if public.zwilling_regler_schnell_an() then   -- 1216 : chaque valeur une fois par ligne, même expression qu'hier
    return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', x.id,
             'netz', x.ns,
             'stufe', least(coalesce(x.gesetzt_stufe, public.zwilling_netz_als_stufe(x.ns), public.zwilling_autonomie_stufe(x.id)),
                            public.zwilling_autonomie_grenze(x.id)),
             'quelle', case when x.gesetzt then 'leitung' when x.ns is not null then 'netz' else 'start' end) order by x.id)
             from (select k.id, public.zwilling_netz_stufe(k.id) ns,
                          (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) gesetzt_stufe,
                          exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) gesetzt
                     from public.zwilling_katalog k offset 0) x), '[]'::jsonb));
  end if;
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id,
           'netz', public.zwilling_netz_stufe(k.id),
           'stufe', least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
                                   public.zwilling_netz_als_stufe(public.zwilling_netz_stufe(k.id)),
                                   public.zwilling_autonomie_stufe(k.id)),
                          public.zwilling_autonomie_grenze(k.id)),
           'quelle', case when exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) then 'leitung'
                          when public.zwilling_netz_stufe(k.id) is not null then 'netz' else 'start' end) order by k.id)
           from public.zwilling_katalog k), '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_autonomie_einheitlich() from public, anon;
grant execute on function public.zwilling_autonomie_einheitlich() to authenticated, service_role;
