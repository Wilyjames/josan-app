-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-15 (J1, audit docs/AUDIT-1113/sql.md) :
-- josan_lernen_garde accepte aussi les PROFILS SECONDAIRES (profiles.droles).
--
-- Constat : la garde exigeait p_profil = drole (ou 'mitarbeiter'). Un compte qui
-- travaille dans un profil secondaire recevait 42501 et le client perdait son avis
-- (« hilfreich » / « nicht hilfreich »). Même règle que la cloche et le Relais Smart
-- (20261029180800 l.17-20 : « les droles sont des droits déjà donnés » ;
-- 20261113432290 smart_relais_meine_profile).
-- Les avis restent rangés PAR PROFIL (konto, profil, ...) : rien ne change pour le
-- profil principal. Aucun droit retiré ; tout reste derrière josan.lernen (AUS).
--
-- Rejouable : create or replace, revoke idempotent.
-- ROLLBACK : rejouer josan_lernen_garde de 20261112420500.
-- =============================================================================

create or replace function public.josan_lernen_garde(p_profil text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  prs text[];
begin
  if not public.josan_lernen_an() then
    raise exception 'josan.lernen ist aus' using errcode = '42501';
  end if;
  select array(
           select distinct d
             from unnest(array[case when p.role = 'mitarbeiter' then 'mitarbeiter'
                                    else nullif(btrim(coalesce(p.drole, '')), '') end]
                         || coalesce(p.droles, '{}'::text[])) as t(d)
            where nullif(btrim(coalesce(d, '')), '') is not null)
    into prs
    from public.profiles p where p.id = ich and coalesce(p.aktiv, false);
  if ich is null or coalesce(cardinality(prs), 0) = 0 or not (btrim(coalesce(p_profil, '')) = any (prs)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return ich;
end
$$;
revoke all on function public.josan_lernen_garde(text) from public, anon, authenticated;
