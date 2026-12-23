-- 20261223656000 (23.12.2026) C2-VITESSE-SERVEUR : ENREGISTRER LES STAMMDATEN NE RECOMPOSE PLUS SEIZE FOIS LE MÊME DOCUMENT.
--  AVANT : à chaque écriture d'un magasin rangé en lignes, kvl_form compare la recomposition au document écrit. PostgreSQL remplaçait chaque mention de cette
--  recomposition par son calcul : 16 recompositions et 640 lectures de Teile pour une seule écriture des Stammdaten.
--  LE GESTE : suite de 622000 (SRV2) : « offset 0 » dans trois sous-requêtes : chacune est calculée une fois. Les règles et la réponse ne changent pas.
--  Aucune donnée, aucun droit, aucune clé modifiés.
--  À POSER APRÈS 20261223622000 (son corps de kvl_zusammensetzen est la base).
--  GARDE : un corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223656000_kvl_form_einmal_1223_inverse.sql
do $c2$
begin
  if (select count(*) from pg_catalog.pg_proc p where p.oid in (to_regprocedure('public.kvl_zusammensetzen(jsonb, jsonb, boolean, jsonb)'), to_regprocedure('public.kvl_form(jsonb, jsonb, jsonb)')) and position('20261223656000' in p.prosrc) > 0) = 2 then return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.kvl_zusammensetzen(jsonb, jsonb, boolean, jsonb)')) is distinct from 'fddf2e4c7be48ef2805df3b2b4d40029'
     or (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.kvl_form(jsonb, jsonb, jsonb)')) is distinct from '6af062d3a86bf4887f743cbf29ce5f76' then
    raise warning '20261223656000 : corps inattendu (kvl_zusammensetzen, kvl_form), rien n''est posé'; return;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.kvl_zusammensetzen(p_spec jsonb, p_z jsonb, p_da boolean, p_form jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select case
    when not coalesce(p_da, false) then null
    when jsonb_typeof(p_form) = 'object' and p_form ? 'w' then p_form -> 'w'
    else (select case when jsonb_typeof(b.x) = 'object' and jsonb_typeof(p_form -> 'r') = 'object'
                      then b.x || (p_form -> 'r') else b.x end
            from (select case
              when jsonb_array_length(p_spec) = 1 and jsonb_array_length(coalesce(p_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then
                coalesce(public.kvl_teil(p_spec -> 0, p_z, p_form -> 'o' -> (p_spec -> 0 ->> 'teil')),
                         case p_spec -> 0 ->> 'form' when 'liste' then '[]'::jsonb when 'wert' then 'null'::jsonb else '{}'::jsonb end)
              else coalesce((select jsonb_object_agg(s -> 'pfad' ->> 0, w)
                               from jsonb_array_elements(p_spec) s,
                                    lateral (select public.kvl_teil(s, p_z, p_form -> 'o' -> (s ->> 'teil')) as w offset 0 /* SRV2 20261223622000 : une fois par partie, pas deux */) x
                              where w is not null), '{}'::jsonb)
            end as x offset 0) b)   -- 20261223656000 : recomposé une fois (hier : à chaque mention)
  end
$function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.kvl_form(p_spec jsonb, p_j jsonb, p_z jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select case
    when b.x is not distinct from p_j then jsonb_build_object('o', b.o)
    when jsonb_typeof(p_j) = 'object' and jsonb_typeof(b.x) = 'object'
         and not exists (select 1 from jsonb_object_keys(b.x) k where not p_j ? k)
      then jsonb_build_object('o', b.o, 'r', (select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb)
                                               from jsonb_each(p_j) e(k, v) where b.x -> e.k is distinct from e.v))
    else jsonb_build_object('o', b.o, 'w', p_j)
  end
  from (select o.o, public.kvl_zusammensetzen(p_spec, p_z, true, jsonb_build_object('o', o.o)) as x
          from (select public.kvl_ordnung(p_spec, p_j) as o offset 0) o offset 0) b   -- 20261223656000 : l'ordre et la recomposition calculés une fois (hier : à chaque mention)
$function$$c2neu$;
end $c2$;
