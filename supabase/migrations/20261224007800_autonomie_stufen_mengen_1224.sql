-- =============================================================================
-- 20261224007800 · SRV2 (24.12.2026, compte 4) — LES NIVEAUX DU CATALOGUE EN UNE PASSE.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN NIVEAU, AUCUN DROIT NE CHANGE.
--
-- CONSTAT : zwilling_autonomie_lesen et zwilling_regler_lesen calculent le niveau de chaque ligne du catalogue (1 535). Pour chacune, trois recherches dans
--   les ancres, une dans les réglages et une ou deux dans les niveaux par domaine : la moitié du temps des deux lectures.
-- CORRECTIF : ancres, réglages et domaines lus une fois et réunis. Mêmes conditions, mêmes plafonds (paie 1 et 2, Stopp).
-- GARDE : la migration s'arrête si un repère manque dans le corps en place. Rejouable.
-- INVERSE : supabase/rollback/20261224007800_autonomie_stufen_mengen_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/autonomie-stufen-mengen-pglite.test.js
-- =============================================================================
do $do$
declare
  v_oid oid := to_regprocedure('public.zwilling_autonomie_stufen_1222()'); v_def text; v_n int; r record;
begin
  if v_oid is null then raise notice '20261224007800 : zwilling_autonomie_stufen_1222 fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
  if position('20261224007800' in v_def) > 0 then return; end if;
  for r in select * from (values
    (1, $q$  z as (
    select k.id, k.art, k.herkunft, k.modul, k.domaene,
           exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) as lohnregel,
           (k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch')
              or k.id = any (array['6d7add5cc7'])
              or exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id
                           and a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)')) as projekte,
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) as gesetzt
      from public.zwilling_katalog k),
$q$,
     $q$  an as (   -- 20261224007800 : les ancres lues une fois, réunies par ligne du catalogue (avant : trois recherches pour chacune des 1 535 lignes)
    select a.katalog_id, bool_or(a.art = 'regel' and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) as lohnregel,
           bool_or(a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)') as projekte,
           bool_or((a.art = 'regel' and a.element in ('aufgabe_ueberfaellig', 'nachweis_laeuft_ab')) or (a.art = 'modell' and a.element = 'nachtrag')) as fuenf
      from public.zwilling_anker a where a.katalog_id is not null group by a.katalog_id),
  z as (
    select k.id, k.art, k.herkunft, k.modul, k.domaene, coalesce(an.lohnregel, false) as lohnregel,
           (k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch')
              or k.id = any (array['6d7add5cc7'])
              or coalesce(an.projekte, false)) as projekte,
           coalesce(an.fuenf, false) as fuenf, au.stufe as gesetzt
      from public.zwilling_katalog k left join an on an.katalog_id = k.id left join public.zwilling_autonomie au on au.katalog_id = k.id),
$q$),
    (2, $q$                  and exists (select 1 from public.zwilling_anker a where a.katalog_id = z.id
                                and ((a.art = 'regel' and a.element in ('aufgabe_ueberfaellig', 'nachweis_laeuft_ab')) or (a.art = 'modell' and a.element = 'nachtrag')))$q$,
     $q$                  and z.fuenf$q$),
    (3, $q$                               (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end),$q$,
     $q$                               b.stufe,$q$),
    (4, $q$case when v_deckel and (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end) = 1 then 1 else 5 end)$q$,
     $q$case when v_deckel and b.stufe = 1 then 1 else 5 end)$q$),
    (5, $q$    from g;
end;$q$,
     $q$    from g left join b on b.bereich = case when g.projekte then 'projekte' else g.domaene end;
end;$q$)
  ) x(nr, alt, neu) order by nr loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224007800 : Stelle % steht % mal in zwilling_autonomie_stufen_1222, erwartet 1 : nichts geändert', r.nr, v_n; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$do$;
