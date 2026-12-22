-- =============================================================================
-- INVERSE de 20261222125400_perf_zwilling_stufe5_1222 (C2-VITESSE-SERVEUR P8, 22.12.2026) : zwilling_katalog_satz_1221 et
-- zwilling_autonomie_stufen reprennent leurs corps (20261222100000, 20261219670000) à l'octet ; les 2 fonctions neuves sont retirées.
-- Idempotent, aucune donnée touchée. À jouer AVANT les inverses de P2 (122000) et de 20261222100000.
-- Plus simple : laisser la migration et remettre read_from["perf:zwilling_stufe5_1222"] à « aus » (effet immédiat).
-- =============================================================================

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
revoke all on function public.zwilling_autonomie_stufen() from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_stufen() to service_role;

drop function if exists public.zwilling_katalog_satz_1222();
drop function if exists public.perf_zwilling_stufe5_1222_an();
