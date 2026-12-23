-- INVERSE de 20261223150000 : le corps d'avant, au caractère (md5 592bf64d51b75335bd7735fbfa201d92). Rejouable. Aucune donnée.
do $garde$
declare v text := (select p.prosrc from pg_proc p where p.oid = to_regprocedure('public.zwilling_abwesenheit_zeitraeume()'));
begin
  if to_regprocedure('public.buero_fiche_kandidaten()') is null or to_regprocedure('public.fix_eine_abwesenheit_1217_an()') is null then
    raise exception '20261223150000 inverse : 20261217200400 fehlt' using errcode = 'P0001';
  end if;
  if v is null or (md5(replace(v, E'\r', '')) <> '592bf64d51b75335bd7735fbfa201d92' and strpos(v, '-- C7 (23.12.2026)') = 0) then
    raise exception '20261223150000 inverse : unbekannte Fassung von zwilling_abwesenheit_zeitraeume, nichts geändert' using errcode = 'P0001';
  end if;
end
$garde$;
CREATE OR REPLACE FUNCTION public.zwilling_abwesenheit_zeitraeume()
 RETURNS TABLE(konto uuid, von date, bis date)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid := auth.uid();
  v_roh text;
  v_arr jsonb;
begin
  -- appelée seulement par les fonctions du Zwilling (aucun droit direct) ; et même là : un compte actif, ou le serveur
  if ich is not null and not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Kein aktives Konto' using errcode = '42501';
  end if;
  if not public.zwilling_ueberall_an() then return; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:antraege';
  begin
    v_arr := coalesce(nullif(v_roh, ''), '[]')::jsonb;
  exception when others then return;
  end;
  if jsonb_typeof(v_arr) is distinct from 'array' then return; end if;
  return query
    with a as (
      select public.zwilling_datum_sicher(left(e ->> 'von', 10)) as v,
             public.zwilling_datum_sicher(left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10)) as b,
             nullif(btrim(coalesce(nullif(e ->> 'mitarbeiterId', ''), e ->> 'maId', '')), '') as mk
        from jsonb_array_elements(v_arr) e
       where jsonb_typeof(e) = 'object'
         and e ->> 'status' = 'genehmigt'
         and coalesce(e ->> 'deletedAt', '') = ''
         and e ->> 'typ' in ('urlaub', 'krank', 'abwesend'))   -- seulement pour savoir que c'est une absence ; jamais rendu
    select distinct p.id, a.v, a.b
      from a
      join public.profiles p
        on p.role = 'disposition' and coalesce(p.aktiv, true)
       and (p.mitarbeiter_id = a.mk or (p.mitarbeiter_uuid is not null and p.mitarbeiter_uuid = public.ma_von_source(a.mk)))
     where a.mk is not null and a.v is not null and a.b is not null and a.b >= a.v;
end;
$function$;
