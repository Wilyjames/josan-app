-- =============================================================================
-- 20261224004900 · SRV2 (24.12.2026, compte 4) — LE MIROIR DU NETZ ÉCRIT SES FAITS EN UNE FOIS.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN DROIT NE CHANGE.
--
-- CONSTAT : zwilling_fakten_lesen (98 568 appels depuis le 22.10.) refait à chaque lecture le miroir des pas d'Abläufe qui attendent. Le miroir
--   écrivait chaque pas à part, en deux ou trois instructions, chacune avec ses déclencheurs ; et pour un pas sans profil ni titulaire il
--   cherchait quand même les comptes des quinze profils.
-- CORRECTIF : les mêmes faits, calculés pas à pas comme hier, puis écrits ensemble ; le profil d'un titulaire est cherché une fois ; les
--   parties d'un pas partagé sont cherchées parmi les tâches des Abläufe, plus parmi toutes. Un id cité deux fois s'écrit en deux tours.
-- GARDE : la migration s'arrête si un seul de ses 6 repères manque dans le corps en place ; rien ne change alors. Rejouable.
--   Le corps est modifié en place : le réglage des numéros de pas (1 à 8 → 1 à 40, jumeau_nr_filter_setzen) reste ce qu'il est.
-- INVERSE : supabase/rollback/20261224004900_netz_spiegeln_ein_gang_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/netz-spiegeln-ein-gang-pglite.test.js
-- =============================================================================
do $do$
declare
  v_oid oid := to_regprocedure('public.zwilling_netz_spiegeln()'); v_def text; v_n int; r record;
begin
  if v_oid is null then raise notice '20261224004900 : % fehlt, nichts zu tun', 'public.zwilling_netz_spiegeln()'; return; end if;
  v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
  if position('20261224004900' in v_def) > 0 then return; end if;
  for r in select * from (values
    (1, $q$  v_still boolean := public.zwilling_echo_still_an();   -- 1216 : clé zwilling:echo_still_1216 (AUS : faux, le corps d'hier)
$q$,
     $q$  v_still boolean := public.zwilling_echo_still_an();   -- 1216 : clé zwilling:echo_still_1216 (AUS : faux, le corps d'hier)
  v_neu jsonb[] := '{}';      -- 20261224004900 : les faits de ce passage, écrits ensemble à la fin
  v_kt jsonb;                -- 20261224004900 : les tâches des Abläufe seules
  v_vp jsonb := '{}'::jsonb;  -- 20261224004900 : le profil de chaque titulaire, cherché une fois
  v_bid text;
  v_inh text[];
  v_runde int;
$q$),
    (2, $q$  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:[A-Za-z0-9_.-]{1,80}$' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';$q$,
     $q$  select coalesce(jsonb_agg(t.value order by t.o), '[]'::jsonb) into v_kt from jsonb_array_elements(v_todos) with ordinality t(value, o)
   where jsonb_typeof(t.value) = 'object' and left(t.value ->> 'id', 21) = 'kette:funktion_folge:';   -- 20261224004900
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:[A-Za-z0-9_.-]{1,80}$' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';$q$),
    (3, $q$        select t.value into v_t from jsonb_array_elements(v_todos) t(value)
         where jsonb_typeof(t.value) = 'object'
$q$,
     $q$        select t.value into v_t from jsonb_array_elements(v_kt) t(value)
         where jsonb_typeof(t.value) = 'object'
$q$),
    (4, $q$      insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere)
      values (v_id, 'netz', v_modell, 'kette_schritt_wartet', v_kat, 'ablauf', left(v_d ->> 'id', 200),
              left(coalesce(nullif(v_s ->> 'titel', ''), v_modell), 300),
              jsonb_build_object('name', left(coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), v_modell), 120), 'nr', v_nr::text,
                                 'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}')),
              case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end, 'info')
      on conflict (id) do update set titel = excluded.titel, frist = excluded.frist, katalog_id = coalesce(excluded.katalog_id, z.katalog_id),
        offen = true, geschlossen_am = null, letzte_am = now()
        where not v_still or z.letzte_am < now() - interval '10 minutes'
           or (z.titel, z.frist, z.katalog_id, z.offen, z.geschlossen_am)
              is distinct from (excluded.titel, excluded.frist, coalesce(excluded.katalog_id, z.katalog_id), true, null::timestamptz);
      -- JUMEAU-2 1224 : le titulaire du fait est le profil qui porte CE pas
      update public.zwilling_fakten z set inhaber = x.inh
        from (select case when y.p = any (public.zwilling_buero_profile()) then array[y.p] else '{}'::text[] end as inh
                from (select coalesce(nullif(v_s ->> 'profil', ''), public.zwilling_hp_schritt_profil(v_s ->> 'funktion_id', v_t),
                              -- JUMEAU-2 1224 teile : pas sans profil, la tâche est au titulaire de la fonction : son profil
                              (select k.p from unnest(public.zwilling_verteil_profile(case when (v_t ->> 'besitzerId') ~ '^[0-9a-fA-F-]{36}$' then (v_t ->> 'besitzerId')::uuid end)) k(p)
                                where k.p = any (public.zwilling_buero_profile()) order by 1 limit 1)) as p) y) x
       where z.id = v_id and z.inhaber is distinct from x.inh and jsonb_typeof(v_s -> 'teile') is distinct from 'array';
      -- JUMEAU-2 1224 teile : les titulaires d'un pas à parties sont les profils des parties encore ouvertes
      if jsonb_typeof(v_s -> 'teile') = 'array' then
        update public.zwilling_fakten z set inhaber = w.inh
          from (select coalesce(array_agg(distinct t.value ->> 'besitzerRolle'), '{}'::text[]) as inh
                  from jsonb_array_elements(v_todos) t(value)
                 where jsonb_typeof(t.value) = 'object'
                   and left(t.value ->> 'id', length('kette:' || (v_d ->> 'id') || ':folge_' || v_nr)) = 'kette:' || (v_d ->> 'id') || ':folge_' || v_nr
                   and (t.value ->> 'id') ~ (':folge_' || v_nr || '(:teil_[0-9]+)?$')
                   and coalesce(t.value ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen')
                   and (t.value ->> 'besitzerRolle') = any (public.zwilling_buero_profile())) w
         where z.id = v_id and z.inhaber is distinct from w.inh;
      end if;
$q$,
     $q$      -- JUMEAU-2 1224 : le titulaire du fait est le profil qui porte CE pas ; 1224 teile : pour un pas à parties, les profils des parties encore ouvertes
      if jsonb_typeof(v_s -> 'teile') = 'array' then
        select coalesce(array_agg(distinct t.value ->> 'besitzerRolle'), '{}'::text[]) into v_inh
          from jsonb_array_elements(v_kt) t(value)
         where jsonb_typeof(t.value) = 'object'
           and left(t.value ->> 'id', length('kette:' || (v_d ->> 'id') || ':folge_' || v_nr)) = 'kette:' || (v_d ->> 'id') || ':folge_' || v_nr
           and (t.value ->> 'id') ~ (':folge_' || v_nr || '(:teil_[0-9]+)?$')
           and coalesce(t.value ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen')
           and (t.value ->> 'besitzerRolle') = any (public.zwilling_buero_profile());
      else
        v_bid := coalesce(nullif(v_s ->> 'profil', ''), public.zwilling_hp_schritt_profil(v_s ->> 'funktion_id', v_t));
        if v_bid is null and (v_t ->> 'besitzerId') ~ '^[0-9a-fA-F-]{36}$' then   -- pas sans profil : le premier profil du titulaire de la fonction
          if not (v_vp ? (v_t ->> 'besitzerId')) then
            v_vp := v_vp || jsonb_build_object(v_t ->> 'besitzerId',
              (select k.p from unnest(public.zwilling_verteil_profile((v_t ->> 'besitzerId')::uuid)) k(p) where k.p = any (public.zwilling_buero_profile()) order by 1 limit 1));
          end if;
          v_bid := v_vp ->> (v_t ->> 'besitzerId');
        end if;
        v_inh := case when v_bid = any (public.zwilling_buero_profile()) then array[v_bid] else '{}'::text[] end;
      end if;
      v_neu := v_neu || jsonb_build_object('a', 1, 'id', v_id, 'h', v_modell, 'k', v_kat, 'ref', left(v_d ->> 'id', 200),
        't', left(coalesce(nullif(v_s ->> 'titel', ''), v_modell), 300),
        'd', jsonb_build_object('name', left(coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), v_modell), 120), 'nr', v_nr::text,
                                'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}')),
        'f', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end, 's', 'info', 'inh', v_inh);
$q$),
    (5, $q$    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere)
    values (v_id, 'netz', v_code, 'kette_schritt_wartet', v_kat, 'ablauf', v_ref,
            left(coalesce(nullif(btrim(v_eintrag), ''), 'Schritt ' || v_nr), 300),
            jsonb_build_object('kette', v_code, 'nr', v_nr::text, 'anzahl', jsonb_array_length(v_d -> 'schritte'),
                               'stand', left(coalesce(v_s ->> 'stand', 'offen'), 20)),
            null, case when v_s ->> 'stand' in ('fehlgeschlagen', 'blockiert') then 'orange' else 'info' end)
    on conflict (id) do update set titel = excluded.titel, daten = excluded.daten, schwere = excluded.schwere,
      katalog_id = coalesce(excluded.katalog_id, z.katalog_id), offen = true, geschlossen_am = null, letzte_am = now()
      where not v_still or z.letzte_am < now() - interval '10 minutes'
         or (z.titel, z.daten, z.schwere, z.katalog_id, z.offen, z.geschlossen_am)
            is distinct from (excluded.titel, excluded.daten, excluded.schwere, coalesce(excluded.katalog_id, z.katalog_id), true, null::timestamptz);
$q$,
     $q$    v_neu := v_neu || jsonb_build_object('a', 2, 'id', v_id, 'h', v_code, 'k', v_kat, 'ref', v_ref,
      't', left(coalesce(nullif(btrim(v_eintrag), ''), 'Schritt ' || v_nr), 300),
      'd', jsonb_build_object('kette', v_code, 'nr', v_nr::text, 'anzahl', jsonb_array_length(v_d -> 'schritte'), 'stand', left(coalesce(v_s ->> 'stand', 'offen'), 20)),
      's', case when v_s ->> 'stand' in ('fehlgeschlagen', 'blockiert') then 'orange' else 'info' end);
$q$),
    (6, $q$  update public.zwilling_fakten set offen = false, geschlossen_am = now() where quelle = 'netz' and offen and not (id = any (ids));
$q$,
     $q$  -- 20261224004900 : tous les faits ensemble (hier : deux ou trois écritures par pas, chacune avec ses déclencheurs). Un id cité deux fois
  -- s'écrit en autant de tours, dans l'ordre d'hier.
  for v_runde in 1 .. coalesce((select max(c.n) from (select count(*)::int n from unnest(v_neu) x(v) group by x.v ->> 'id') c), 0) loop
    with w as (select y.v from (select x.v, row_number() over (partition by x.v ->> 'id' order by x.o) r from unnest(v_neu) with ordinality x(v, o)) y where y.r = v_runde and y.v ->> 'a' = '1')
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere)
    select w.v ->> 'id', 'netz', w.v ->> 'h', 'kette_schritt_wartet', w.v ->> 'k', 'ablauf', w.v ->> 'ref', w.v ->> 't', w.v -> 'd', (w.v ->> 'f')::date, w.v ->> 's' from w order by w.v ->> 'id'
    on conflict (id) do update set titel = excluded.titel, frist = excluded.frist, katalog_id = coalesce(excluded.katalog_id, z.katalog_id),
      offen = true, geschlossen_am = null, letzte_am = now()
      where not v_still or z.letzte_am < now() - interval '10 minutes'
         or (z.titel, z.frist, z.katalog_id, z.offen, z.geschlossen_am)
            is distinct from (excluded.titel, excluded.frist, coalesce(excluded.katalog_id, z.katalog_id), true, null::timestamptz);
    with w as (select y.v from (select x.v, row_number() over (partition by x.v ->> 'id' order by x.o) r from unnest(v_neu) with ordinality x(v, o)) y where y.r = v_runde and y.v ->> 'a' = '2')
    insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, katalog_id, objekt_art, objekt_ref, titel, daten, frist, schwere)
    select w.v ->> 'id', 'netz', w.v ->> 'h', 'kette_schritt_wartet', w.v ->> 'k', 'ablauf', w.v ->> 'ref', w.v ->> 't', w.v -> 'd', null, w.v ->> 's' from w order by w.v ->> 'id'
    on conflict (id) do update set titel = excluded.titel, daten = excluded.daten, schwere = excluded.schwere,
      katalog_id = coalesce(excluded.katalog_id, z.katalog_id), offen = true, geschlossen_am = null, letzte_am = now()
      where not v_still or z.letzte_am < now() - interval '10 minutes'
         or (z.titel, z.daten, z.schwere, z.katalog_id, z.offen, z.geschlossen_am)
            is distinct from (excluded.titel, excluded.daten, excluded.schwere, coalesce(excluded.katalog_id, z.katalog_id), true, null::timestamptz);
    update public.zwilling_fakten z set inhaber = i.inh
      from (select y.v ->> 'id' as id, array(select jsonb_array_elements_text(y.v -> 'inh')) as inh
              from (select x.v, row_number() over (partition by x.v ->> 'id' order by x.o) r from unnest(v_neu) with ordinality x(v, o)) y where y.r = v_runde and y.v ->> 'a' = '1') i
     where z.id = i.id and z.inhaber is distinct from i.inh;
  end loop;
  update public.zwilling_fakten set offen = false, geschlossen_am = now() where quelle = 'netz' and offen and not (id = any (ids));
$q$)
  ) w(nr, alt, neu) order by nr loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224004900 : Anker % : % mal gefunden (erwartet : 1) in public.zwilling_netz_spiegeln()', r.nr, v_n; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$do$;
