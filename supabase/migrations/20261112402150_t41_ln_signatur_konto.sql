-- =============================================================================
-- 20261112402150 · T41 — LN SIGNÉ : LE SIGNATAIRE EST RECONNU PAR SON COMPTE.
-- =============================================================================
-- LE FAIT (prod @bcf6e6d236). Une signature de state:dokumente porte un NOM
-- (et `maId` pour un compte de la maison). Hors de la garde du compte
-- Mitarbeiter (trg_15, qui ne regarde que `maId`), le serveur ne contrôlait
-- pas QUI l'écrit : deux comptes du même nom passaient l'un pour l'autre.
--
-- LA RÈGLE, derrière app_config.read_from["ln:signatur_konto"] = "an"
-- (STANDARD AUS : la fonction rend NEW tel quel, rien d'autre ne change).
-- Pour toute signature AJOUTÉE par un compte connecté (auth.uid non nul ;
-- service_role et migrations ne sont pas jugés) :
--   ① `konto` = auth.uid()  — la signature est celle du compte qui écrit ;
--   ② `maId` vide, ou = profiles.mitarbeiter_id de ce compte — un homonyme
--      ne signe pas sous la fiche d'un autre.
-- Sinon : exception 42501, rien n'est écrit. Une signature existante n'est
-- pas rejugée (elle date d'avant, ou d'un autre compte légitime). « Ajoutée » =
-- une (fiche, zone) absente de l'ancienne liste : une zone ne se signe qu'une
-- fois (zone_schon_unterschrieben), et une signature ancienne renormalisée par
-- le client ne passe pas pour neuve.
-- La signature du client (mode client) est écrite par le compte de la Sakra
-- qui tient l'appareil : `konto` est le sien, `maId` vide — elle passe.
--
-- PORTÉE : la clé state:dokumente (et demo:). La fiche que dokument_setzen
-- annonce (josan.dokument_teil) est seule comparée quand elle est connue ;
-- sinon toute la liste.
-- AUCUN DROIT NE CHANGE : policies, grants, role_permissions intouchés.
-- Aucun DELETE. REJOUABLE (create or replace / drop trigger if exists).
-- ROLLBACK : drop trigger trg_41b_ln_signatur_konto on public.app_state ;
--            select public.dokumente_probe_wachen_angleichen() ;
--            drop function public.t41_ln_signatur_konto().
-- =============================================================================

create or replace function public.t41_ln_signatur_konto()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_uid  text := (select auth.uid())::text;
  v_teil text;
  v_ma   text;
  v_u    jsonb;
begin
  if v_uid is null then return new; end if;
  if coalesce((select c.value ->> 'ln:signatur_konto' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return new;
  end if;
  if left(ltrim(left(coalesce(new.value, ''), 64)), 1) <> '[' then return new; end if;
  v_teil := nullif(current_setting('josan.dokument_teil', true), '');
  select nullif(btrim(p.mitarbeiter_id), '') into v_ma from public.profiles p where p.id = (select auth.uid());
  for v_u in
    with n as (
      select d ->> 'id' as id, u::jsonb as u
        from json_array_elements(new.value::json) d,
             json_array_elements(case when json_typeof(d) = 'object' and json_typeof(d -> 'unterschriften') = 'array'
                                      then d -> 'unterschriften' else '[]'::json end) u
       where json_typeof(d) = 'object' and (v_teil is null or d ->> 'id' = v_teil)
    ), a as (
      select d ->> 'id' as id, u::jsonb as u
        from json_array_elements(case when tg_op = 'UPDATE'
                                           and left(ltrim(left(coalesce(old.value, ''), 64)), 1) = '['
                                      then old.value::json else '[]'::json end) d,
             json_array_elements(case when json_typeof(d) = 'object' and json_typeof(d -> 'unterschriften') = 'array'
                                      then d -> 'unterschriften' else '[]'::json end) u
       where json_typeof(d) = 'object' and (v_teil is null or d ->> 'id' = v_teil)
    )
    select n.u from n where not exists (select 1 from a where a.id is not distinct from n.id
                                                and coalesce(a.u ->> 'zone', '') = coalesce(n.u ->> 'zone', ''))
  loop
    if coalesce(btrim(v_u ->> 'konto'), '') <> v_uid then
      raise exception 'ln_signatur_konto: die Unterschrift (Zone %) ist nicht vom angemeldeten Konto', coalesce(v_u ->> 'zone', '?')
        using errcode = '42501', hint = 'Neu anmelden und erneut unterschreiben; nichts wurde geschrieben.';
    end if;
    if coalesce(btrim(v_u ->> 'maId'), '') <> '' and btrim(v_u ->> 'maId') is distinct from v_ma then
      raise exception 'ln_signatur_konto: die Unterschrift (Zone %) nennt eine fremde Mitarbeiterfiche', coalesce(v_u ->> 'zone', '?')
        using errcode = '42501', hint = 'Gleicher Name, anderes Konto: nichts wurde geschrieben.';
    end if;
  end loop;
  return new;
end
$function$;

drop trigger if exists trg_41b_ln_signatur_konto on public.app_state;
create trigger trg_41b_ln_signatur_konto
  before insert or update of value on public.app_state
  for each row
  when (new.key in ('state:dokumente', 'demo:state:dokumente'))
  execute function public.t41_ln_signatur_konto();

-- A01 : une fonction trigger n'est jamais exécutable par les rôles du client.
revoke all on function public.t41_ln_signatur_konto() from public, anon, authenticated;

-- SONDE (LOT B) : un BEFORE UPDATE neuf sur app_state → la Probe des documents
-- (dokumente_wache_probe) doit le porter aussi (dokumente_probe_paritaet).
-- Même geste que 20261107192700 / 20261111420900 : gardé, rejouable.
do $$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$$;
