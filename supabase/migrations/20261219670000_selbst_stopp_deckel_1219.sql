-- =============================================================================
-- 20261219670000_selbst_stopp_deckel_1219.sql — AUDIT-SELBST D2 (plan 1217, fenêtre V2-SELBST, 19.12.2026, arbitrage COORD 05:36Z).
-- LE STOPP D'UN BEREICH EST UN PLAFOND ABSOLU. Constat (docs/plan-1217/AUDIT-SELBST.md D2, rejoué) : sous un Stopp de la
-- Selbstständigkeit (niveau du Bereich = 1), une ligne réglée en expert (zwilling_autonomie) restait à 4, et un niveau Netz
-- posé sur un Ablauf (netz_motor_stufen) l'emportait sur le Stopp : « Ein Stopp hält neue Starts an » n'était pas vrai partout.
-- CE QUE FAIT CETTE MIGRATION (clé SERVEUR fix:selbst_stopp_deckel_1219, AUS = les corps d'avant en comportement) :
--  ① zwilling_selbst_stopp_deckel_an() lit read_from["fix:selbst_stopp_deckel_1219"] ;
--  ② AN, Bereich à 1 (Stopp de la page) → plafond 1 pour TOUT ce qui en dépend :
--     zwilling_selbst_stufe_mit (une ligne, même réglée en expert), zwilling_autonomie_stufen (le même calcul en ensemble),
--     zwilling_selbst_vorschau (l'aperçu de la page), et l'enveloppe vernetzung_stufe (pas, Katalogzeile, Ablauf, chaîne :
--     wirksam ≤ 1, deckel_quelle « selbst_stopp »). Les lignes de réglage ne sont PAS touchées : « Wieder starten » rend
--     exactement l'état d'avant.
--  BÂTIE SUR 20261219660000 (D4) : les trois premières fonctions repartent de ses corps (la règle « eigene » reste) ;
--  l'enveloppe repart du corps de 20261218450000 (le Stopp Pupitre, clé planspiel:pupitre_stopp_1217, reste prioritaire).
-- NE TOUCHE PAS : vernetzung_stufe_basis, aucune table, aucune donnée, aucun droit, aucune paie (lohn n'a pas de Bereich ici).
-- BANC : src/__tests__/audit-selbst-1219/selbst-stopp-deckel-d2-pglite.test.js
-- INVERSE : supabase/rollback/20261219670000_selbst_stopp_deckel_1219_inverse.sql
-- =============================================================================
create or replace function public.zwilling_selbst_stopp_deckel_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:selbst_stopp_deckel_1219' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.zwilling_selbst_stopp_deckel_an() from public, anon, authenticated;
grant execute on function public.zwilling_selbst_stopp_deckel_an() to service_role;

create or replace function public.zwilling_selbst_stufe_mit(p_id text, p_global int)
returns int language sql stable security definer set search_path = '' as $$
  select least(coalesce(
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
           case when k.art <> 'aktion' or (k.herkunft = 'inhaberin' and not public.zwilling_selbst_eigene_an()) then case when k.art = 'aktion' then 2 else 1 end end,
           public.zwilling_selbst_wert(public.zwilling_selbst_bereich(k.id)),
           p_global, public.zwilling_selbst_wert('global'), 2),
         public.zwilling_autonomie_grenze(k.id),
         case when public.zwilling_selbst_stopp_deckel_an() and public.zwilling_selbst_wert(public.zwilling_selbst_bereich(k.id)) = 1 then 1 else 5 end)   -- 670000 D2 : Stopp = plafond
    from public.zwilling_katalog k where k.id = p_id;
$$;


create or replace function public.zwilling_autonomie_stufen()
returns table (katalog_id text, stufe int, grenze int) language plpgsql stable security definer set search_path = '' as $$
declare
  v_tx boolean := public.zwilling_autopilot_tx();   -- les clés, UNE fois (comme le cache par instruction de chaque fonction)
  v_s5 boolean := public.zwilling_stufe5_tx();
  v_global int := public.zwilling_selbst_wert('global');
  v_eigene boolean := public.zwilling_selbst_eigene_an();   -- 660000 D4
  v_deckel boolean := public.zwilling_selbst_stopp_deckel_an();   -- 670000 D2
begin
  return query
  with b as (select distinct on (s.bereich) s.bereich, s.stufe from public.zwilling_selbststaendigkeit s order by s.bereich, s.version desc),
  z as (
    select k.id, k.art, k.herkunft, k.modul, k.domaene,
           exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) as lohnregel,
           (k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch')
              or k.id = any (array['6d7add5cc7'])
              or exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id
                           and a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)')) as projekte,
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) as gesetzt
      from public.zwilling_katalog k),
  g as (
    select z.*,
           case
             when z.modul = 'lohn' then 1
             when z.lohnregel then 2
             when not v_tx and z.domaene = 'geld' then 3   -- AUTO-1214 : sous la clé, plus de plafond Geld ; paie inchangée
             when v_s5 and public.zwilling_stufe5_schwelle(z.id) is not null then 5
             else 4 end as gr
      from z)
  select g.id,
         case when v_tx
           then least(coalesce(g.gesetzt,
                               case when g.art <> 'aktion' or (g.herkunft = 'inhaberin' and not v_eigene) then case when g.art = 'aktion' then 2 else 1 end end,
                               (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end),
                               v_global, 2),
                      g.gr,
                      case when v_deckel and (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end) = 1 then 1 else 5 end)   -- 670000 D2
           else least(coalesce(g.gesetzt, case when g.art = 'aktion' then 2 else 1 end), g.gr) end,
         g.gr
    from g;
end;
$$;


create or replace function public.zwilling_selbst_vorschau()
returns jsonb language sql stable security definer set search_path = '' as $$
  with e as materialized (select public.zwilling_selbst_eigene_an() an, public.zwilling_selbst_stopp_deckel_an() deckel),   -- 660000 D4, 670000 D2 : les clés, UNE fois
  z as materialized (
    select k.id, k.modul, k.herkunft, b.b,
           exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                   and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) paie,
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) zeile,
           public.zwilling_autonomie_grenze(k.id) grenze
      from public.zwilling_katalog k
      cross join lateral (select public.zwilling_selbst_bereich(k.id) b) b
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


create or replace function public.vernetzung_stufe(p_ablauf text, p_schritt text default null, p_katalog_id text default null,
                                                   p_domaene text default null, p_ausgeloest_von text default null, p_tiefe int default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_dom text;
  v_r jsonb;   -- 670000 D2
  v_ber text;   -- 670000 D2
begin
  if coalesce(p_tiefe, 0) = 0 and public.zwilling_bereich_stopp_an() then
    v_dom := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''),
                      (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf));
    if v_dom is not null and v_dom <> 'lohn' and exists (select 1 from public.zwilling_bereich_stopp s where s.domaene = v_dom) then
      return jsonb_build_object('stufe', 0, 'quelle', 'stopp', 'deckel', 0, 'deckel_quelle', 'stopp', 'wirksam', 0, 'ohne_einspruch', false);
    end if;
  end if;
  v_r := public.vernetzung_stufe_basis(p_ablauf, p_schritt, p_katalog_id, p_domaene, p_ausgeloest_von, p_tiefe);
  -- 670000 D2 : le Stopp de la Selbstständigkeit (niveau du Bereich = 1) est un PLAFOND — ni la ligne d'un pas, ni la
  -- Katalogzeile, ni l'Ablauf ne le dépassent. Clé fix:selbst_stopp_deckel_1219 AUS : v_r tel quel (hier).
  if coalesce(p_tiefe, 0) = 0 and public.zwilling_selbst_stopp_deckel_an() and coalesce((v_r ->> 'wirksam')::int, 0) > 1 then
    v_dom := coalesce(v_dom, nullif(btrim(coalesce(p_domaene, '')), ''),
                      (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf));
    v_ber := coalesce(public.autopilot_bereich(v_dom), case when v_dom = 'projekte' then 'projekte' end,
                      case when v_dom is null and p_katalog_id is not null then public.zwilling_selbst_bereich(p_katalog_id) end);   -- Katalogzeile seule : son Bereich
    if v_ber is not null and public.zwilling_selbst_wert(v_ber) = 1 then
      return v_r || jsonb_build_object('deckel', 1, 'deckel_quelle', 'selbst_stopp', 'wirksam', 1);
    end if;
  end if;
  return v_r;
end;
$$;

