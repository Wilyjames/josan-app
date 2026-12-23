-- C7 · DÉFAUT CERTAIN, sans dégât aujourd'hui · le congé approuvé d'une personne du bureau n'est pas vu — PRÊT, PAS EXÉCUTÉ (RECHTE, 23.12.2026)
-- PROPOSITION DE MIGRATION : à passer par un banc et à numéroter par la coordination avant toute pose. Le même texte pour staging et production
--   (la fonction y est identique, md5 du corps 592bf64d51b75335bd7735fbfa201d92 des deux côtés le 23.12.2026).
-- Pourquoi : 20 comptes du bureau sur 21 ne sont pas reliés à leur fiche du personnel. 7 ont exactement une fiche possible, mais 6 de ces fiches
--   portent déjà un compte Mitarbeiter (règle « une fiche, un compte ») : on ne peut donc pas les relier. Leur congé approuvé n'est pas vu,
--   leur travail continue d'arriver chez eux. Aujourd'hui aucun congé approuvé n'est concerné : aucun dégât mesuré.
-- Correction : lire aussi la fiche unique possible (buero_fiche_kandidaten), sans rien relier et sans rien écrire. Sous la clé déjà allumée
--   fix:eine_abwesenheit_1217 ; clé éteinte, le résultat est celui d'hier.
begin;
do $$ begin
  if (select md5(p.prosrc) from pg_proc p where p.oid = 'public.zwilling_abwesenheit_zeitraeume()'::regprocedure) <> '592bf64d51b75335bd7735fbfa201d92' then
    raise exception 'Abbruch: die Funktion wurde inzwischen geändert'; end if;
end $$;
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
commit;
