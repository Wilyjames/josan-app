-- =============================================================================
-- 20260724180000_p9i_rolle_v2_automatisch.sql — profiles.rolle tenu à jour
-- TOUT SEUL (24.07).
-- =============================================================================
-- P9c a rempli profiles.rolle une fois, à la main. Mais rien ne le MAINTIENT :
--   · un compte créé demain n'aura pas de rôle v2 ;
--   · changer les profils d'un compte (admin-accounts → setDroles / setRole)
--     modifie role/drole/droles mais laisse `rolle` figé sur l'ancien.
-- Le claim `user_roles` (P9g) est calculé en direct par le hook, donc les
-- droits restent justes — mais `user_role` (le principal, sur lequel
-- s'appuient les jetons anciens et les diagnostics) dériverait.
--
-- Ce trigger dérive `rolle` de role/drole/droles à chaque écriture, avec la
-- MÊME correspondance que le hook (rolle_v2, source unique) :
--   · role='mitarbeiter'      → 'mitarbeiter'
--   · sinon rolle_v2(drole)   → le profil principal
--   · sinon 1er droles mappable (compte sans drole exploitable)
--   · sinon on n'écrase pas ce qui est déjà là.
-- Wortlaut 24.07 : « corrige tout ce qui ne prenait pas en compte les
-- profils multiples » — y compris ce qui viendra APRÈS aujourd'hui.
-- =============================================================================

create or replace function public.profil_rolle_v2_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ziel text;
begin
  if new.role = 'mitarbeiter' then
    v_ziel := 'mitarbeiter';
  else
    v_ziel := public.rolle_v2(new.drole);
    if v_ziel is null then
      select public.rolle_v2(x) into v_ziel
        from unnest(coalesce(new.droles, '{}')) as t(x)
       where public.rolle_v2(t.x) is not null
       limit 1;
    end if;
  end if;

  if v_ziel is not null then
    new.rolle := v_ziel::public.rolle;
  end if;
  return new;
end $$;

drop trigger if exists trg_05_rolle_v2 on public.profiles;
create trigger trg_05_rolle_v2 before insert or update of role, drole, droles on public.profiles
  for each row execute function public.profil_rolle_v2_sync();

-- Rattrapage immédiat : comptes encore sans rôle v2 exploitable (le trigger
-- ne s'applique qu'aux écritures futures).
update public.profiles
   set drole = drole      -- écriture neutre : déclenche trg_05_rolle_v2
 where rolle is null;
