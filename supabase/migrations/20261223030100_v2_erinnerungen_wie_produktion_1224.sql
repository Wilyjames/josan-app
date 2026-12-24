-- =============================================================================
-- 20261223030100 · SRV2-SCHNELL (24.12.2026, compte 4) — LES RELANCES RETIRÉES : LE TEXTE DE LA PRODUCTION.
-- DÉJÀ EN PRODUCTION (texte lu le 24.12.) : ce fichier ne sert qu'à une base neuve. Rien à y poser.
-- CONSTAT : la production porte le texte posé le 21.12. (docs/plan-1217/compte3/besoins/POSE-L8-RAPPELS-ANNULES-20261221140000.sql) ; 20261223030000, qui rend
--   d'autres colonnes et demande un autre droit, n'y est jamais entrée. Une base neuve avait donc une autre fonction.
-- CE QU'IL POSE : le texte du 21.12., sans un mot changé. 20261223149100 le complète ensuite comme en production.
-- GARDE : la colonne « typ » est là : rien n'est exécuté.
-- INVERSE : supabase/rollback/20261223030100_v2_erinnerungen_wie_produktion_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/basis-wie-produktion.test.js
-- =============================================================================
do $tausch$
begin
  if to_regprocedure('public.v2_erinnerungen_zurueckgezogen(date,date)') is not null and pg_get_function_result('public.v2_erinnerungen_zurueckgezogen(date,date)'::regprocedure) like '%typ text%' then return; end if;
  drop function if exists public.v2_erinnerungen_zurueckgezogen(date,date);   -- d'autres colonnes de résultat : « create or replace » ne le permet pas
  execute $srv2$
create or replace function public.v2_erinnerungen_zurueckgezogen(p_von date, p_bis date)
returns table(tag text, typ text, anzahl integer)
language plpgsql stable security definer set search_path to ''
as $function$
begin
  if not public.hat_recht('ansicht.plan') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 62 then raise exception 'Zeitraum ungültig' using errcode = '22023'; end if;
  return query
    select to_char((n.zurueckgezogen_am at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') as tag,
           n.typ::text as typ, count(*)::integer as anzahl
      from public.notifications n
     where n.zurueckgezogen_am is not null
       and (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date between p_von and p_bis
       and coalesce(n.typ,'') !~* '(lohn|abwesen|krank|urlaub|gesund)'
     group by 1, 2
     order by 1, 2;
end;
$function$;
revoke all on function public.v2_erinnerungen_zurueckgezogen(date, date) from public, anon;
grant execute on function public.v2_erinnerungen_zurueckgezogen(date, date) to authenticated;
$srv2$;
end
$tausch$;
