-- INVERSE de 20261224007800 : zwilling_autonomie_stufen_1222 comme avant (SRV2, 24.12.2026).
do $do$
declare
  v_oid oid := to_regprocedure('public.zwilling_autonomie_stufen_1222()'); v_def text; v_n int; r record;
begin
  if v_oid is null then raise notice '20261224007800 : zwilling_autonomie_stufen_1222 fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
  if position('20261224007800' in v_def) = 0 then return; end if;
  for r in select * from (values
    (1, $q$    from g left join b on b.bereich = case when g.projekte then 'projekte' else g.domaene end;
end;$q$,
     $q$    from g;
end;$q$),
    (2, $q$case when v_deckel and b.stufe = 1 then 1 else 5 end)$q$,
     $q$case when v_deckel and (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end) = 1 then 1 else 5 end)$q$),
    (3, $q$                               b.stufe,$q$,
     $q$                               (select b.stufe from b where b.bereich = case when g.projekte then 'projekte' else g.domaene end),$q$),
    (4, $q$                  and z.fuenf$q$,
     $q$                  and exists (select 1 from public.zwilling_anker a where a.katalog_id = z.id
                                and ((a.art = 'regel' and a.element in ('aufgabe_ueberfaellig', 'nachweis_laeuft_ab')) or (a.art = 'modell' and a.element = 'nachtrag')))$q$),
    (5, $q$  an as (   -- 20261224007800 : les ancres lues une fois, réunies par ligne du catalogue (avant : trois recherches pour chacune des 1 535 lignes)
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
$q$,
     $q$  z as (
    select k.id, k.art, k.herkunft, k.modul, k.domaene,
           exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) as lohnregel,
           (k.modul in ('projekte', 'projektierung', 'dokumentation', 'bautagebuch')
              or k.id = any (array['6d7add5cc7'])
              or exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id
                           and a.element ~ '^(nachtrag|lv_|abruf|projekt|baustellen_register|neue_baustelle)')) as projekte,
           (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) as gesetzt
      from public.zwilling_katalog k),
$q$)
  ) x(nr, alt, neu) order by nr loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224007800 : Stelle % steht % mal in zwilling_autonomie_stufen_1222, erwartet 1 : nichts geändert', r.nr, v_n; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$do$;
