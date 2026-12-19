-- ============================================================
--  Inverse de 20261219640000_selbst_eigene_1219 (AUDIT-SELBST D4) : les trois fonctions reprennent leur corps d'avant à
--  l'octet (copiés de 20261214120200 et 20261214120800), zwilling_selbst_eigene_an() disparaît. À jouer clé AUS.
-- ============================================================
create or replace function public.zwilling_selbst_stufe_mit(p_id text, p_global int)
returns int language sql stable security definer set search_path = '' as $$
  select least(coalesce(
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
           case when k.art <> 'aktion' or k.herkunft = 'inhaberin' then case when k.art = 'aktion' then 2 else 1 end end,
           public.zwilling_selbst_wert(public.zwilling_selbst_bereich(k.id)),
           p_global, public.zwilling_selbst_wert('global'), 2),
         public.zwilling_autonomie_grenze(k.id))
    from public.zwilling_katalog k where k.id = p_id;
$$;


create or replace function public.zwilling_autonomie_stufen()
returns table (katalog_id text, stufe int, grenze int) language plpgsql stable security definer set search_path = '' as $$
declare
  v_tx boolean := public.zwilling_autopilot_tx();   -- les clés, UNE fois (comme le cache par instruction de chaque fonction)
  v_s5 boolean := public.zwilling_stufe5_tx();
  v_global int := public.zwilling_selbst_wert('global');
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
                               case when g.art <> 'aktion' or g.herkunft = 'inhaberin' then case when g.art = 'aktion' then 2 else 1 end end,
                               (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end),
                               v_global, 2),
                      g.gr)
           else least(coalesce(g.gesetzt, case when g.art = 'aktion' then 2 else 1 end), g.gr) end,
         g.gr
    from g;
end;
$$;


create or replace function public.zwilling_selbst_vorschau()
returns jsonb language sql stable security definer set search_path = '' as $$
  with z as materialized (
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
    select n.n, w.*,
           least(coalesce(w.zeile, case when w.herkunft = 'inhaberin' then 2 end, w.bw, n.n), w.grenze) s
      from w cross join generate_series(1, 5) n(n)
  ), r as (
    select g.*, case when s >= 4 then null
                     when modul = 'lohn' or paie then 'lohn'
                     when herkunft = 'inhaberin' then 'eigene'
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


drop function if exists public.zwilling_selbst_eigene_an();
