-- =============================================================================
-- 20261223150000 · C2-EINSTELLEN C7 (23.12.2026, compte 2) — LE CONGÉ APPROUVÉ D'UNE PERSONNE DU BUREAU EST VU.
-- ÉCRITE SEULEMENT : COORD2 la pose. Corps préparé par COORD2 (prets/C7-abwesenheit-buero.sql), garde et banc ajoutés.
-- CONSTAT : 20 comptes du bureau sur 21 ne sont pas reliés à leur fiche. 7 n'ont qu'UNE fiche possible, mais 6 de ces fiches portent déjà un
--   compte Mitarbeiter (« une fiche, un compte ») : on ne peut pas les relier. Leur congé approuvé n'est pas vu, leur travail continue d'arriver.
-- CORRECTIF : zwilling_abwesenheit_zeitraeume() lit aussi la fiche unique possible (buero_fiche_kandidaten : même courriel, sinon même nom).
--   Rien n'est relié, rien n'est écrit, le motif n'est jamais rendu. Deux fiches possibles ou aucune : comme hier.
-- CLÉ : fix:eine_abwesenheit_1217, déjà là. Éteinte : le résultat d'hier.
-- INVERSE : supabase/rollback/20261223150000_buero_abwesenheit_fiche_1223_inverse.sql (le corps d'hier, au caractère). Rejouable.
-- CONTRÔLE (true ; puis, des nombres seulement, comptes du bureau dont un congé approuvé est vu) :
--   select strpos(prosrc, '-- C7 (23.12.2026)') > 0 from pg_proc where oid = 'public.zwilling_abwesenheit_zeitraeume()'::regprocedure;
--   select count(distinct konto) from public.zwilling_abwesenheit_zeitraeume();
-- BANC : src/__tests__/c2-einstellen-1223/buero-abwesenheit-pglite.test.js
-- =============================================================================
do $garde$
declare v text := (select p.prosrc from pg_proc p where p.oid = to_regprocedure('public.zwilling_abwesenheit_zeitraeume()'));
begin
  if to_regprocedure('public.buero_fiche_kandidaten()') is null or to_regprocedure('public.fix_eine_abwesenheit_1217_an()') is null then
    raise exception '20261223150000 : 20261217200400 fehlt' using errcode = 'P0001';
  end if;
  if v is null or (md5(replace(v, E'\r', '')) <> '592bf64d51b75335bd7735fbfa201d92' and strpos(v, '-- C7 (23.12.2026)') = 0) then
    raise exception '20261223150000 : unbekannte Fassung von zwilling_abwesenheit_zeitraeume, nichts geändert' using errcode = 'P0001';
  end if;
end
$garde$;
create or replace function public.zwilling_abwesenheit_zeitraeume()
 returns table(konto uuid, von date, bis date)
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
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
         and e ->> 'typ' in ('urlaub', 'krank', 'abwesend')),   -- seulement pour savoir que c'est une absence ; jamais rendu
    g as materialized (select a.v, a.b, a.mk, public.ma_von_source(a.mk) as ma from a where a.mk is not null and a.v is not null and a.b is not null and a.b >= a.v),
    k as materialized (   -- C7 (23.12.2026) : le compte sans fiche reliée qui n'a qu'UNE fiche possible
      select c.profil, c.kandidaten[1] as ma from public.buero_fiche_kandidaten() c
       where public.fix_eine_abwesenheit_1217_an() and cardinality(c.kandidaten) = 1)
    select distinct p.id, g.v, g.b
      from g
      join public.profiles p
        on p.role = 'disposition' and coalesce(p.aktiv, true)
      left join k on k.profil = p.id
     where p.mitarbeiter_id = g.mk or coalesce(p.mitarbeiter_uuid, k.ma) = g.ma;
end;
$function$;
