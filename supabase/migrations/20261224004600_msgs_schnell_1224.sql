-- =============================================================================
-- 20261224004600 · SRV2 (24.12.2026, compte 4) — LES MESSAGES : LIRE ET ENVOYER SANS UN APPEL DE FONCTION PAR LIGNE.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN DROIT NE CHANGE.
--
-- CONSTAT : « state:msgs » porte environ 4 200 messages (1,5 Mo). Quand un Mitarbeiter ouvre ses messages, app_state_ma_projektion appelle
--   app_state_ma_ich pour chaque message ; quand quelqu'un en envoie un, kv_zeilen_eintraege appelle kv_zeilen_eid deux fois par message.
-- CORRECTIF : la même condition et la même Kennung, écrites dans la requête. kv_zeilen_eintraege garde l'ancienne voie quand la Kennung
--   se compose de plusieurs champs. Les autres listes y gagnent aussi (documents, Stammdaten, Kompass), à proportion de leur taille.
-- GARDE : si un corps n'est pas celui attendu, la migration s'arrête et rien ne change. Rejouable.
-- INVERSE : supabase/rollback/20261224004600_msgs_schnell_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/msgs-schnell-pglite.test.js
-- =============================================================================
do $do$
declare
  r record; v_def text; v_n int; v_oid oid;
begin
  for r in select * from (values
    (1, 'public.kv_zeilen_eintraege(text,jsonb)', '20261224004600',
     $q$    if (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then$q$,
     $q$    if (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' and jsonb_typeof(s -> 'id') is distinct from 'array' then
      -- 20261224004600 : dieselbe Kennung wie kv_zeilen_eid, wenn sie EIN Feld ist, ohne vier Aufrufe je Eintrag
      return query select distinct on (y.i) coalesce(s ->> 'teil', ''), y.i, y.x
                     from (select t.x, t.o, case when jsonb_typeof(t.x) = 'object' then coalesce(t.x ->> coalesce(s ->> 'id', 'id'), '') end as i
                             from jsonb_array_elements(v_sub) with ordinality t(x, o)) y
                    where y.i <> ''
                    order by y.i, y.o;
    elsif (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then$q$),
    (2, 'public.app_state_ma_projektion(text,text,jsonb)', '20261224004600',
     $q$                                                 where public.app_state_ma_ich(m.e, array['maId'], null, v_akte.ma_id, v_akte.ma_name)), '[]'::jsonb)$q$,
     $q$                                                 where jsonb_typeof(m.e) = 'object' and btrim(coalesce(m.e ->> 'maId', '')) = v_akte.ma_id), '[]'::jsonb)   -- 20261224004600 : app_state_ma_ich, ohne Aufruf je Nachricht$q$)
  ) w(nr, f, marke, alt, neu) order by nr loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then raise notice '20261224004600 : % fehlt, nichts zu tun', r.f; continue; end if;
    v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
    if position(r.marke in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224004600 : Anker % : % mal gefunden (erwartet : 1) in %', r.nr, v_n, r.f; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
