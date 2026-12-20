-- =============================================================================
-- INVERSE de 20261206100000_netz_s80_objet_stable.sql (M40-P8, S80 objet stable) — JAMAIS JOUÉ D'OFFICE.
-- GARDE (D43), avant toute écriture :
--  · 55000 tant que read_from["netz:signale_server_plan_1204"] = "an" (l'éteindre d'abord) ;
--  · 55000 si le corps en place de netz_plan_s80_fakten ne porte pas la marque de ce lot, c'est-à-dire s'il n'est ni
--    celui que pose 20261206100000 (md5 0b6fcf8c3341377526f7b88eba2e1927) ni celui que cet inverse rend (md5 d67ad5aea54993c11c120b82debecb9a, rejouable) :
--    un corps posé plus tard ne s'efface pas sans un mot.
-- Fonction ABSENTE (20261204202140⁻¹ déjà joué, ou jamais posée) : rien n'est fait — l'inverse ne la recrée pas (rejouable
--  dans la chaîne des inverses du lot, à rebours).
-- Sinon : rend à netz_plan_s80_fakten le corps de 20261204202140 À L'OCTET (prosrc identique ; objet `<état>.<id>`), droits
--  réémis à l'identique. Rien d'autre n'est touché. Rejouable. À jouer AVANT 20261204202140⁻¹ (ordre inverse de la pose).
-- =============================================================================
do $inv$
declare
  v_md5 text;
begin
  if coalesce((select c.value ->> 'netz:signale_server_plan_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261206100000 : la clé netz:signale_server_plan_1204 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
  if to_regprocedure('public.netz_plan_s80_fakten(date)') is null then
    raise notice 'inverse 20261206100000 : netz_plan_s80_fakten absente (20261204202140⁻¹ déjà joué) — rien à rendre';
    return;
  end if;
  select md5(p.prosrc) into v_md5 from pg_proc p where p.oid = to_regprocedure('public.netz_plan_s80_fakten(date)');
  if v_md5 not in ('0b6fcf8c3341377526f7b88eba2e1927', 'd67ad5aea54993c11c120b82debecb9a') then
    raise exception 'inverse 20261206100000 : netz_plan_s80_fakten ne porte pas la marque du lot S80-objet (md5 %) — rien n''est écrit', v_md5 using errcode = '55000';
  end if;
  -- le corps de 20261204202140, à l'octet (même prosrc ; seul le délimiteur du texte change : $f$)
  execute $ddl$
create or replace function public.netz_plan_s80_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $f$
declare
  v_s jsonb;
  v_l jsonb;
  v_t jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  begin
    v_s := (select nullif(btrim(a.value::text), '')::jsonb from public.app_state a where a.key = 'state:material');
  exception when others then
    return '[]'::jsonb;   -- une source illisible ne rend aucun fait
  end;
  if jsonb_typeof(v_s) is distinct from 'object' then return '[]'::jsonb; end if;
  -- repository.js#norm : un tiroir faux (absent, null, « », 0, false) est une liste vide
  v_t := jsonb_build_object(
    'n', case when public.netz_plan_js_wahr(v_s -> 'nichtErhalten') then v_s -> 'nichtErhalten' else '[]'::jsonb end,
    'b', case when public.netz_plan_js_wahr(v_s -> 'bewegungen') then v_s -> 'bewegungen' else '[]'::jsonb end,
    'i', case when public.netz_plan_js_wahr(v_s -> 'inventar') then v_s -> 'inventar' else '[]'::jsonb end,
    'g', case when public.netz_plan_js_wahr(v_s -> 'geloeschteStammdaten') then v_s -> 'geloeschteStammdaten' else '[]'::jsonb end);
  v_l := public.netz_plan_material_offen(v_t -> 'n', v_t -> 'b', v_t -> 'i', v_t -> 'g', to_char(p_heute, 'YYYY-MM-DD'));
  return coalesce((
    select jsonb_agg(jsonb_build_object('typ', 'plan:material_nicht_bereit', 'objekt', o.objekt) order by o.objekt collate "C")
      from (select distinct coalesce(nullif(x ->> 'stand', ''), 'josan') || '.' || (x ->> 'id') objekt
              from jsonb_array_elements(coalesce(v_l, '[]'::jsonb)) x
             where x ->> 'id' <> '') o
     where o.objekt ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
end;
$f$;
$ddl$;
  revoke all on function public.netz_plan_s80_fakten(date) from public, anon, authenticated;
  grant execute on function public.netz_plan_s80_fakten(date) to service_role;
end
$inv$;
