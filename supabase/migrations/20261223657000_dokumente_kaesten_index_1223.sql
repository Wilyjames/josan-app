-- 20261223657000 (23.12.2026) C2-VITESSE-SERVEUR : LES DOKUMENTE D'UN MITARBEITER NE RELISENT PLUS TOUT LE PLAN.
--  AVANT : pour savoir sur quels Kästen un Mitarbeiter est planifié, dokumente_ma_kaesten décodait chaque semaine du plan en entier, à chaque lecture de ses
--  Dokumente. Banc (26 semaines) : 650 ms.
--  LE GESTE : l'index des cellules (app_state_ma_zellen, 20261113432580), tenu à chaque écriture d'une semaine, répond pour les semaines dont il a
--  exactement la version. Une semaine sans index à jour est décodée comme hier, une fois au lieu de deux. MÊME RÉPONSE.
--  Aucune donnée, aucun droit, aucune clé modifiés.
--  GARDE : un corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223657000_dokumente_kaesten_index_1223_inverse.sql
do $c2$
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.dokumente_ma_kaesten(boolean)') and position('20261223657000' in p.prosrc) > 0) then return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.dokumente_ma_kaesten(boolean)')) is distinct from '573e379e772bf1295cfd99bf78f0c493' then
    raise warning '20261223657000 : corps inattendu (dokumente_ma_kaesten), rien n''est posé'; return;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.dokumente_ma_kaesten(p_demo boolean)
 RETURNS TABLE(tag text, montag date, bi integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_akte record;
  v_pf   text := case when coalesce(p_demo, false) then 'demo:plan:week:' else 'plan:week:' end;
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  if v_akte.ma_id is null and v_akte.ma_name is null then return; end if;
  return query
    with st as materialized (   -- 20261223657000 : l'index des cellules a EXACTEMENT la version de la semaine ; sinon elle est décodée comme hier
      select a.key, exists (select 1 from public.app_state_ma_zellen_stand s where s.key = a.key and s.version = a.version) as idx
        from public.app_state a where left(a.key, length(v_pf)) = v_pf and a.value is not null
    ), treffer as materialized (
      select distinct z.key, z.bi from public.app_state_ma_zellen z
       where (v_akte.ma_id is not null and z.maid = v_akte.ma_id) or (v_akte.ma_name is not null and z.nk = v_akte.ma_name)
    ), wochen as materialized (
      -- le lundi : lu dans l'en-tête du document (avant la première liste, une seule mention) ; sinon le document est décodé
      select a.key, case when a.kopf is not null and strpos(substr(a.value, strpos(a.value, '"monday"') + 8), '"monday"') = 0 then a.kopf
                         else (case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb end) ->> 'monday' end as montag
        from (select b.key, b.value, substring(left(b.value, 2000) from '^\s*\{[^\[\{]*?"monday"\s*:\s*"([^"\\]*)"') as kopf
                from public.app_state b where b.key in (select t.key from treffer t join st on st.key = t.key and st.idx) offset 0) a
    ), alt as materialized (
      select a.key, a.value::jsonb as v from public.app_state a where a.key in (select st.key from st where not st.idx)
    )
    select substr(w.key, length(v_pf) + 1), (case when w.montag ~ '^\d{4}-\d{2}-\d{2}' then left(w.montag, 10)::date end), t.bi
      from wochen w join treffer t on t.key = w.key
    union
    select substr(w.key, length(v_pf) + 1),
           (case when (w.v ->> 'monday') ~ '^\d{4}-\d{2}-\d{2}' then left(w.v ->> 'monday', 10)::date end),
           z.bi
      from alt w
     cross join lateral public.app_state_ma_woche_zellen(w.v) z
     where jsonb_typeof(w.v) = 'object'
       and ((v_akte.ma_id is not null and z.maid = v_akte.ma_id)
         or (v_akte.ma_name is not null and public.app_state_ma_namensschluessel(z.name) = v_akte.ma_name));
end;
$function$$c2neu$;
end $c2$;
